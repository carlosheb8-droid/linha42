/* motor.js: do que a pessoa corre hoje até a prova.
   Funções puras: com a mesma entrada, sai sempre o mesmo plano. */
const p2 = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const dt = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
/* conta de data em número de dias, com o resultado guardado: o plano faz milhares delas */
const DIA_N = new Map(), N_DIA = new Map(), nDia = s => { let n = DIA_N.get(s); if (n === undefined) DIA_N.set(s, n = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5); return n; };
const deDia = n => { let s = N_DIA.get(n); if (!s) N_DIA.set(n, s = new Date(n * 864e5).toISOString().slice(0, 10)); return s; };
const mais = (s, n) => deDia(nDia(s) + n), entre = (a, b) => nDia(b) - nDia(a);
const dsem = s => (nDia(s) + 3) % 7, segunda = s => mais(s, -dsem(s));
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), baixo = x => Math.floor(x * 2 + 1e-6) / 2;
/* corrida curta anda de meio em meio km, as outras de 1 em 1 */
const arred = x => x < 6 ? Math.round(x * 2) / 2 : Math.round(x);

/* ---------- ritmos: fórmulas de Daniels e Gilbert, a partir de um tempo de verdade ---------- */
const vo2 = v => -4.6 + .182258 * v + .000104 * v * v, fracao = t => .8 + .1894393 * Math.exp(-.012778 * t) + .2989558 * Math.exp(-.1932605 * t);
const vdot = (km, s) => vo2(km * 60000 / s) / fracao(s / 60);
const vel = o => (-.182258 + Math.sqrt(.182258 ** 2 + .000416 * (o + 4.6))) / .000208;
const paceEm = (vd, p) => 60000 / vel(vd * p);
const tempoDe = (vd, km) => { let a = km * 110, b = km * 1100; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (vdot(km, m) > vd) a = m; else b = m; } return (a + b) / 2; };
const r5 = s => Math.round(s / 5) * 5;
function ritmos(cfg, pico = 60) {
  if (!cfg.marca) return null;
  const vd = lim(vdot(cfg.marca.km, cfg.marca.seg), 18, 85), t = km => tempoDe(vd, km);
  /* quem treina pouco volume perde mais na maratona do que a fórmula diz */
  const t42 = t(42.195) * (1 + .06 * lim((80 - pico) / 35, 0, 1));
  return {vd, leve: [r5(paceEm(vd, .74)), r5(paceEm(vd, .63))], limiar: r5(paceEm(vd, .88)), tiro: r5(paceEm(vd, .975)), p5: r5(t(5) / 5), p10: r5(t(10) / 10), p21: r5(t(21.0975) / 21.0975), p42: r5(t42 / 42.195), t5: t(5), t10: t(10), t21: t(21.0975), t42};
}

/* ---------- provas ---------- */
const classe = km => km > 30 ? 'm' : km > 15 ? 'h' : km > 7.5 ? 'd' : 'c';
/* tl e tv: quanto do pico de longão e de volume cabe a cada semana, contando de trás pra frente a partir da prova */
const CL = {
  m: {pico: {3: 42, 4: 54, 5: 64, 6: 76}, teto: {3: 58, 4: 78, 5: 95, 6: 115}, longo: 32, min: 26, esp: 11, tira: 2,
    tl: [0, .42, .66, 1, .98, .97, .96, .95, .93, .92, .90, .88, .86, .84, .81, .78, .75, .72, .69, .67, .65, .63, .61, .59, .57, .55], tlBase: .53, tv: [.30, .50, .70, .97, 1, 1, .98, .97, .96, .95, .93, .91, .88, .85, .82, .80, .78, .76, .75, .74, .73, .72, .71, .70, .69], tvBase: .68, volta: [.18, .42, .62, .82]},
  h: {pico: {3: 30, 4: 38, 5: 46, 6: 56}, teto: {3: 48, 4: 64, 5: 80, 6: 95}, longo: 21, min: 14, esp: 7, tira: 1,
    tl: [0, .62, 1, 1, .97, .95, .92, .89, .86, .83, .80, .78, .76, .74, .72], tlBase: .68, tv: [.42, .72, 1, 1, .97, .94, .91, .87, .83, .79, .75], tvBase: .70, volta: [.60]},
  d: {pico: {3: 24, 4: 31, 5: 38, 6: 46}, teto: {3: 40, 4: 54, 5: 68, 6: 82}, longo: 13, min: 8, esp: 6, tira: 0,
    tl: [0, .85, 1, 1, .95, .90, .85, .80], tlBase: .72, tv: [.62, .92, 1, 1, .96, .92, .88, .84], tvBase: .76, volta: []},
  c: {pico: {3: 19, 4: 25, 5: 31, 6: 38}, teto: {3: 34, 4: 46, 5: 58, 6: 70}, longo: 10, min: 5, esp: 5, tira: 0,
    tl: [0, .85, 1, 1, .95, .90, .85], tlBase: .76, tv: [.65, .92, 1, 1, .96, .92, .88], tvBase: .78, volta: []}
};
const daTab = (t, s, base) => s < t.length ? t[s] : base;
const alvoDe = cfg => { const l = [...cfg.provas].sort((a, b) => a.data < b.data ? -1 : 1); return l.find(p => p.alvo) || l[l.length - 1]; };
/* prova no meio do caminho: correr pra valer, ou como treino quando a principal está perto demais */
function modoDa(p, alvo) {
  if (p.id === alvo.id) return 'valendo';
  if (p.modo) return p.modo;
  const g = entre(p.data, alvo.data);
  return g > 0 && g < (classe(alvo.km) === 'm' ? 35 : 21) ? 'treino' : 'valendo';
}

/* ---------- sessões ---------- */
const P = (nome, q, z, fase) => ({nome, ...q, z, ...(fase && {fase})}), X = (x, ...de) => ({x, de});
const AQ = km => P('Aquece', {km}, 'leve', 'aquece'), SO = km => P('Solta', {km}, 'solto', 'solta'), TR = min => P('Trote', {min}, 'solto', 'descansa');
const somaKm = (passos, r) => passos.reduce((a, p) => a + (p.x ? p.x * somaKm(p.de, r) : p.km || (p.min || p.seg / 60) * 60 / (r ? (p.z === 'solto' ? r.leve[1] : r[p.z]?.length ? r.leve[0] : r[p.z] || r.leve[0]) : 390)), 0);
const PORQUE = {
  leve: 'Dá pra conversar o tempo todo. É a corrida que constrói a base.', retas: 'Leve o tempo todo. As retas no fim acordam a perna sem cansar.', longo: 'O treino mais importante da semana. Devagar, até o fim.', longoRitmo: 'Começa leve e fecha no ritmo da prova, com a perna já cansada.',
  limiar: 'Firme e controlado, no ritmo que você seguraria por uma hora. É o que mais puxa o tempo da meia e da maratona.', tiro: 'Rápido, com descanso no meio. O último tem que sair igual ao primeiro.', subida: 'Força de perna sem peso. Sobe forte e volta andando.', variado: 'Brinca de acelerar e soltar, sem olhar o ritmo.',
  minutos: 'Firme com pausa curta. Dá pra somar mais tempo nesse ritmo sem terminar destruído.', continuo: 'Firme sem parar. É o treino que ensina a segurar o ritmo quando dá vontade de soltar.', progressivo: 'Começa fácil e termina firme. Ensina a guardar perna.', tres: 'Rápido o bastante pra puxar o fôlego, com tempo pra respirar no meio.', alternado: 'O corpo aprende a descansar correndo, sem parar.', mistura: 'Primeiro segura, depois solta. A perna aprende a correr rápido já cansada.', duzentos: 'Curto demais pra cansar. É pra passada ficar solta e rápida.', dez: 'Um pouco mais rápido que o ritmo de meia, pra ele parecer fácil depois.', regenera: 'Curto e bem devagar. É descanso com tênis no pé.', escada: 'Sobe e desce de tamanho, pra quebrar a mesmice. O do meio é o que manda.', longoBloco: 'Blocos no ritmo da prova no meio do longão. É o treino que mais parece com ela.', ensaio: 'O ensaio da prova: mesmo tênis, mesma roupa, mesmo café e mesmo gel.',
  ritmo: 'Pra sentir o ritmo da prova até ele ficar natural.', afia: 'Curto. A perna lembra do ritmo e chega descansada.', teste: 'O tempo dos 5 km define os seus ritmos daqui pra frente.', anda: 'Corre devagar de propósito. Caminhar faz parte do treino.', prova: 'É hoje.'
};
const RITMO = {m: ['p42', 'ritmo de maratona'], h: ['p21', 'ritmo de meia'], d: ['p10', 'ritmo de 10 km'], c: ['p5', 'ritmo de 5 km']};
/* tabelas de treino forte, do menor pro maior. entra o maior que cabe na dose da semana */
const T_LIM = [[3, 1], [4, 1], [5, 1], [3, 2], [4, 2], [3, 3], [5, 2]], T_TIRO = [[5, .4], [6, .4], [5, .6], [5, .8], [6, .8], [5, 1], [6, 1]], T_MEIA = [[3, 1], [2, 2], [3, 2], [2, 3], [4, 2], [3, 3], [2, 5]];
const cabe = (t, max, k = 0) => { const l = t.filter(([n, d]) => n * d <= max + .01); return (l.length ? l : t.slice(0, 1))[Math.max(0, (l.length || 1) - 1 - k)]; };
const kmT = d => d < 1 ? `${d * 1000} m` : `${String(d).replace('.', ',')} km`;
/* ---------- a biblioteca de treinos ----------
   os clássicos de meia e maratona, escritos à mão. o tamanho de cada um sai do volume da semana, do ritmo e do ponto do plano em que a pessoa está.
   o plano escolhe daqui, e a IA também: ela diz qual e em que dia, e quem faz a conta é o app.
   quanto cabe: firme perto de 10% dos km da semana, de 14 a 32 min (40 pra quem corre muito); tiro perto de 8%, de 9 a 24 min; ritmo de maratona até 18%, no máximo 75 min.
   jeito, aq, so e companhia são as peças que o ajuste.js sabe montar */
