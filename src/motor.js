/* motor.js: do que a pessoa corre hoje até a prova.
   Funções puras: com a mesma entrada, sai sempre o mesmo plano. */
const p2 = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const dt = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const mais = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const entre = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const dsem = s => (dt(s).getDay() + 6) % 7, segunda = s => mais(s, -dsem(s));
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
    tl: [0, .42, .66, 1, .97, .95, .91, .87, .84, .82, .79, .76, .73, .70, .67, .64, .62, .60, .59, .57, .56, .55, .53, .52, .50], tlBase: .48, tv: [.30, .50, .70, .97, 1, 1, .98, .96, .94, .92, .89, .86, .83, .80, .78, .76, .74, .73, .72, .71, .70, .69, .68, .67, .66], tvBase: .64, volta: [.18, .42, .62, .82]},
  h: {pico: {3: 30, 4: 38, 5: 46, 6: 56}, teto: {3: 48, 4: 64, 5: 80, 6: 95}, longo: 18, min: 14, esp: 7, tira: 1,
    tl: [0, .62, 1, .96, .93, .90, .87, .84, .81, .78, .75, .73, .71, .69, .67], tlBase: .64, tv: [.42, .72, 1, 1, .97, .94, .91, .87, .83, .79, .75], tvBase: .70, volta: [.60]},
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
  ritmo: 'Pra sentir o ritmo da prova até ele ficar natural.', afia: 'Curto. A perna lembra do ritmo e chega descansada.', teste: 'O tempo dos 5 km define os seus ritmos daqui pra frente.', anda: 'Corre devagar de propósito. Caminhar faz parte do treino.', prova: 'É hoje.'
};
const RITMO = {m: ['p42', 'ritmo de maratona'], h: ['p21', 'ritmo de meia'], d: ['p10', 'ritmo de 10 km'], c: ['p5', 'ritmo de 5 km']};
/* tabelas de treino forte, do menor pro maior. entra o maior que cabe no volume da semana */
const T_LIM = [[3, 1], [4, 1], [5, 1], [3, 2], [4, 2], [3, 3], [5, 2]], T_TIRO = [[5, .4], [6, .4], [5, .6], [5, .8], [6, .8], [5, 1], [6, 1]], T_MEIA = [[3, 1], [2, 2], [3, 2], [2, 3], [4, 2], [3, 3], [2, 5]], T_CURTO = [[6, .4], [8, .4], [6, .6], [5, .8], [6, .8], [5, 1], [6, 1]];
const cabe = (t, max, k = 0) => { const l = t.filter(([n, d]) => n * d <= max + .01); return (l.length ? l : t.slice(0, 1))[Math.max(0, (l.length || 1) - 1 - k)]; };
const kmT = d => d < 1 ? `${d * 1000} m` : `${String(d).replace('.', ',')} km`;
const blocos = (tipo, nome, [n, d], z, desc, r, aq, so) => { const passos = [AQ(aq), X(n, P('Forte', {km: d}, z, 'forte'), TR(desc)), SO(so)]; return {tipo, nome: `${n} × ${kmT(d)}`, sub: nome, passos, km: arred(somaKm(passos, r)), porque: PORQUE[tipo === 'ritmo' ? 'ritmo' : tipo]}; };
/* o tipo que a pessoa prefere entra no lugar do rodízio, menos perto da prova */
function forte(S0, r) {
  const gosta = S0.cfg?.gosto?.tipo, S = S0; let {k} = S0;
  if (gosta && gosta !== 'misto' && (S.fase === 'base' || S.fase === 'construcao' || S.k % 2)) { const f = doGosto(gosta, S, r); if (f) return f; }
  const {fase, cl, s, vol} = S, aq = vol >= 35 ? 2 : 1.5, so = vol >= 45 ? 2 : 1;
  const lm = lim(vol * .15, 3, 10), tr = lim(vol * .11, 2, 6);
  if (fase === 'afia') { const n = cl === 'm' ? 3 : 4, d = cl === 'c' || cl === 'd' ? .4 : 1; return {...blocos('ritmo', `no ${RITMO[cl][1]}`, [n, d], RITMO[cl][0], cl === 'c' || cl === 'd' ? 1.5 : 2, r, 1.5, 1), porque: PORQUE.afia}; }
  if (fase === 'polimento') return cl === 'm' ? blocos('ritmo', 'no ritmo de maratona', s === 2 ? [3, 2] : [4, 1], 'p42', 2, r, aq, 1) : blocos('ritmo', `no ${RITMO[cl][1]}`, s === 2 ? [3, 1] : [4, 1], RITMO[cl][0], 2, r, aq, 1);
  if (fase === 'base') {
    const v = k % 3, volta = Math.min(3, Math.floor(k / 3));
    if (v === 0) { const n = [8, 10, 12, 14][volta], ps = [AQ(aq), X(n, P('Rápido', {min: 1}, 'livre', 'forte'), TR(1)), SO(1)]; return {tipo: 'variado', nome: `${n} × 1 min`, sub: 'rápido e solto', passos: ps, km: arred(somaKm(ps, r)), porque: PORQUE.variado}; }
    if (v === 1) { const n = [6, 8, 8, 10][volta], sg = [20, 30, 40, 45][volta], ps = [AQ(aq), X(n, P('Sobe', {seg: sg}, 'livre', 'forte'), P('Volta andando', {min: 1.5}, 'solto', 'descansa')), SO(1)]; return {tipo: 'subida', nome: `${n} × ${sg} s`, sub: 'na subida', passos: ps, km: arred(somaKm(ps, r)), porque: PORQUE.subida}; }
    return blocos('limiar', 'firme', cabe(T_LIM, lm * .8), 'limiar', 2, r, aq, so);
  }
  if (cl === 'm') {
    if (fase === 'construcao') return k % 2 ? blocos('tiro', 'forte', cabe(T_TIRO, tr, Math.max(0, 1 - Math.floor(k / 4))), 'tiro', 2, r, aq, so) : blocos('limiar', 'firme', cabe(T_LIM, lm, Math.max(0, 1 - Math.floor(k / 4))), 'limiar', 2, r, aq, so);
    if (k % 2) return blocos('limiar', 'firme', cabe(T_LIM, lm), 'limiar', 2, r, aq, so);
    const km = lim(Math.round(vol * .17), 4, 12), ps = [AQ(aq), P('Ritmo', {km}, 'p42', 'forte'), SO(1)];
    return {tipo: 'ritmo', nome: `${km} km no ritmo`, sub: 'da maratona', passos: ps, km: arred(somaKm(ps, r)), porque: PORQUE.ritmo};
  }
  if (cl === 'h') {
    if (fase === 'construcao') return k % 2 ? blocos('tiro', 'forte', cabe(T_TIRO, tr), 'tiro', 2, r, aq, so) : blocos('limiar', 'firme', cabe(T_LIM, lm), 'limiar', 2, r, aq, so);
    return k % 3 === 1 ? blocos('tiro', 'forte', cabe(T_TIRO, tr), 'tiro', 2, r, aq, so) : blocos('ritmo', 'no ritmo de meia', cabe(T_MEIA, lm * 1.1, Math.max(0, 2 - k)), 'p21', 2, r, aq, so);
  }
  return k % 2 ? blocos('limiar', 'firme', cabe(T_LIM, lm * .8), 'limiar', 2, r, aq, so) : blocos('tiro', `no ${RITMO[cl][1]}`, cabe(T_CURTO, tr, Math.max(0, 1 - Math.floor(k / 3))), RITMO[cl][0], cl === 'c' ? 1.5 : 2, r, aq, so);
}
function doGosto(j, {vol, k, fase}, r) {
  if (!['base', 'construcao', 'especifico'].includes(fase)) return null;
  const aq = vol >= 35 ? 2 : 1.5, so = vol >= 45 ? 2 : 1, v = Math.min(3, Math.floor(k / 3)), monta = (tipo, nome, sub, ps) => ({tipo, nome, sub, passos: ps, km: arred(somaKm(ps, r)), porque: PORQUE[tipo]});
  if (j === 'tiro') return blocos('tiro', 'forte', cabe(T_TIRO, lim(vol * .11, 2, 6), k % 2), 'tiro', 2, r, aq, so);
  if (j === 'firme') return blocos('limiar', 'firme', cabe(T_LIM, lim(vol * .15, 3, 10), k % 2), 'limiar', 2, r, aq, so);
  if (j === 'subida') { const n = [6, 8, 8, 10][v] + k % 2, sg = [20, 30, 40, 45][v]; return monta('subida', `${n} × ${sg} s`, 'na subida', [AQ(aq), X(n, P('Sobe', {seg: sg}, 'livre', 'forte'), P('Volta andando', {min: 1.5}, 'solto', 'descansa')), SO(1)]); }
  const n = [8, 10, 12, 14][v] + k % 2; return monta('variado', `${n} × 1 min`, 'rápido e solto', [AQ(aq), X(n, P('Rápido', {min: 1}, 'livre', 'forte'), TR(1)), SO(1)]);
}
const leve = (km, retas) => retas ? {tipo: 'leve', nome: 'Leve', sub: 'com 6 retas no fim', km, passos: [P('Leve', {km: Math.max(1, km - 1)}, 'leve'), X(6, P('Reta', {seg: 20}, 'livre', 'forte'), P('Leve', {min: 1}, 'solto', 'descansa'))], porque: PORQUE.retas} : {tipo: 'leve', nome: 'Leve', km, passos: [P('Leve', {km}, 'leve')], porque: PORQUE.leve};
function longao(km, fim) {
  return fim ? {tipo: 'longo', nome: 'Longão', sub: `os últimos ${fim[0]} km no ritmo`, km, passos: [P('Leve', {km: km - fim[0]}, 'leve'), P('Ritmo', {km: fim[0]}, fim[1], 'forte')], porque: PORQUE.longoRitmo} : {tipo: 'longo', nome: 'Longão', km, passos: [P('Leve', {km}, 'leve')], porque: PORQUE.longo};
}
/* pra quem ainda não corre: dez semanas trocando caminhada por corrida */
const ANDA = [[8, 1, 2], [8, 1.5, 2], [7, 2, 2], [6, 3, 2], [5, 4, 2], [4, 6, 2], [4, 7, 1], [3, 10, 1], [2, 15, 1], [1, 30, 0]];
function andaCorre(sem, longo) {
  const [n, c, a] = ANDA[Math.min(sem, ANDA.length - 1)], v = longo && n > 1 ? n + 1 : n, ps = [P('Caminha', {min: 5}, 'solto', 'aquece'), a ? X(v, P('Corre leve', {min: c}, 'livre', 'forte'), P('Caminha', {min: a}, 'solto', 'descansa')) : P('Corre leve', {min: c + (longo ? 5 : 0)}, 'livre', 'forte')], min = 5 + (a ? v * (c + a) : c + (longo ? 5 : 0)), corre = a ? v * c : c + (longo ? 5 : 0);
  return {tipo: 'anda', nome: a ? `${v} × ${String(c).replace('.', ',')} min` : `${corre} min sem parar`, sub: a ? 'correndo, com caminhada no meio' : 'correndo leve', min, km: baixo(corre / 7.5 + (min - corre) / 11), passos: ps, porque: PORQUE.anda};
}