const REF = {limiar: 350, tiro: 325, p42: 385, p21: 360, p10: 340, p5: 325}, sZ = (z, r) => r ? r[z] : REF[z];
const DOSE = {firme: (v, r) => lim(v * .11 * sZ('limiar', r) / 60, 14, v >= 65 ? 40 : 32), tiro: (v, r) => lim(v * .085 * sZ('tiro', r) / 60, 9, 24), mar: (v, r) => Math.min(lim(v * .18, 4, 14), 75 * 60 / sZ('p42', r)), meia: (v, r) => Math.min(lim(v * .15, 3, 10), 45 * 60 / sZ('p21', r))};
const T_MIN = [[3, 5], [4, 5], [3, 8], [5, 5], [4, 7], [3, 10], [4, 8], [4, 10]], T_DIRETO = [12, 15, 20, 25, 30], T_TRES = [[3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3]], T_400 = [[6, .4], [8, .4], [10, .4], [12, .4]], T_LONGO = [[3, .8], [3, 1], [4, 1], [5, 1], [6, 1]];
/* v: km da semana. r: ritmos. a: quanto da dose entra hoje, de 3/4 a inteira. fase: em que parte do plano ele rende mais */
const blocoT = (jeito, z, desc) => (n, d, o) => ({jeito, aq: o.aq, n, dist: d, z, desc, so: o.so});
const emKmT = (t, min, z, r) => cabe(t, min * 60 / sZ(z, r));
const LIVRO = {
  blocos: {nome: 'Blocos firmes', pra: 'o que mais puxa o tempo da meia e da maratona', faz: o => { const [n, d] = emKmT(T_LIM.filter(([, d]) => d * sZ('limiar', o.r) <= 960), DOSE.firme(o.v, o.r) * o.a, 'limiar', o.r); return blocoT('firme', 'limiar', d >= 2 ? 2 : 1.5)(n, d, o); }},
  minutos: {nome: 'Firme com pausa curta', pra: 'mais tempo firme sem se acabar. Bom pra esteira', faz: o => { const [n, m] = cabe(T_MIN, DOSE.firme(o.v, o.r) * o.a); return {jeito: 'variado', aq: o.aq, n, cada: m, z: 'limiar', desc: 1, so: o.so}; }},
  continuo: {nome: 'Firme direto', pra: 'segurar o ritmo sem parar', faz: o => ({jeito: 'continuo', aq: o.aq, dura: T_DIRETO.filter(m => m <= Math.max(12, DOSE.firme(o.v, o.r) * o.a * .85)).pop(), z: 'limiar', so: o.so})},
  progressivo: {nome: 'Progressivo', pra: 'começar leve e terminar firme, sem parar', faz: o => ({jeito: 'progressivo', km: arred(lim(o.v * .2 * (.7 + .3 * o.a), 5, Math.min(12, 4500 / (o.r ? (o.r.leve[0] + o.r.leve[1]) / 2 : 400))))})},
  mistura: {nome: 'Firme e depois rápido', pra: 'correr rápido com a perna já cansada', faz: o => ({jeito: 'mistura', aq: o.aq, dura: T_DIRETO.filter(m => m <= Math.max(12, DOSE.firme(o.v, o.r) * o.a * .6)).pop(), n: o.v * o.a >= 40 ? 6 : 4, dist: o.v >= 30 ? .4 : .2, z: 'tiro', desc: 1.5, so: o.so})},
  duzentos: {nome: 'Tiros de 200 m', pra: 'passada solta e rápida, sem cansar', faz: o => blocoT('tiro', 'tiro', 1)(lim(Math.round((4 + o.v * .14) * o.a), 6, 14), .2, o)},
  curtos: {nome: 'Tiros de 400 m', pra: 'velocidade e passada', faz: o => blocoT('tiro', 'tiro', 1.5)(...emKmT(T_400, DOSE.tiro(o.v, o.r) * o.a, 'tiro', o.r), o)},
  tiros: {nome: 'Tiros de 600 e 800 m', pra: 'fôlego', faz: o => { const [n, d] = emKmT(T_TIRO.filter(([, d]) => d >= .6 && d <= .8), DOSE.tiro(o.v, o.r) * o.a, 'tiro', o.r); return n * d * sZ('tiro', o.r) / 60 > DOSE.tiro(o.v, o.r) * 1.25 ? LIVRO.curtos.faz(o) : blocoT('tiro', 'tiro', 2)(n, d, o); }},
  quilometros: {nome: 'Tiros de 1 km', pra: 'fôlego, pra quem já faz os de 800 m', faz: o => { const [n, d] = emKmT(T_LONGO, DOSE.tiro(o.v, o.r) * o.a, 'tiro', o.r); return n * d * sZ('tiro', o.r) / 60 > DOSE.tiro(o.v, o.r) * 1.25 ? LIVRO.tiros.faz(o) : blocoT('tiro', 'tiro', 2.5)(n, d, o); }},
  tres: {nome: 'Tiros de 3 minutos', pra: 'fôlego sem medir distância. Bom pra esteira', faz: o => ({jeito: 'variado', aq: o.aq, n: cabe(T_TRES, Math.max(9, DOSE.tiro(o.v, o.r) * o.a))[0], cada: 3, z: 'tiro', desc: 2, so: o.so})},
  dez: {nome: 'Blocos no ritmo de 10 km', pra: 'deixar o ritmo de meia parecendo fácil', faz: o => blocoT('tiro', 'p10', 2)(...emKmT(T_LONGO, DOSE.tiro(o.v, o.r) * o.a * 1.15, 'p10', o.r), o)},
  fartlek: {nome: 'Um minuto rápido, um leve', pra: 'soltar a perna sem olhar o ritmo', faz: o => ({jeito: 'variado', aq: o.aq, n: lim(Math.round((o.v < 25 ? 8 : 10) + o.a * (o.v < 40 ? 3 : 5) - 1), 6, 15), cada: 1, desc: 1, so: 1})},
  escada: {nome: 'Escada 1-2-3-2-1', pra: 'variar, com os mesmos minutos fortes', faz: o => ({jeito: 'escada', aq: o.aq, voltas: o.v >= 50 ? 2 : 1, so: 1})},
  ritmo: {nome: 'Ritmo de maratona', pra: 'a perna decorar o ritmo da maratona', faz: o => ({jeito: 'ritmo', aq: o.aq, corrido: lim(Math.floor(Math.min(DOSE.mar(o.v, o.r) * o.a, 4800 / sZ('p42', o.r)) + .35), 3, 14), z: 'p42', so: 1})},
  meia: {nome: 'Blocos no ritmo de meia', pra: 'a perna decorar o ritmo da meia', faz: o => blocoT('ritmo', 'p21', 2)(...cabe(T_MEIA.filter(([, d]) => d * sZ('p21', o.r) <= 1500), DOSE.meia(o.v, o.r) * o.a), o)},
  alternado: {nome: 'Um km firme, um leve', pra: 'aprender a descansar correndo. Pra quem passa de 50 km na semana', min: 50, senao: 'meia', faz: o => ({jeito: 'alternado', aq: o.aq, n: lim(Math.round(o.v * .085 * o.a), 3, Math.min(6, Math.floor(4500 / (sZ('p21', o.r) + (o.r ? (o.r.leve[0] + o.r.leve[1]) / 2 : 400))))), so: 1})},
  longofim: {nome: 'Longão que termina no ritmo', pra: 'segurar o ritmo da prova com a perna cansada', longo: true},
  longoblocos: {nome: 'Longão com blocos no ritmo', pra: 'o treino que mais parece com a prova', longo: true},
  retas: {nome: 'Leve com retas', pra: 'acordar a perna sem cansar', faz: o => ({jeito: 'leve', km: arred(lim(o.v * .17, 4, 12)), retas: true})},
  regenera: {nome: 'Leve bem curto', pra: 'perna pesada, ou o dia depois do longão', faz: o => ({jeito: 'leve', km: arred(lim(o.v * .1, 3, 6))})},
  subida: {nome: 'Subida', pra: 'força de perna. Só entra se você pedir', pede: true, faz: o => ({jeito: 'subida', aq: o.aq, n: lim(Math.round(5 + o.a * 5), 6, 10), seg: o.a < .8 ? 30 : 40, so: 1})}
};
/* do livro pra semana: vol é o volume, a é quanto da dose entra hoje. o que não cabe nesse volume vira o primo menor */
const doLivro = (id, o) => { const t = LIVRO[id], {vol, r, a = 1} = o; return t.min > vol ? doLivro(t.senao, o) : t.faz({v: vol, r, a, aq: vol >= 35 ? 2 : 1.5, so: vol >= 45 ? 2 : 1}); };
/* as peças vão junto, em m: é por elas que dá pra mexer no treino depois */
const sessao = (id, o) => { const {pecas: m, ...x} = montaT(doLivro(id, o), o.r); return {...x, m, lv: id}; };
/* segundos de parte forte. pra quem corre a maratona no ritmo de conversa, o ritmo dela não conta como forte */
const duroS = (ps, r) => ps.reduce((a, p) => a + (p.x ? p.x * duroS(p.de, r) : p.fase === 'forte' && p.nome !== 'Reta' && !(r && p.z === 'p42' && r.p42 >= r.leve[0]) ? tempoT([p], r) : 0), 0);
/* o rodízio de cada fase. ladeira não entra: no plano ela dá o mesmo resultado, e nem todo mundo tem uma por perto */
const RODA = {
  base: ['fartlek', 'progressivo', 'blocos', 'fartlek', 'continuo', 'progressivo', 'minutos'],
  /* na reta final, longão grande e leve pede ritmo de prova no meio da semana; longão com ritmo pede outra coisa */
  m: {construcao: ['blocos', 'curtos', 'continuo', 'tiros', 'minutos', 'quilometros', 'mistura'], especifico: ['ritmo'], comLongo: ['blocos', 'minutos', 'continuo']},
  h: {construcao: ['blocos', 'tiros', 'continuo', 'quilometros', 'mistura'], especifico: ['meia'], comLongo: ['tiros', 'dez', 'minutos']},
  d: {construcao: ['tiros', 'blocos', 'quilometros', 'continuo'], especifico: ['quilometros', 'continuo', 'tiros', 'blocos']},
  c: {construcao: ['curtos', 'blocos', 'tiros', 'continuo'], especifico: ['tiros', 'continuo', 'quilometros', 'blocos']}
};
/* o segundo treino forte da semana é de outra família */
const PAR = {blocos: 'curtos', minutos: 'tiros', continuo: 'tiros', progressivo: 'fartlek', curtos: 'minutos', tiros: 'blocos', quilometros: 'minutos', fartlek: 'blocos', ritmo: 'curtos', meia: 'curtos', alternado: 'duzentos', tres: 'blocos', escada: 'blocos', subida: 'blocos', dez: 'minutos', mistura: 'fartlek'};
function forte(S, r, segundo) {
  const {fase, cl, s, vol, k} = S, gosta = S.cfg?.gosto?.tipo;
  /* na semana da prova e nas de descanso, a perna só lembra do ritmo: pouco tempo, na velocidade dela */
  if (fase === 'afia' || fase === 'polimento') {
    const curta = cl === 'd' || cl === 'c', z = RITMO[cl][0], d = curta ? .4 : 1, max = fase === 'afia' ? 20 : 25, n = lim(Math.floor(max * 60 / (sZ(z, r) * d)), curta ? 4 : 2, curta ? 6 : 4), {pecas: m, ...x} = montaT({jeito: 'ritmo', aq: vol >= 35 && fase !== 'afia' ? 2 : 1.5, n, dist: d, z, desc: curta ? 1.5 : 2, so: 1}, r);
    return {...x, m, sub: `no ${RITMO[cl][1]}`, porque: fase === 'afia' ? PORQUE.afia : PORQUE.ritmo};
  }
  const l = fase === 'base' ? RODA.base : S.fim && RODA[cl].comLongo || RODA[cl][fase], a = lim(.75 + .06 * k, .75, 1) * (S.fim && fase === 'especifico' ? .8 : 1);
  let id = l[(l === RODA[cl].comLongo ? k >> 1 : k) % l.length];
  /* o tipo que a pessoa prefere entra no lugar do rodízio, menos na reta da prova, onde ele divide com o ritmo dela */
  if (gosta && gosta !== 'misto' && (fase !== 'especifico' || k % 2 === 0)) id = {tiro: ['curtos', 'tiros', 'quilometros'], firme: ['blocos', 'continuo', 'minutos'], subida: ['subida'], variado: ['fartlek', 'escada', 'tres']}[gosta][k % ({subida: 1}[gosta] || 3)];
  /* quem já tem volume troca um ritmo contínuo por quilômetros alternados */
  if (id === 'ritmo' && vol >= 55 && k > 2 && S.nd >= 5) id = 'alternado';
  if (segundo) id = PAR[id];
  return sessao(id, {vol: segundo ? vol * .72 : vol, r, a});
}
/* 6 retas com trote dão de 1 a 1,5 km, conforme o ritmo */
const leve = (km, retas, r) => retas ? {tipo: 'leve', nome: 'Leve', sub: 'com 6 retas no fim', km, passos: [P('Leve', {km: Math.max(1, km - (r ? Math.round((120 / r.tiro + 360 / r.leve[1]) * 2) / 2 : 1.5))}, 'leve'), X(6, P('Reta', {seg: 20}, 'livre', 'forte'), P('Leve', {min: 1}, 'solto', 'descansa'))], porque: PORQUE.retas} : {tipo: 'leve', nome: 'Leve', km, passos: [P('Leve', {km}, 'leve')], porque: PORQUE.leve};
/* fim: [km no fim, ritmo], ou [vezes, km, ritmo] em blocos com 1 km leve no meio */
function longao(km, fim, porque) {
  if (fim?.length === 3) { const [n, d, z] = fim, a = Math.max(2, Math.round((km - n * d - n + 1) * .6)), b = km - a - n * (d + 1); return {tipo: 'longo', nome: 'Longão', sub: `com ${n} × ${kmT(d)} no ritmo`, km, passos: [P('Leve', {km: a}, 'leve'), X(n, P('Ritmo', {km: d}, z, 'forte'), P('Leve', {km: 1}, 'leve')), ...(b > 0 ? [P('Leve', {km: b}, 'leve')] : [])], porque: porque || PORQUE.longoBloco}; }
  return fim ? {tipo: 'longo', nome: 'Longão', sub: `os últimos ${fim[0]} km no ritmo`, km, passos: [P('Leve', {km: km - fim[0]}, 'leve'), P('Ritmo', {km: fim[0]}, fim[1], 'forte')], porque: porque || PORQUE.longoRitmo} : {tipo: 'longo', nome: 'Longão', km, passos: [P('Leve', {km}, 'leve')], porque: PORQUE.longo};
}
/* pra quem ainda não corre: dez semanas trocando caminhada por corrida */
const ANDA = [[8, 1, 2], [8, 1.5, 2], [7, 2, 2], [6, 3, 2], [5, 4, 2], [4, 6, 2], [4, 7, 1], [3, 10, 1], [2, 15, 1], [1, 30, 0]];
function andaCorre(sem, longo) {
  const [n, c, a] = ANDA[Math.min(sem, ANDA.length - 1)], v = longo && n > 1 ? n + 1 : n, ps = [P('Caminha', {min: 5}, 'solto', 'aquece'), a ? X(v, P('Corre leve', {min: c}, 'livre', 'forte'), P('Caminha', {min: a}, 'solto', 'descansa')) : P('Corre leve', {min: c + (longo ? 5 : 0)}, 'livre', 'forte')], min = 5 + (a ? v * (c + a) : c + (longo ? 5 : 0)), corre = a ? v * c : c + (longo ? 5 : 0);
  return {tipo: 'anda', nome: a ? `${v} × ${String(c).replace('.', ',')} min` : `${corre} min sem parar`, sub: a ? 'correndo, com caminhada no meio' : 'correndo leve', min, km: baixo(corre / 7.5 + (min - corre) / 11), passos: ps, porque: PORQUE.anda};
}

const FORTES = ['limiar', 'tiro', 'subida', 'variado', 'ritmo', 'teste'];
/* ---------- que dias da semana ----------
   quem escolhe é o plano. quantos dias vem dos km de cada semana, pra corrida nenhuma ficar curta nem comprida demais.
   a pessoa só diz o dia que não dá (cfg.nao) e, se quiser, onde fica o longão (cfg.quer).
   sem cfg.auto, foi ela que ditou os dias (cfg.dias), e eles não mudam */
const SETE = [0, 1, 2, 3, 4, 5, 6], longeD = (a, b) => { const x = Math.abs(a - b); return Math.min(x, 7 - x); }, podeEm = cfg => SETE.filter(d => !(cfg.nao || []).includes(d));
/* quanto custa correr tantos dias depois do longão: no dia seguinte é o pior, dois dias depois é o melhor */
const CUSTO_D = [0, 3, 0, 1.2, .2, 1.4, 1];
function custoDias(l, lg) {
  const t = d => l.includes(d % 7), bons = l.filter(d => longeD(d, lg) > 1); let c = l.reduce((a, d) => a + CUSTO_D[(d - lg + 7) % 7], 0);
  for (const i of SETE) if (t(i) && t(i + 1)) c += (l.length < 4 ? 2 : .5) + (t(i + 2) ? 3 : 0);
  /* o treino forte precisa de um dia longe do longão. dois fortes, longe um do outro também */
  return c + (bons.length || l.length < 2 ? 0 : 10) + (l.length > 4 && !bons.some(a => bons.some(b => longeD(a, b) > 1)) ? 4 : 0);
}
const DIAS_N = new Map();
/* os dias de correr 1 a 6 vezes. cada lista é a anterior com um dia a mais, pra semana não virar do avesso quando o plano cresce */
function diasPra(pode, quer) {
  const k = pode.join('') + '/' + quer; if (DIAS_N.has(k)) return DIAS_N.get(k);
  const lg = pode.includes(quer) ? quer : [6, 5].find(d => pode.includes(d)) ?? pode[pode.length - 1], r = {longo: lg, 0: [], 1: pode.length ? [lg] : []}, melhor = ops => ops.reduce((m, l) => { const c = custoDias(l, lg); return !m || c < m[0] - 1e-9 ? [c, l] : m; }, null)?.[1], mais1 = l => pode.filter(d => !l.includes(d)).map(d => [...l, d].sort((a, b) => a - b));
  r[2] = melhor(mais1(r[1])) || r[1]; r[3] = melhor(mais1(r[1]).flatMap(mais1)) || r[2];
  for (let n = 4; n < 7; n++) r[n] = melhor(mais1(r[n - 1])) || r[n - 1];
  DIAS_N.set(k, r); return r;
}
/* quantos dias pedem estes km: fora o longão, cada corrida fica perto de 6 a 9 km, e um pouco mais pra quem corre muito */
const quantosDias = (km, longo) => lim(1 + Math.ceil((km - longo) / (8.5 + Math.max(0, km - 40) * .05) - .05), 3, 6);
/* ---------- o plano ---------- */
const NOMES = {anda: 'Começo', base: 'Base', construcao: 'Construção', especifico: 'Específico', polimento: 'Descanso pra prova', prova: 'Semana da prova', volta: 'Recuperação', alivio: 'Semana leve', fora: 'Fora'};
function plano(cfg, feitos = {}, hoje = cfg.inicio) {
  const calma = simula(cfg, feitos, hoje, 1.10);
  /* se no passo seguro o longão não chega onde precisa, tenta um passo maior e avisa */
  const a = calma.alvo, c = CL[classe(a.km)];
  if (calma.maiorLongo >= Math.min(c.min, calma.tetoT) || cfg.zeroOk === false) return veredito(calma, cfg, false);
  const pressa = simula(cfg, feitos, hoje, 1.17);
  return pressa.maiorLongo > calma.maiorLongo + 1 ? veredito(pressa, cfg, true) : veredito(calma, cfg, false);
}
function simula(cfg, feitos, hoje, passo) {
  const provas = [...cfg.provas].sort((a, b) => a.data < b.data ? -1 : 1), alvo = alvoDe(cfg), ult = provas[provas.length - 1];
  const w0 = segunda(cfg.inicio), wh = segunda(hoje), N = entre(w0, segunda(ult.data)) / 7 + 1, zero = cfg.vol < 6, aj = 1 + .1 * (cfg.ajuste || 0), vol0 = Math.max(cfg.vol, zero ? 0 : 6);
  /* nd: até quantos dias por semana este plano vai. nJa: quantos ele já usa, e isso só cresce quando os km pedem */
  const auto = !!cfg.auto, PODE = auto ? podeEm(cfg) : cfg.dias, G = auto ? diasPra(PODE, cfg.quer) : null, nd = auto ? Math.min(PODE.length, vol0 < 10 ? 4 : vol0 < 45 ? 5 : 6) : lim(cfg.dias.length, 3, 6);
  let nJa = auto ? Math.min(nd, zero ? 3 : quantosDias(vol0, cfg.maior || vol0 * .4)) : nd;
  const maior0 = zero ? 0 : Math.max(cfg.maior || 0, vol0 / nJa);
  /* o pico combina com de onde a pessoa vem: quem corre pouco hoje não chega a 80 km por semana, por mais dias que tenha */
  const picoV = cl => lim(Math.max(Math.min(CL[cl].pico[nd], Math.max({m: 56, h: 40, d: 32, c: 27}[cl], vol0 * (auto ? 1.45 : 2.2))) * aj, vol0 * 1.15 * aj), 10, CL[cl].teto[nd]);
  const r = ritmos(cfg, picoV(classe(alvo.km))), lv = r ? (r.leve[0] + r.leve[1]) / 2 : 420;
  /* longão de treino não passa de 3h30, por mais devagar que a pessoa corra. na meia, 2h30 */
  const tetoT = cl => Math.max({m: 23, h: 14}[cl] || CL[cl].min, Math.floor((cl === 'm' ? 12600 : 9000) / lv));
  const gt = cfg.gosto || {}, picoL = cl => Math.min(cl === 'h' && (nd < 4 || picoV('h') < 38) ? 18 : CL[cl].longo, tetoT(cl), gt.teto || 99);
  const fora = s => (cfg.fora || []).find(f => s >= f.de && s <= f.ate && !f.corre), diasFora = (a, b) => { let n = 0; for (let i = 0; i <= entre(a, b); i++) if (fora(mais(a, i))) n++; return n; };
  /* quantas semanas de construir ainda faltam até o descanso da prova, contando esta. a última é a do longão maior; daí pra trás, uma sim, uma não */
  const restam = (s, b, m) => { let n = 0; for (let t = s; t > (m ? 2 : 1); t--) { if (b >= 3 && t - (m ? 2 : 1) > 1 || m && b >= 2 && t === 4) b = 0; else { n++; b++; } } return n; };
  let longos = [[mais(cfg.inicio, -3), maior0]], vols = [vol0, vol0, vol0, vol0], build = 0, kf = 0, faseAnt = '', andou = 0, teste = !cfg.marca, parado = 0, retV = 0, duro = '', kr = 0, reais = [vol0, vol0, vol0, vol0];
  const semanas = [], dias = {};
  for (let w = 0; w < N; w++) {
    const seg = mais(w0, w * 7), dom = mais(seg, 6), naSem = provas.filter(p => p.data >= seg && p.data <= dom), prova = naSem.find(p => p.id === alvo.id) || naSem[naSem.length - 1] || null;
    const vale = provas.filter(p => modoDa(p, alvo) === 'valendo'), prox = vale.find(p => p.data > dom) || null, ant = [...provas].reverse().find(p => p.data < seg) || null, sA = entre(seg, segunda(alvo.data)) / 7, frente = provas.filter(p => p.data >= seg);
    const nivV = Math.max(...vols.slice(-4)), jan = longos.filter(([d, k]) => k && entre(d, dom) <= 30), nivL = Math.max(...(jan.length ? jan : longos.filter(x => x[1]).slice(-1).map(([d, k]) => [d, k * .6])).map(x => x[1]), 0);
    /* ausência longa: volta por baixo e sobe de novo */
    const nf = diasFora(seg, dom);
    /* conta os dias da parada inteira, não só os que caem nesta semana */
    parado = nf >= 4 ? Math.max(parado + nf, ...(cfg.fora || []).filter(f => !f.corre && f.de <= dom && f.ate >= seg).map(f => entre(f.de, f.ate) + 1)) : parado;
    let fase, V, L, cl = classe((prox || prova || alvo).km), s = prox ? entre(seg, segunda(prox.data)) / 7 : 0, fq = 'nada', alivio = false, fim = null;
    const mp = prova && modoDa(prova, alvo), ma = ant && modoDa(ant, alvo), dA = ant ? entre(segunda(ant.data), seg) / 7 : 99, ca = ant && classe(ant.km);
    if (nf >= 6) { fase = 'fora'; V = nivV * .2; L = 0; }
    else if (prova) {
      cl = classe(prova.km); s = 0; fase = 'prova';
      V = nivV * (mp === 'treino' ? .5 : CL[cl].tv[0]); L = 0; fq = mp === 'treino' ? 'nada' : 'afia';
    } else if (zero && andou < ANDA.length && !(ma === 'valendo' && dA <= ({m: 2, h: 1}[ca] || 0))) {
      /* parou no meio do começo: volta tantas etapas quantas semanas ficou fora */
      fase = 'anda'; V = 0; L = 0; if (parado >= 7) andou = Math.max(0, andou - Math.round(parado / 7)); parado = 0; retV = 0;
    }
    else if (ant && ma === 'valendo' && dA <= CL[ca].volta.length && dA > 0) {
      fase = 'volta'; V = nivV * CL[ca].volta[dA - 1]; L = Math.min(nivL, picoL(ca)) * (ca === 'm' ? [0, .35, .5, .65][dA - 1] : .55);
    } else if (prox && s <= CL[cl].tira) {
      fase = 'polimento'; const f = CL[cl], so = cl === 'm'; V = nivV * (so ? f.tv[s] : .74); L = so ? Math.min(f.tl[s] * picoL('m'), nivL * (s === 2 ? .72 : .5)) : Math.min(nivL * .65, 13); fq = 'polimento';
      /* o ensaio: o último longão com cara de prova, com o ritmo dela no fim */
      if (cl === 'h' && L >= 8 || so && s === 2 && L >= 12) fim = {ensaio: true, km: so ? lim(Math.round(L * .4), 4, 8) : lim(Math.round(L * .33), 2, 4), z: so ? 'p42' : 'p21'};
    } else {
      /* semana de construir: o alvo vem de trás pra frente, o limite vem do que a pessoa já fez */
      const emEsp = prox && s <= CL[cl].esp;
      if (!emEsp) cl = classe(alvo.data >= seg || !prox ? alvo.km : prox.km);
      fase = emEsp ? 'especifico' : alvo.data >= seg && sA <= (classe(alvo.km) === 'm' ? 17 : 11) ? 'construcao' : 'base';
      let tl = 0, tv = 0;
      for (const p of frente) { const k = classe(p.km), sp = entre(seg, segunda(p.data)) / 7, f = CL[k]; if (modoDa(p, alvo) === 'treino') continue; tl = Math.max(tl, daTab(f.tl, sp, f.tlBase) * picoL(k)); tv = Math.max(tv, daTab(f.tv, sp, f.tvBase) * picoV(k)); }
      tv = Math.max(tv, Math.min(vol0 * .92 * aj, picoV(cl))); tl = Math.max(tl, Math.min(maior0 * .85, picoL(cl) * (cl === 'm' ? .7 : .8)));
      const perto = prox && s - CL[classe(prox.km)].tira <= 1, pico = sA === 3 && classe(alvo.km) === 'm';
      alivio = !pico && (build >= 3 && !perto || build >= 2 && sA === 4 && classe(alvo.km) === 'm');
      if (alivio) { fase = 'alivio'; V = nivV * .76; L = Math.min(nivL * .68, tl * .75); fq = 'nada'; }
      else {
        const volta = semanas.length && semanas[semanas.length - 1].fase === 'volta';
        L = Math.min(tl, Math.max(baixo(nivL * passo), nivL + .5)); V = Math.min(tv, volta ? nivV : Math.max(nivV * passo, nivV + 2.5));
        fq = fase;
        /* reta final da meia e da maratona: uma semana o longão é grande e leve, na outra é menor e tem o ritmo da prova dentro */
        if (emEsp && /[mh]/.test(cl) && gt.fortes !== 0 && restam(s, build, cl === 'm') % 2 === 0) {
          const m = cl === 'm', l = L * (m ? .84 : .82), z = m ? 'p42' : 'p21', conta = kr++, parte = lim(.3 + .06 * conta, .3, m ? .5 : .42), km = Math.min(Math.round(l * parte), m ? (nd < 4 ? 11 : 16) : 8, Math.floor((m ? 85 : 45) * 60 / sZ(z, r)));
          if (l >= (m ? 14 : 10) && km >= 3) { L = l; fim = {km, z, blocos: conta % 2 === 0}; }
        }
      }
    }
    /* dias livres desta semana: fora viagem, prova e véspera de prova */
    const abertos = l => l.map(i => mais(seg, i)).filter(d => d >= cfg.inicio && !fora(d) && !naSem.some(p => p.data === d) && !provas.some(p => p.data === mais(d, 1)));
    const cheia = !['prova', 'fora', 'anda'].includes(fase);
    if (auto && /^(base|construcao|especifico)$/.test(fase)) nJa = Math.max(nJa, Math.min(nd, quantosDias(V, L)));
    /* perdeu dias desta semana: o plano procura os melhores entre os que sobraram. começou no meio dela: usa o que resta dos dias de sempre */
    const g = !auto ? null : nf ? diasPra(abertos(PODE).map(dsem), cfg.quer) : G, ab = auto && !nf ? abertos(G[nJa]) : auto ? abertos(PODE) : null;
    let livres = auto ? (nf || ab.length ? ab : abertos(PODE).slice(-1)) : abertos(cfg.dias);
    const parte = !auto ? livres.length / cfg.dias.length : nf ? Math.min(1, livres.length / (nJa + 1)) : livres.length / nJa;
    /* depois de um tempo parado, volta por baixo e sobe 20% por semana até o nível de antes */
    const nivR = Math.min(nivV, Math.max(...reais.slice(-12)));
    if (fase === 'fora') retV = nivR * (parado >= 28 ? .5 : parado >= 14 ? .6 : .78);
    const voltando = cheia && retV > 0, primeira = voltando && semanas.length && semanas[semanas.length - 1].fase === 'fora';
    if (voltando) {
      V = Math.min(V, retV); if (primeira) L = Math.min(L, nivL * .7);
      if (primeira || parado >= 14 && retV < nivR * .8) fq = 'nada';
      retV *= 1.2; if (retV >= nivR) { retV = 0; parado = 0; }
    } else if (cheia && !nf) parado = 0;
    /* semana quebrada: a primeira, que começa no meio, ou a que perdeu dias pra uma viagem */
    if (cheia && parte < 1 && (nf || !w)) V *= Math.max(parte, .15);
    if (cheia && (cfg.fora || []).some(f => f.corre && f.de <= dom && f.ate >= seg)) { V *= .85; L *= .85; fq = 'nada'; }
    if (provas.some(p => p.data > dom && entre(dom, p.data) <= 3) && cheia) { V *= .75; L = Math.min(L, nivL * .5); fq = 'nada'; }
    /* depois de prova, a semana não salta: no máximo 30% acima da maior das últimas quatro de verdade, e um passo acima da maior das últimas doze */
    if (cheia) V = Math.min(V, voltando ? V : Math.max(...reais.slice(-4)) * 1.3 + 2, Math.max(...reais.slice(-12)) * passo + 2.5);
    /* o longão nunca é quase a semana inteira */
    if (cheia) L = Math.min(L, V * ({1: 1, 2: .75}[livres.length] || {3: .7, 4: .62, 5: .55, 6: .5}[nJa]));
    /* quantos dias esta semana aguenta sem virar corrida de 3 km. na leve e na da prova entram menos dias, não corridas picadas */
    if (auto && cheia) { const n = Math.min(nJa, livres.length, 1 + Math.max(nf || !w ? (V - L >= 3 ? 1 : 0) : 2, Math.floor((V - L) / 4.5))), l = n < livres.length || nf ? g[n].filter(i => livres.includes(mais(seg, i))) : null; if (l?.length) livres = l.map(i => mais(seg, i)); }
    else if (auto && fase === 'anda') livres = abertos(G[3]);
    /* semana de um ou dois treinos: o longão fica só leve */
    if (auto && fim && !fim.ensaio && livres.length < 3) fim = null;
    const fEf = fase === 'alivio' || fase === 'volta' || fase === 'fora' || fase === 'prova' ? faseAnt : fase + cl;
    if (fEf !== faseAnt) { kf = 0; faseAnt = fEf; }
    const S = {seg, fase, fq, cl, s, vol: V, longo: L, k: kf, prova, mp, nd: auto ? Math.max(3, livres.length) : nd, lg: auto ? g.longo : cfg.longo, auto, vol0, livres, naSem, r, cfg, alvo, sA, andou, teste: teste && fase === 'alivio' && !zero && (!prox || s > 2), nivL, passo, ant, ca, dA, duro, fim};
    const ses = compoe(S);
    if (ses.some(x => x.tipo === 'teste')) teste = false;
    for (const x of ses) if (FORTES.includes(x.tipo) || x.tipo === 'longo' && x.km >= 8 || x.tipo === 'prova') duro = x.data;
    if (fase === 'anda') andou++;
    if (['base', 'construcao', 'especifico'].includes(fase)) { build++; if (ses.some(x => FORTES.includes(x.tipo) && x.tipo !== 'teste')) kf++; } else if (fase !== 'anda') build = 0;
    for (const x of ses) dias[x.data] = x;
    const km = ses.reduce((a, x) => a + x.km, 0), lg = Math.max(0, ...ses.map(x => x.km)), passada = seg < wh;
    /* o que já passou entra pelo que aconteceu, não pelo que estava no papel */
    let kmR = km, lgR = lg;
    if (passada) {
      let sabe = false, soma = 0, mx = 0;
      for (let i = 0; i < 7; i++) { const f = feitos[mais(seg, i)]; if (f) { sabe = true; soma += f.km || 0; mx = Math.max(mx, f.km || 0); } }
      if (sabe) { kmR = soma; lgR = mx; if (soma < km * .6) build = 0; }
    }
    /* prova longa conta como 21 km: ninguém sai de uma maratona pronto pra 50 km na semana */
    reais.push(prova ? Math.max(kmR - prova.km, 0) + Math.min(prova.km, 21) : kmR);
    longos.push([ses.length ? ses.reduce((a, x) => x.km > a.km ? x : a).data : dom, lgR]);
    /* na semana leve o nível é o que ela correu de verdade nas últimas, não o que estava no papel */
    vols.push(fase === 'prova' ? nivV : fase === 'alivio' ? Math.max(kmR, Math.min(nivV, Math.max(...reais.slice(-4)))) : fase === 'polimento' || fase === 'volta' ? Math.min(nivV, Math.max(kmR, nivV * .97)) : kmR);
    if (fase === 'fora') { vols.pop(); vols.push(nivV); build = 0; } else if (voltando) { vols.pop(); vols.push(Math.max(kmR, nivV * .96)); }
    if (fase === 'anda' && andou === ANDA.length) { vols = [12, 12, 12, 12]; reais = [12, 12, 12, 12]; longos = [[dom, 5]]; }
    semanas.push({seg, dom, fase, cl, s, prova, km, longo: Math.max(0, ...ses.filter(x => x.tipo === 'longo').map(x => x.km)), ses, passada, modo: mp, voltando, n: nJa});
  }
  const antesDoAlvo = semanas.filter(x => x.seg < segunda(alvo.data));
  /* agora corre nestes dias, e daqui a pouco entra mais um */
  const ja = semanas.find(x => x.dom >= hoje) || semanas[semanas.length - 1], corre = {dias: auto ? G[ja.n] : cfg.dias, longo: auto ? G.longo : cfg.longo, entra: []};
  if (auto) for (const x of semanas) { const antes = corre.entra.length ? corre.entra[corre.entra.length - 1].n : ja.n; if (x.seg > ja.seg && x.n > antes) corre.entra.push({em: x.seg, n: x.n, dias: G[x.n].filter(d => !G[antes].includes(d))}); }
  return {semanas, dias, alvo, provas, r, corre, maiorLongo: Math.max(0, ...antesDoAlvo.map(x => x.longo)), pico: Math.max(0, ...antesDoAlvo.map(x => x.km)), N, passo, vol0, tetoT: tetoT(classe(alvo.km))};
}
/* monta os dias da semana: um longo, um ou dois fortes longe dele, o resto leve */
function compoe(S) {
  const {fase, fq, cl, vol, cfg, r, livres, prova, naSem, nd} = S, colado = d => S.duro && entre(S.duro, d) < 2, sai = [], poe = (data, x) => sai.push({data, ...x});
  for (const p of naSem) poe(p.data, {tipo: 'prova', nome: p.nome, km: p.km, prova: p.id, passos: [P('Prova', {km: p.km}, S.mp === 'treino' ? 'leve' : RITMO[classe(p.km)][0], 'forte')], porque: modoDa(p, S.alvo) === 'treino' ? 'Esta é treino: corre leve e guarda a perna pra prova principal.' : PORQUE.prova});
  if (fase === 'anda') {
    const l = livres.length > 4 ? livres.filter(d => dsem(d) !== (S.lg + 1) % 7 && dsem(d) !== (S.lg + 6) % 7).slice(0, 4) : livres;
    for (const d of l) poe(d, andaCorre(S.andou, dsem(d) === S.lg));
    return sai.sort((a, b) => a.data < b.data ? -1 : 1);
  }
  if (!livres.length || vol < 2) return sai;
  const nF = cfg.gosto?.fortes, lvS = r ? (r.leve[0] + r.leve[1]) / 2 : 400;
  if (prova) {
    /* véspera é folga; depois da prova também */
    const usa = livres.filter(d => d < mais(prova.data, -1)), q = fq === 'afia' ? usa.filter(d => entre(d, prova.data) >= 3 && entre(d, prova.data) <= 5 && !colado(d)).sort((a, b) => Math.abs(entre(a, prova.data) - 4) - Math.abs(entre(b, prova.data) - 4))[0] : null, n = Math.min(usa.length, cl === 'm' ? 3 : 4), us = usa.slice(-n);
    let resta = vol;
    if (q && us.includes(q)) { const f = forte({...S, fase: 'afia'}, r); poe(q, f); resta -= f.km; }
    const lv = us.filter(d => d !== q);
    for (const d of lv) poe(d, leve(arred(lim(resta / Math.max(1, lv.length), 3, 8))));
    return sai.sort((a, b) => a.data < b.data ? -1 : 1);
  }
  /* o longo: no dia que a pessoa escolheu, ou no melhor que sobrou */
  let ld = livres.find(d => dsem(d) === S.lg) || livres.filter(d => dsem(d) >= 5)[0] || livres[livres.length - 1];
  /* longão não cola em prova nem em outro treino forte da semana anterior */
  const longe = d => !colado(d) && !(S.ant && entre(S.ant.data, d) < (S.ca === 'c' ? 2 : 3));
  let semLongo = false;
  if (!longe(ld)) { const o = livres.filter(longe); if (o.length) ld = o[o.length - 1]; else semLongo = true; }
  let L = S.longo >= 3 && !semLongo ? (S.longo < 10 ? baixo(S.longo + .01) : Math.floor(S.longo + .01)) : 0;
  let outros = livres.filter(d => d !== ld), resto = Math.max(0, vol - L);
  /* depois de prova, os primeiros dias são de folga */
  if (fase === 'volta' && S.dA === 1) outros = outros.filter(d => entre(S.ant.data, d) >= (S.ca === 'm' ? 6 : 3));
  if (S.dA === 1 && S.ca !== 'm' && fase !== 'volta' && S.ant) outros = outros.filter(d => entre(S.ant.data, d) >= 2);
  const cabem = Math.max(L ? 1 : 0, Math.min(outros.length, Math.floor(resto / 3)));
  const dist = d => { const a = Math.abs(entre(ld, d)); return Math.min(a, 7 - a); };
  while (outros.length > cabem) outros.splice(outros.indexOf([...outros].sort((a, b) => dist(a) - dist(b) || (a > b ? -1 : 1))[0]), 1);
  let q1 = null, q2 = null;
  if (S.teste && outros.length && vol >= 7.5 + (outros.length - 1) * 3) { q1 = [...outros].filter(d => !colado(d)).sort((a, b) => dist(b) - dist(a))[0]; if (!q1 || dist(q1) < 2) { q1 = ld; L = 0; } const ps = [AQ(1.5), P('Valendo', {km: 5}, 'livre', 'forte'), SO(1)]; poe(q1, {tipo: 'teste', nome: 'Teste de 5 km', km: 7.5, passos: ps, porque: PORQUE.teste}); resto -= 7.5; }
  else if (fq !== 'nada' && nF !== 0 && outros.length && vol >= 11) {
    q1 = outros.filter(d => !colado(d) && dist(d) >= 2).sort((a, b) => dist(b) - dist(a) || (a < b ? -1 : 1))[0] || null;
    if (q1) { const f = forte({...S, fase: fq}, r); const noL = S.fim && !S.fim.ensaio && !(r && S.fim.z === 'p42' && r.p42 >= r.leve[0]) ? S.fim.km * sZ(S.fim.z, r) : 0; if ((f.km <= resto - (outros.length - 1) * 2.5 || outros.length === 1) && !(noL && noL + duroS(f.passos, r) > .27 * Math.min(vol, L + f.km + (outros.length - 1) * 6) * lvS)) { poe(q1, f); resto -= f.km; } else q1 = null; }
    /* segundo treino forte só pra quem corre cinco dias ou mais, com volume, e só se 4/5 do tempo da semana continuar leve.
       na semana em que o longão já tem ritmo de prova, também não: três dias pesados é demais */
    if (q1 && nF !== 1 && (!S.fim || nF === 2) && (nF === 2 ? outros.length >= 3 && vol >= 24 && fq !== 'polimento' : outros.length >= 4 && vol >= 42 && (!S.auto || S.vol0 >= 30) && (fq === 'construcao' || fq === 'especifico'))) {
      q2 = outros.filter(d => d !== q1 && !colado(d) && Math.abs(entre(d, q1)) >= 2 && dist(d) >= 2).sort((a, b) => Math.abs(entre(b, q1)) - Math.abs(entre(a, q1)))[0] || null;
      if (q2) { const f = forte({...S, fase: fq}, r, true); if (f.km <= resto - (outros.length - 2) * 2.5 && (nF === 2 || duroS([...sai.find(x => x.data === q1).passos, ...f.passos], r) <= .2 * vol * lvS)) { poe(q2, f); resto -= f.km; } else q2 = null; }
    }
  }
  const lv = outros.filter(d => d !== q1 && d !== q2);
  /* o ritmo da prova dentro do longão: em blocos no começo da reta final, direto no fim depois */
  let fim = null, porque = '';
  if (L >= 8 && S.fim) {
    const {z, blocos, ensaio} = S.fim, km = Math.min(S.fim.km, Math.max(2, Math.floor(L * .42))), d = z === 'p42' ? (km >= 12 ? 4 : 3) : 2, n = Math.floor(km / d);
    fim = blocos && n > 1 && n * d + n + 3 <= L ? [n, d, z] : [km, z]; if (ensaio) porque = PORQUE.ensaio;
  }
  if (L) poe(ld, longao(L, fim, porque)); else if (livres.includes(ld) && ld !== q1) lv.push(ld);
  if (lv.length) {
    /* quando é o plano que escolhe os dias, ele prefere uma corrida a menos a duas picadas, e nenhuma leve chega perto do longão */
    if (S.auto) while (lv.length > 1 && resto / lv.length < 5.6 && sai.length + lv.length > 3) lv.splice(lv.indexOf([...lv].sort((a, b) => dist(a) - dist(b) || (a > b ? -1 : 1))[0]), 1);
    const peso = d => { const a = entre(ld, d); return a === -1 ? S.auto ? .85 : .75 : a === 1 || a === -6 ? .85 : 1.1; }, soma = lv.reduce((a, d) => a + peso(d), 0), max = Math.min(L ? Math.max(5, S.auto ? L < 13 ? L * .8 : lim(L * .75, 10, 14) : Math.min(16, L * .75)) : 10, 5700 / lvS), min = S.auto && vol >= 15 ? 4 : 3;
    const comRetas = !['volta', 'alivio', 'polimento'].includes(fase) && vol >= 14 ? lv.slice().sort((a, b) => dist(b) - dist(a))[0] : null;
    for (const d of lv) poe(d, leve(arred(lim(resto * peso(d) / soma, min, max)), d === comRetas && !S.teste, r));
  }
  /* acerta a conta: o arredondamento não pode fazer a semana passar do combinado */
  const tot = () => sai.reduce((a, x) => a + x.km, 0), solto = () => sai.filter(x => x.tipo === 'leve' && x.km > (S.auto && vol >= 15 ? 4 : 3)).sort((a, b) => b.km - a.km)[0];
  for (let g = 0; g < 30 && tot() > vol + 1 && solto(); g++) { const x = solto(), i = sai.indexOf(x); sai[i] = {data: x.data, ...leve(x.km > 6 ? x.km - 1 : x.km - .5, !!x.sub, r)}; }
  return sai.sort((a, b) => a.data < b.data ? -1 : 1);
}