const FORTES = ['limiar', 'tiro', 'subida', 'variado', 'ritmo', 'teste'];
/* ---------- o plano ---------- */
const NOMES = {anda: 'Começo', base: 'Base', construcao: 'Construção', especifico: 'Específico', polimento: 'Descanso pra prova', prova: 'Semana da prova', volta: 'Recuperação', alivio: 'Semana leve', fora: 'Fora'};
function plano(cfg, feitos = {}, hoje = cfg.inicio) {
  const calma = simula(cfg, feitos, hoje, 1.10);
  /* se no passo seguro o longão não chega onde precisa, tenta um passo maior e avisa */
  const a = calma.alvo, c = CL[classe(a.km)];
  if (calma.maiorLongo >= c.min || cfg.zeroOk === false) return veredito(calma, cfg, false);
  const pressa = simula(cfg, feitos, hoje, 1.17);
  return pressa.maiorLongo > calma.maiorLongo + 1 ? veredito(pressa, cfg, true) : veredito(calma, cfg, false);
}
function simula(cfg, feitos, hoje, passo) {
  const provas = [...cfg.provas].sort((a, b) => a.data < b.data ? -1 : 1), alvo = alvoDe(cfg), nd = lim(cfg.dias.length, 3, 6), ult = provas[provas.length - 1];
  const w0 = segunda(cfg.inicio), wh = segunda(hoje), N = entre(w0, segunda(ult.data)) / 7 + 1, zero = cfg.vol < 6, aj = 1 + .1 * (cfg.ajuste || 0);
  const vol0 = Math.max(cfg.vol, zero ? 0 : 6), c0 = CL[classe(alvo.km)], maior0 = zero ? 0 : Math.max(cfg.maior || 0, vol0 / nd);
  const picoV = cl => lim(Math.max(CL[cl].pico[nd] * aj, vol0 * 1.15 * aj), 10, CL[cl].teto[nd]);
  const r = ritmos(cfg, picoV(classe(alvo.km))), lv = r ? (r.leve[0] + r.leve[1]) / 2 : 420;
  /* longão de treino não passa de 3h20, por mais devagar que a pessoa corra */
  const gt = cfg.gosto || {}, picoL = cl => Math.min(CL[cl].longo, Math.max(CL[cl].min, Math.floor(12000 / lv)), cl === 'm' ? 32 : 99, gt.teto || 99);
  const fora = s => (cfg.fora || []).find(f => s >= f.de && s <= f.ate && !f.corre), diasFora = (a, b) => { let n = 0; for (let i = 0; i <= entre(a, b); i++) if (fora(mais(a, i))) n++; return n; };
  let longos = [[mais(cfg.inicio, -3), maior0]], vols = [vol0, vol0, vol0, vol0], build = 0, kf = 0, faseAnt = '', andou = 0, teste = !cfg.marca, parado = 0, retV = 0, duro = '';
  const semanas = [], dias = {};
  for (let w = 0; w < N; w++) {
    const seg = mais(w0, w * 7), dom = mais(seg, 6), naSem = provas.filter(p => p.data >= seg && p.data <= dom), prova = naSem.find(p => p.id === alvo.id) || naSem[naSem.length - 1] || null;
    const vale = provas.filter(p => modoDa(p, alvo) === 'valendo'), prox = vale.find(p => p.data > dom) || null, ant = [...provas].reverse().find(p => p.data < seg) || null, sA = entre(seg, segunda(alvo.data)) / 7, frente = provas.filter(p => p.data >= seg);
    const nivV = Math.max(...vols.slice(-4)), jan = longos.filter(([d, k]) => k && entre(d, dom) <= 30), nivL = Math.max(...(jan.length ? jan : longos.filter(x => x[1]).slice(-1).map(([d, k]) => [d, k * .6])).map(x => x[1]), 0);
    /* ausência longa: volta por baixo e sobe de novo */
    const nf = diasFora(seg, dom);
    parado = nf >= 7 ? parado + nf : nf >= 4 ? Math.max(parado, nf) : parado;
    let fase, V, L, cl = classe((prox || prova || alvo).km), s = prox ? entre(seg, segunda(prox.data)) / 7 : 0, fq = 'nada', alivio = false;
    const mp = prova && modoDa(prova, alvo), ma = ant && modoDa(ant, alvo), dA = ant ? entre(segunda(ant.data), seg) / 7 : 99, ca = ant && classe(ant.km);
    if (nf >= 6) { fase = 'fora'; V = nivV * .2; L = 0; }
    else if (prova) {
      cl = classe(prova.km); s = 0; fase = 'prova';
      V = nivV * (mp === 'treino' ? .5 : CL[cl].tv[0]); L = 0; fq = mp === 'treino' ? 'nada' : 'afia';
    } else if (ant && ma === 'valendo' && dA <= CL[ca].volta.length && dA > 0) {
      fase = 'volta'; V = nivV * CL[ca].volta[dA - 1]; L = Math.min(nivL, picoL(ca)) * (ca === 'm' ? [0, .35, .5, .65][dA - 1] : .55);
    } else if (prox && s <= CL[cl].tira) {
      fase = 'polimento'; const f = CL[cl], so = cl === 'm'; V = nivV * (so ? f.tv[s] : .74); L = so ? Math.min(f.tl[s] * picoL('m'), nivL * (s === 2 ? .72 : .5)) : Math.min(nivL * .6, 12); fq = 'polimento';
    } else if (zero && andou < ANDA.length) { fase = 'anda'; V = 0; L = 0; }
    else {
      /* semana de construir: o alvo vem de trás pra frente, o limite vem do que a pessoa já fez */
      const emEsp = prox && s <= CL[cl].esp;
      if (!emEsp) cl = classe(alvo.data >= seg || !prox ? alvo.km : prox.km);
      fase = emEsp ? 'especifico' : alvo.data >= seg && sA <= (classe(alvo.km) === 'm' ? 17 : 11) ? 'construcao' : 'base';
      let tl = 0, tv = 0;
      for (const p of frente) { const k = classe(p.km), sp = entre(seg, segunda(p.data)) / 7, f = CL[k]; if (modoDa(p, alvo) === 'treino') continue; tl = Math.max(tl, daTab(f.tl, sp, f.tlBase) * picoL(k)); tv = Math.max(tv, daTab(f.tv, sp, f.tvBase) * picoV(k)); }
      tv = Math.max(tv, Math.min(vol0 * .92 * aj, picoV(cl))); tl = Math.max(tl, Math.min(maior0 * .85, picoL(cl) * .7));
      const perto = prox && s - CL[classe(prox.km)].tira <= 1, pico = sA === 3 && classe(alvo.km) === 'm';
      alivio = !pico && (build >= 3 && !perto || build >= 2 && sA === 4 && classe(alvo.km) === 'm');
      if (alivio) { fase = 'alivio'; V = nivV * .76; L = nivL * .68; fq = 'nada'; }
      else {
        const volta = semanas.length && semanas[semanas.length - 1].fase === 'volta';
        L = Math.min(tl, Math.max(baixo(nivL * passo), nivL + .5)); V = Math.min(tv, volta ? nivV : Math.max(nivV * passo, nivV + 2.5));
        fq = fase;
      }
    }
    /* dias livres desta semana: fora viagem, prova e véspera de prova */
    const livres = [];
    for (let i = 0; i < 7; i++) { const d = mais(seg, i); if (cfg.dias.includes(i) && d >= cfg.inicio && !fora(d) && !naSem.some(p => p.data === d) && !provas.some(p => p.data === mais(d, 1))) livres.push(d); }
    const cheia = !['prova', 'fora', 'anda'].includes(fase), parte = livres.length / cfg.dias.length;
    /* depois de um tempo parado, volta por baixo e sobe 20% por semana até o nível de antes */
    if (fase === 'fora') retV = nivV * (parado >= 28 ? .5 : parado >= 14 ? .6 : .78);
    const voltando = cheia && retV > 0, primeira = voltando && semanas.length && semanas[semanas.length - 1].fase === 'fora';
    if (voltando) {
      V = Math.min(V, retV); if (primeira) L = Math.min(L, nivL * .7);
      if (primeira || parado >= 14 && retV < nivV * .8) fq = 'nada';
      retV *= 1.2; if (retV >= nivV) { retV = 0; parado = 0; }
    } else if (cheia && !nf) parado = 0;
    /* semana quebrada: a primeira, que começa no meio, ou a que perdeu dias pra uma viagem */
    if (cheia && parte < 1 && (nf || !w)) V *= Math.max(parte, .15);
    if (cheia && (cfg.fora || []).some(f => f.corre && f.de <= dom && f.ate >= seg)) { V *= .85; L *= .85; fq = 'nada'; }
    if (provas.some(p => p.data > dom && entre(dom, p.data) <= 3) && cheia) { V *= .75; L = Math.min(L, nivL * .5); fq = 'nada'; }
    /* o longão nunca é quase a semana inteira */
    if (cheia) L = Math.min(L, V * {3: .7, 4: .62, 5: .55, 6: .5}[nd]);
    const fEf = fase === 'alivio' || fase === 'volta' || fase === 'fora' || fase === 'prova' ? faseAnt : fase + cl;
    if (fEf !== faseAnt) { kf = 0; faseAnt = fEf; }
    const S = {seg, fase, fq, cl, s, vol: V, longo: L, k: kf, prova, mp, nd, livres, naSem, r, cfg, alvo, sA, andou, teste: teste && fase === 'alivio' && !zero && (!prox || s > 2), nivL, passo, ant, ca, dA, duro};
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
    longos.push([ses.length ? ses.reduce((a, x) => x.km > a.km ? x : a).data : dom, lgR]);
    vols.push(fase === 'prova' ? nivV : fase === 'alivio' || fase === 'polimento' || fase === 'volta' ? Math.min(nivV, Math.max(kmR, nivV * .97)) : kmR);
    if (fase === 'fora') { vols.pop(); vols.push(nivV); build = 0; } else if (voltando) { vols.pop(); vols.push(Math.max(kmR, nivV * .96)); }
    if (fase === 'anda' && andou === ANDA.length) { vols = [12, 12, 12, 12]; longos = [[dom, 5]]; }
    semanas.push({seg, dom, fase, cl, s, prova, km, longo: Math.max(0, ...ses.filter(x => x.tipo === 'longo').map(x => x.km)), ses, passada, modo: mp, voltando});
  }
  const antesDoAlvo = semanas.filter(x => x.seg < segunda(alvo.data));
  return {semanas, dias, alvo, provas, r, maiorLongo: Math.max(0, ...antesDoAlvo.map(x => x.longo)), pico: Math.max(0, ...antesDoAlvo.map(x => x.km)), N, passo};
}
/* monta os dias da semana: um longo, um ou dois fortes longe dele, o resto leve */
function compoe(S) {
  const {fase, fq, cl, vol, cfg, r, livres, prova, naSem, nd} = S, colado = d => S.duro && entre(S.duro, d) < 2, sai = [], poe = (data, x) => sai.push({data, ...x});
  for (const p of naSem) poe(p.data, {tipo: 'prova', nome: p.nome, km: p.km, prova: p.id, passos: [P('Prova', {km: p.km}, S.mp === 'treino' ? 'leve' : RITMO[classe(p.km)][0], 'forte')], porque: modoDa(p, S.alvo) === 'treino' ? 'Esta é treino: corre leve e guarda a perna pra prova principal.' : PORQUE.prova});
  if (fase === 'anda') {
    const l = livres.length > 4 ? livres.filter(d => dsem(d) !== (cfg.longo + 1) % 7 && dsem(d) !== (cfg.longo + 6) % 7).slice(0, 4) : livres;
    for (const d of l) poe(d, andaCorre(S.andou, dsem(d) === cfg.longo));
    return sai.sort((a, b) => a.data < b.data ? -1 : 1);
  }
  if (!livres.length || vol < 2) return sai;
  const nF = cfg.gosto?.fortes;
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
  let ld = livres.find(d => dsem(d) === cfg.longo) || livres.filter(d => dsem(d) >= 5)[0] || livres[livres.length - 1];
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
  if (S.teste && outros.length) { q1 = [...outros].filter(d => !colado(d)).sort((a, b) => dist(b) - dist(a))[0]; if (!q1 || dist(q1) < 2) { q1 = ld; L = 0; } const ps = [AQ(1.5), P('Valendo', {km: 5}, 'livre', 'forte'), SO(1)]; poe(q1, {tipo: 'teste', nome: 'Teste de 5 km', km: 7.5, passos: ps, porque: PORQUE.teste}); resto -= 7.5; }
  else if (fq !== 'nada' && nF !== 0 && outros.length && vol >= 11) {
    q1 = outros.filter(d => !colado(d) && dist(d) >= 2).sort((a, b) => dist(b) - dist(a) || (a < b ? -1 : 1))[0] || null;
    if (q1) { const f = forte({...S, fase: fq}, r); if (f.km <= resto - (outros.length - 1) * 2.5 || outros.length === 1) { poe(q1, f); resto -= f.km; } else q1 = null; }
    /* segundo treino forte só pra quem corre cinco dias ou mais, com volume */
    if (q1 && nF !== 1 && (nF === 2 ? outros.length >= 3 && vol >= 24 && fq !== 'polimento' : outros.length >= 4 && vol >= 42 && (fq === 'construcao' || fq === 'especifico'))) {
      q2 = outros.filter(d => d !== q1 && !colado(d) && Math.abs(entre(d, q1)) >= 2 && dist(d) >= 2).sort((a, b) => Math.abs(entre(b, q1)) - Math.abs(entre(a, q1)))[0] || null;
      if (q2) { const f = forte({...S, fase: fq, k: S.k + 1, vol: vol * .72}, r); poe(q2, f); resto -= f.km; }
    }
  }
  const lv = outros.filter(d => d !== q1 && d !== q2);
  /* os últimos km do longão no ritmo da prova, semana sim, semana não, na reta final */
  let fim = null;
  if (L && fq === 'especifico' && r !== undefined && S.k % 2 === 0 && L >= 12) fim = cl === 'm' ? [lim(Math.round(L * .28), 4, 10), 'p42'] : cl === 'h' ? [lim(Math.round(L * .28), 3, 5), 'p21'] : null;
  if (cl === 'm' && S.s === 3) fim = null;
  if (L) poe(ld, longao(L, fim)); else if (livres.includes(ld) && ld !== q1) lv.push(ld);
  if (lv.length) {
    const peso = d => { const a = entre(ld, d); return a === -1 ? .75 : a === 1 || a === -6 ? .85 : 1.1; }, soma = lv.reduce((a, d) => a + peso(d), 0), max = L ? Math.max(5, Math.min(16, L * .75)) : 10;
    const comRetas = !['volta', 'alivio', 'polimento'].includes(fase) && vol >= 14 ? lv.slice().sort((a, b) => dist(b) - dist(a))[0] : null;
    for (const d of lv) poe(d, leve(arred(lim(resto * peso(d) / soma, 3, max)), d === comRetas && !S.teste));
  }
  /* acerta a conta: o arredondamento não pode fazer a semana passar do combinado */
  const tot = () => sai.reduce((a, x) => a + x.km, 0), solto = () => sai.filter(x => x.tipo === 'leve' && x.km > 3).sort((a, b) => b.km - a.km)[0];
  for (let g = 0; g < 30 && tot() > vol + 1 && solto(); g++) { const x = solto(), i = sai.indexOf(x); sai[i] = {data: x.data, ...leve(x.km > 6 ? x.km - 1 : x.km - .5, !!x.sub)}; }
  return sai.sort((a, b) => a.data < b.data ? -1 : 1);
}