/* diz a verdade sobre o prazo */
function veredito(pl, cfg, apertou) {
  /* quem corre mais devagar chega no limite de tempo antes de chegar no de distância, e tá tudo certo */
  const a = pl.alvo, c = CL[classe(a.km)], min = Math.min(c.min, pl.tetoT), cheio = Math.min(c.longo, pl.tetoT), m = pl.maiorLongo;
  pl.nivel = classe(a.km) === 'c' || classe(a.km) === 'd' ? (m >= min ? 'folga' : m >= min * .7 ? 'apertado' : 'nao') : m >= cheio * .87 && m >= min && !apertou ? 'folga' : m >= min && !apertou ? 'certo' : m >= min * .92 ? 'apertado' : 'nao';
  pl.apertou = apertou;
  /* do zero aos 42 km em menos de um ano nunca é folgado, mesmo quando a conta fecha */
  pl.doZero = cfg.vol < 6 && classe(a.km) === 'm' && pl.N < 52 && pl.nivel !== 'nao';
  if (pl.doZero) pl.nivel = 'apertado';
  return pl;
}

/* ---------- a semana de agora ---------- */
const ehForte = x => !!x && (FORTES.includes(x.tipo) || x.tipo === 'prova' || x.tipo === 'longo' && x.km >= 8);
/* o plano como ele está hoje: trocas que a pessoa fez, o que furou muda de dia, e o passado fica como foi */
function agora(cfg, feitos, hoje, passado = {}) {
  const pl = plano(cfg, feitos, hoje), D = pl.dias, sem = segunda(hoje), fez = d => feitos[d] && !feitos[d].nao, furou = d => !!feitos[d]?.nao;
  for (const [a, b] of cfg.trocas || []) { const x = D[a], y = D[b]; if (x?.tipo === 'prova' || y?.tipo === 'prova') continue; delete D[a]; delete D[b]; if (x) D[b] = {...x, data: b}; if (y) D[a] = {...y, data: a}; }
  for (const d in cfg.extra || {}) if (d >= hoje && !D[d]) D[d] = {data: d, ...leve(cfg.extra[d] || 5), extra: true};
  /* hoje também congela, depois de marcado: a conta nova não troca o treino que a pessoa acabou de fazer */
  for (const d in passado) if (d < hoje || d === hoje && feitos[d]) { if (passado[d]) D[d] = passado[d]; else delete D[d]; }
  const fora = d => (cfg.fora || []).some(f => d >= f.de && d <= f.ate && !f.corre), resta = [];
  for (let i = 0; i < 7; i++) { const d = mais(sem, i); if (d >= hoje && !fez(d) && !furou(d) && (cfg.auto ? podeEm(cfg) : cfg.dias).includes(dsem(d)) && !fora(d) && !pl.provas.some(p => p.data === d || p.data === mais(d, 1))) resta.push(d); }
  /* treino que já tinha mudado de dia, e esse dia passou ou foi marcado, não muda de novo */
  const perdidos = []; for (let i = 0; i < 7; i++) { const d = mais(sem, i), x = D[d]; if (d > hoje || !furou(d) || !ehForte(x) || x.tipo === 'prova' || x.foi && (x.foi < hoje || feitos[x.foi])) continue; const {foi, perdeu, ...y} = x; perdidos.push(y); }
  /* o longão vem primeiro, depois o treino forte. o leve que furou não volta */
  for (const x of perdidos.sort((a, b) => (b.tipo === 'longo') - (a.tipo === 'longo'))) {
    const vizinho = d => [mais(d, -1), mais(d, 1)].some(v => v !== x.data && ehForte(D[v]) && !furou(v)), op = resta.filter(d => (!D[d] || D[d].tipo === 'leve') && !vizinho(d));
    const d = x.tipo === 'longo' ? op[op.length - 1] : op[0];
    if (d) { D[d] = {...x, data: d, veio: x.data}; D[x.data] = {...x, foi: d}; resta.splice(resta.indexOf(d), 1); } else D[x.data] = {...x, perdeu: true};
  }
  /* o que a pessoa mudou em cada dia entra por cima do plano */
  for (const d in cfg.ajustes || {}) if (D[d] && d >= hoje && !(d in passado && feitos[d])) D[d] = ajusta(D[d], cfg.ajustes[d], pl.r, classe(pl.alvo.km), doDia(d, pl));
  if (cfg.gosto?.medida === 'min') for (const d in D) { const x = D[d]; if (d < hoje || d in passado || x.tempo || x.tipo !== 'leve' && x.tipo !== 'longo') continue; const lv = pl.r ? (pl.r.leve[0] + pl.r.leve[1]) / 2 : 400; D[d] = {...x, tempo: Math.max(10, Math.round(x.km * lv / 300) * 5), passos: x.passos.map(p => { if (p.nome !== 'Leve' || !p.km) return p; const {km, ...o} = p; return {...o, min: Math.max(5, Math.round(km * lv / 300) * 5)}; })}; }
  for (const w of pl.semanas) { w.ses = []; for (let i = 0; i < 7; i++) { const x = D[mais(w.seg, i)]; if (x) w.ses.push(x); } }
  return pl;
}

/* um dia depois do outro. E guarda tudo da pessoa: o que passou congela como era, e o resto se refaz */
function roda(E, hoje) {
  for (const d in E.frente) if (d < hoje && !(d in E.passado)) E.passado[d] = E.frente[d];
  if (!E.feitos[hoje]) delete E.passado[hoje];
  const pl = agora(E.cfg, E.feitos, hoje, E.passado); if (E.cfg.auto) { E.cfg.dias = [...pl.corre.dias]; E.cfg.longo = pl.corre.longo; }
  /* pra onde foi o treino furado também fica anotado, senão ele muda de dia duas vezes */
  for (let i = 0; i < 7; i++) { const d = mais(segunda(hoje), i); if (d <= hoje && d in E.passado) E.passado[d] = pl.dias[d] || null; }
  E.frente = {}; for (let i = 0; i < 28; i++) { const d = mais(hoje, i); E.frente[d] = pl.dias[d] || null; }
  return pl;
}
/* f é o que aconteceu no dia: {km} ou {nao: true}. sem f, desmarca */
function anota(E, pl, d, f, hoje) {
  if (f) { E.feitos[d] = f; if (d === hoje && !(d in E.passado)) E.passado[d] = pl.dias[d] || null; }
  else { delete E.feitos[d]; if (d === hoje) delete E.passado[d]; }
}