/* diz a verdade sobre o prazo */
function veredito(pl, cfg, apertou) {
  const a = pl.alvo, c = CL[classe(a.km)], min = c.min, m = pl.maiorLongo;
  pl.nivel = classe(a.km) === 'c' || classe(a.km) === 'd' ? (m >= min ? 'folga' : m >= min * .7 ? 'apertado' : 'nao') : m >= c.longo * .87 && !apertou ? 'folga' : m >= min && !apertou ? 'certo' : m >= min * .92 ? 'apertado' : 'nao';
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
  for (let i = 0; i < 7; i++) { const d = mais(sem, i); if (d >= hoje && !fez(d) && !furou(d) && cfg.dias.includes(dsem(d)) && !fora(d) && !pl.provas.some(p => p.data === d || p.data === mais(d, 1))) resta.push(d); }
  /* treino que já tinha mudado de dia, e esse dia passou ou foi marcado, não muda de novo */
  const perdidos = []; for (let i = 0; i < 7; i++) { const d = mais(sem, i), x = D[d]; if (d > hoje || !furou(d) || !ehForte(x) || x.tipo === 'prova' || x.foi && (x.foi < hoje || feitos[x.foi])) continue; const {foi, perdeu, ...y} = x; perdidos.push(y); }
  /* o longão vem primeiro, depois o treino forte. o leve que furou não volta */
  for (const x of perdidos.sort((a, b) => (b.tipo === 'longo') - (a.tipo === 'longo'))) {
    const vizinho = d => [mais(d, -1), mais(d, 1)].some(v => v !== x.data && ehForte(D[v]) && !furou(v)), op = resta.filter(d => (!D[d] || D[d].tipo === 'leve') && !vizinho(d));
    const d = x.tipo === 'longo' ? op[op.length - 1] : op[0];
    if (d) { D[d] = {...x, data: d, veio: x.data}; D[x.data] = {...x, foi: d}; resta.splice(resta.indexOf(d), 1); } else D[x.data] = {...x, perdeu: true};
  }
  /* o que a pessoa mudou em cada dia entra por cima do plano */
  for (const d in cfg.ajustes || {}) if (D[d] && d >= hoje && !(d in passado && feitos[d])) D[d] = ajusta(D[d], cfg.ajustes[d], pl.r, classe(pl.alvo.km));
  if (cfg.gosto?.medida === 'min') for (const d in D) { const x = D[d]; if (d < hoje || d in passado || x.tempo || x.tipo !== 'leve' && x.tipo !== 'longo') continue; const lv = pl.r ? (pl.r.leve[0] + pl.r.leve[1]) / 2 : 400; D[d] = {...x, tempo: Math.max(10, Math.round(x.km * lv / 300) * 5), passos: x.passos.map(p => { if (p.nome !== 'Leve' || !p.km) return p; const {km, ...o} = p; return {...o, min: Math.max(5, Math.round(km * lv / 300) * 5)}; })}; }
  for (const w of pl.semanas) { w.ses = []; for (let i = 0; i < 7; i++) { const x = D[mais(w.seg, i)]; if (x) w.ses.push(x); } }
  return pl;
}