/* ---------- o que muda de um plano pro outro, em português ---------- */
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], MESC = MES.map(m => m.slice(0, 3)), DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'], DIAC = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const porExtenso = s => `${dt(s).getDate()} de ${MES[dt(s).getMonth()]}`, curto = s => `${dt(s).getDate()} ${MESC[dt(s).getMonth()]}`;
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
const num = x => String(Math.round(x * 10) / 10).replace('.', ',');
const faixa = (a, b) => a.slice(0, 7) === b.slice(0, 7) ? `De ${dt(a).getDate()} a ${porExtenso(b)}` : `De ${porExtenso(a)} a ${porExtenso(b)}`;
const relogioDe = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)}h${p2(m % 60)}` : `${m} min`; };
const pace = s => `${Math.floor(s / 60)}:${p2(Math.round(s % 60))}`;
const nomeKm = km => km > 42 && km < 43 ? 'maratona' : km > 21 && km < 21.2 ? 'meia' : `${num(km)} km`;
function explica(a, b, ca, cb) {
  const l = [], alvo = b.alvo, gr = pl => pl.semanas.filter(w => w.seg < segunda(pl.alvo.data)).reduce((m, w) => !m || w.longo > m.longo ? w : m, null), la = gr(a), lb = gr(b);
  const novas = b.provas.filter(p => !a.provas.some(q => q.id === p.id && q.data === p.data && q.km === p.km)), sairam = a.provas.filter(p => !b.provas.some(q => q.id === p.id));
  for (const p of novas) {
    if (p.id === alvo.id) { l.push(`A prova principal passa a ser ${p.nome}, em ${porExtenso(p.data)}.`); continue; }
    const g = Math.round(entre(p.data, alvo.data) / 7), modo = modoDa(p, alvo), w = b.semanas.findIndex(x => x.prova?.id === p.id), esp = b.semanas.filter((x, i) => i < w && i > w - 9 && x.fase === 'especifico' && x.cl === classe(p.km) && classe(p.km) !== classe(alvo.km));
    l.push(g > 0 ? `${p.nome} entra em ${porExtenso(p.data)}, ${g === 1 ? 'uma semana' : `${g} semanas`} antes da prova principal.` : `${p.nome} entra em ${porExtenso(p.data)}, depois da prova principal.`);
    if (modo === 'treino') l.push(p.modo === 'treino' ? 'Entra como treino: troca o longão daquela semana, sem descanso antes.' : 'Fica perto demais pra correr forte. Entra como treino, no lugar do longão, e a perna chega inteira na prova principal.');
    else {
      if (esp.length > 1 && w > 3) l.push(`A partir de ${porExtenso(esp[0].seg)}, o treino forte passa a ser no ${RITMO[classe(p.km)][1]}.`);
      const ve = b.semanas[w - 1], dp = b.semanas[w + 1];
      if (ve && ve.fase === 'polimento') l.push(`A semana antes cai pra ${Math.round(ve.km)} km. ${dp && dp.fase === 'volta' ? 'A depois é só corrida leve.' : ''}`.trim());
    }
  }
  for (const p of sairam) l.push(`${p.nome} sai do caminho.`);
  if (ca.vol !== cb.vol) l.push(`Você parte de ${num(cb.vol)} km por semana.`);
  if (a.corre.dias.join() !== b.corre.dias.join()) l.push(`Você corre ${lista(b.corre.dias.map(i => DIAS[i]))}.`); else if (cb.auto && JSON.stringify(a.corre.entra) !== JSON.stringify(b.corre.entra)) { const e = entraTxt(b); if (e) l.push(e); }
  if (a.corre.longo !== b.corre.longo) l.push(`O longão passa pra ${DIAS[b.corre.longo]}.`);
  const ga = ca.gosto || {}, gb = cb.gosto || {}, TP = {tiro: 'tiros', firme: 'ritmo firme', subida: 'subida', variado: 'variado', misto: 'um pouco de cada'};
  if (ga.fortes !== gb.fortes) l.push(gb.fortes === 0 ? 'Sem treino forte. Fica só leve e longão.' : gb.fortes === 1 ? 'Um treino forte por semana.' : gb.fortes === 2 ? 'Dois treinos fortes por semana, quando cabe.' : 'O plano escolhe quantos treinos fortes cabem.');
  if ((ga.tipo || 'misto') !== (gb.tipo || 'misto')) l.push(`O treino forte passa a ser mais de ${TP[gb.tipo || 'misto']}. Perto da prova, o ritmo dela continua entrando.`);
  if (ga.teto !== gb.teto) l.push(gb.teto ? `Longão até ${gb.teto} km.` : 'O longão volta ao tamanho do plano.');
  for (const f of (cb.fora || []).filter(f => !(ca.fora || []).some(g => g.de === f.de && g.ate === f.ate && g.corre === f.corre))) {
    if (f.corre) { l.push(`${faixa(f.de, f.ate)}, fica tudo leve.`); continue; }
    const naProva = cb.provas.find(p => p.data >= f.de && p.data <= f.ate);
    const w0 = segunda(f.de), entrou = f.de === f.ate ? SETE.map(i => mais(w0, i)).find(d => !a.dias[d] && b.dias[d]) : null;
    l.push(f.de === f.ate ? `${porExtenso(f.de)} vira folga${entrou ? `, e entra uma corrida ${dsem(entrou) > 4 ? 'no' : 'na'} ${DIAS[dsem(entrou)]}` : ''}.` : `${faixa(f.de, f.ate)}, ${naProva ? `só a prova, dia ${dt(naProva.data).getDate()}` : 'nada de corrida'}.`);
    const v = b.semanas.find(w => w.seg > f.ate), antes = v && a.semanas.find(w => w.seg === v.seg);
    if (v && entre(f.de, f.ate) >= 5 && antes && v.km < antes.km * .92) l.push(`Você volta com ${Math.round(v.km)} km na semana, em vez de ${Math.round(antes.km)}, e sobe aos poucos.`);
  }
  for (const [x, y] of (cb.trocas || []).slice((ca.trocas || []).length)) { const s = a.dias[x], t = a.dias[y]; if (s) l.push(`${s.nome}${s.tipo === 'leve' || s.tipo === 'longo' ? `, ${num(s.km)} km,` : ''} passa de ${DIAS[dsem(x)]} pra ${DIAS[dsem(y)]}, ${porExtenso(y)}.`); if (t) l.push(`${t.nome}${t.tipo === 'leve' || t.tipo === 'longo' ? `, ${num(t.km)} km,` : ''} vai pra ${DIAS[dsem(x)]}, ${porExtenso(x)}.`); }
  if (b.r && (!a.r || Math.abs(a.r.vd - b.r.vd) > .3)) l.push(`Seus ritmos ${a.r ? 'mudam' : 'ficam prontos'}: leve entre ${pace(b.r.leve[0])} e ${pace(b.r.leve[1])} por km, firme a ${pace(b.r.limiar)}.`);
  const pa = Math.round(a.pico), pb = Math.round(b.pico);
  if (Math.abs(pa - pb) >= 3) l.push(`A semana mais cheia vai de ${pa} pra ${pb} km.`);
  if (la && lb && a.alvo.id === alvo.id && la.longo && lb.longo) l.push(Math.abs(la.longo - lb.longo) >= 1 ? `O maior longão vai de ${num(la.longo)} pra ${num(lb.longo)} km, em ${porExtenso(lb.ses.find(x => x.tipo === 'longo').data)}.` : novas.length ? `O maior longão continua em ${num(lb.longo)} km, em ${porExtenso(lb.ses.find(x => x.tipo === 'longo').data)}.` : '');
  return [...new Set(l.filter(Boolean))];
}
/* "O sábado entra em março, e a quarta em julho." */
const entraTxt = pl => { const l = pl.corre.entra.map(e => `${lista(e.dias.map(d => `${d > 4 ? 'o' : 'a'} ${DIAS[d]}`))} ${e.dias.length > 1 ? 'entram' : 'entra'} em ${MES[dt(mais(e.em, 3)).getMonth()]}`); if (!l.length) return ''; const t = l.length > 1 ? `${l[0]}, e ${l.slice(1).join(', e ').replace(/ entra em/g, ' em').replace(/ entram em/g, ' em')}` : l[0]; return t[0].toUpperCase() + t.slice(1) + '.'; };
/* a frase honesta sobre o prazo */
function prazo(pl) {
  const a = pl.alvo, L = num(pl.maiorLongo), n = nomeKm(a.km);
  if (pl.nivel === 'folga') return `Dá tempo com folga. O maior longão chega a ${L} km sem subir mais de 10% por vez.`;
  if (pl.nivel === 'certo') return `Dá tempo. O maior longão chega a ${L} km.`;
  if (pl.doZero) return 'Dá, mas é apertado. Do zero até os 42 km, o corpo costuma pedir mais de um ano. A meia é um passo mais seguro.';
  if (pl.nivel === 'apertado') return `Dá, mas é apertado. ${pl.apertou ? 'Os longões precisam crescer mais rápido do que o recomendado, e isso aumenta o risco de lesão.' : `O maior longão fica em ${L} km.`}`;
  return `Eu não faria esta ${n === 'maratona' || n === 'meia' ? n : 'prova'} neste prazo. O maior longão para em ${L} km${a.km > 30 ? ', pouco pra 42' : a.km > 15 ? ', pouco pra 21' : ''}.`;
}
if (typeof module !== 'undefined') { module.exports = {P, X, AQ, SO, TR, PORQUE, T_LIM, T_TIRO, cabe, LIVRO, doLivro, duroS, DOSE, sZ, RODA, leve, longao, p2, iso, dt, mais, entre, dsem, segunda, ritmos, vdot, tempoDe, plano, classe, alvoDe, modoDa, CL, NOMES, somaKm, kmT, RITMO, arred, agora, explica, prazo, porExtenso, curto, lista, roda, anota, num, pace, relogioDe, nomeKm, DIAS, DIAC, MES, MESC, FORTES, ehForte, vel, paceEm, lim, baixo, faixa, r5, diasPra, custoDias, quantosDias, podeEm, entraTxt, longeD, SETE}; require('./ajuste.js'); }