/* um dia depois do outro. E guarda tudo da pessoa: o que passou congela como era, e o resto se refaz */
function roda(E, hoje) {
  for (const d in E.frente) if (d < hoje && !(d in E.passado)) E.passado[d] = E.frente[d];
  if (!E.feitos[hoje]) delete E.passado[hoje];
  const pl = agora(E.cfg, E.feitos, hoje, E.passado);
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
  if (ca.dias.join() !== cb.dias.join()) l.push(`Você corre ${cb.dias.length} dias: ${lista(cb.dias.map(i => DIAC[i]))}.`);
  if (ca.longo !== cb.longo) l.push(`O longão passa pra ${DIAS[cb.longo]}.`);
  const ga = ca.gosto || {}, gb = cb.gosto || {}, TP = {tiro: 'tiros', firme: 'ritmo firme', subida: 'subida', variado: 'variado', misto: 'um pouco de cada'};
  if (ga.fortes !== gb.fortes) l.push(gb.fortes === 0 ? 'Sem treino forte. Fica só leve e longão.' : gb.fortes === 1 ? 'Um treino forte por semana.' : gb.fortes === 2 ? 'Dois treinos fortes por semana, quando cabe.' : 'O plano escolhe quantos treinos fortes cabem.');
  if ((ga.tipo || 'misto') !== (gb.tipo || 'misto')) l.push(`O treino forte passa a ser mais de ${TP[gb.tipo || 'misto']}. Perto da prova, o ritmo dela continua entrando.`);
  if (ga.teto !== gb.teto) l.push(gb.teto ? `Longão até ${gb.teto} km.` : 'O longão volta ao tamanho do plano.');
  for (const f of (cb.fora || []).filter(f => !(ca.fora || []).some(g => g.de === f.de && g.ate === f.ate && g.corre === f.corre))) {
    if (f.corre) { l.push(`${faixa(f.de, f.ate)}, fica tudo leve.`); continue; }
    const naProva = cb.provas.find(p => p.data >= f.de && p.data <= f.ate);
    l.push(f.de === f.ate ? `${porExtenso(f.de)} vira folga.` : `${faixa(f.de, f.ate)}, ${naProva ? `só a prova, dia ${dt(naProva.data).getDate()}` : 'nada de corrida'}.`);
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
/* a frase honesta sobre o prazo */
function prazo(pl) {
  const a = pl.alvo, L = num(pl.maiorLongo), n = nomeKm(a.km);
  if (pl.nivel === 'folga') return `Dá tempo com folga. O maior longão chega a ${L} km sem subir mais de 10% por vez.`;
  if (pl.nivel === 'certo') return `Dá tempo. O maior longão chega a ${L} km.`;
  if (pl.doZero) return 'Dá, mas é apertado. Do zero até os 42 km, o corpo costuma pedir mais de um ano. A meia é um passo mais seguro.';
  if (pl.nivel === 'apertado') return `Dá, mas é apertado. ${pl.apertou ? 'Os longões precisam crescer mais rápido do que o recomendado, e isso aumenta o risco de lesão.' : `O maior longão fica em ${L} km.`}`;
  return `Eu não faria esta ${n === 'maratona' || n === 'meia' ? n : 'prova'} neste prazo. O maior longão para em ${L} km${a.km > 30 ? ', pouco pra 42' : a.km > 15 ? ', pouco pra 21' : ''}.`;
}
if (typeof module !== 'undefined') module.exports = {P, X, AQ, SO, TR, PORQUE, T_LIM, T_TIRO, cabe, leve, longao, p2, iso, dt, mais, entre, dsem, segunda, ritmos, vdot, tempoDe, plano, classe, alvoDe, modoDa, CL, NOMES, somaKm, kmT, RITMO, arred, agora, explica, prazo, porExtenso, curto, lista, roda, anota, num, pace, relogioDe, nomeKm, DIAS, DIAC, MES, MESC, FORTES, ehForte, vel, paceEm, lim, baixo, faixa, r5};
