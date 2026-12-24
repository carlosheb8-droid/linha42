/* ajuste.js: o treino de um dia, do jeito que a pessoa pediu. Parte sempre do original, então dá pra voltar */
if (typeof require !== 'undefined' && typeof module !== 'undefined') Object.assign(globalThis, require('./motor.js'));
/* segundos por km de cada esforço, pra quem ainda não tem ritmo medido */
const CONTA = {leve: 400, solto: 450, limiar: 310, tiro: 285, p5: 290, p10: 305, p21: 320, p42: 335, livre: 320};
const paceZ = (z, r) => !r ? CONTA[z] || 400 : z === 'leve' ? (r.leve[0] + r.leve[1]) / 2 : z === 'solto' ? r.leve[1] : r[z] || r.limiar;
const tempoT = (passos, r) => passos.reduce((a, p) => a + (p.x ? p.x * tempoT(p.de, r) : p.min ? p.min * 60 : p.seg || p.km * paceZ(p.z, r)), 0);
const ZONA = {limiar: 'firme', p21: 'no ritmo de meia', p10: 'no ritmo de 10 km', tiro: 'forte', p5: 'no ritmo de 5 km', p42: 'no ritmo de maratona'}, meioA = x => Math.round(x * 2) / 2;
/* desmonta o treino em peças */
function pecas(x) {
  if (x.tipo === 'leve') return {jeito: 'leve', km: x.km, retas: x.passos.length > 1};
  if (x.tipo === 'longo') { const q = x.passos[1]; return {jeito: 'longo', km: x.km, fim: !q ? null : q.x ? [q.x, q.de[0].km, q.de[0].z] : [q.km, q.z]}; }
  if (x.tipo === 'teste' || x.tipo === 'prova' || x.tipo === 'anda') return {jeito: x.tipo};
  if (x.pecas || x.m) return copiaO(x.pecas || x.m);
  if (x.passos[1]?.nome === 'Sobe o ritmo') return {jeito: 'progressivo', km: x.km};
  const aq = x.passos[0].km || 1.5, so = x.passos[x.passos.length - 1].km || 1, b = x.passos.find(p => p.x), dura = x.passos.filter(p => p.fase === 'forte' && p.min).map(p => p.min);
  if (dura.length > 2) return {jeito: 'escada', aq, voltas: dura.length > 6 ? 2 : 1, so};
  if (!b && dura.length) return {jeito: 'continuo', aq, dura: dura[0], z: x.passos[1].z, so};
  if (!b) return {jeito: 'ritmo', aq, corrido: x.passos[1].km, z: x.passos[1].z, so};
  const f = b.de[0], d = b.de[1];
  if (d.km) return {jeito: 'alternado', aq, n: b.x, so};
  if (f.min && x.tipo !== 'variado') return {jeito: 'variado', aq, n: b.x, cada: f.min, desc: d.min, z: f.z, so};
  if (x.tipo === 'subida') return {jeito: 'subida', aq, n: b.x, seg: f.seg, so};
  if (x.tipo === 'variado') return {jeito: 'variado', aq, n: b.x, cada: f.min, desc: d.min, ...(f.z !== 'livre' && {z: f.z}), so};
  return {jeito: x.tipo === 'limiar' ? 'firme' : x.tipo, aq, n: b.x, dist: f.km, z: f.z, desc: d.min, so};
}
const copiaO = o => JSON.parse(JSON.stringify(o));
/* e monta de novo */
function montaT(m, r) {
  const fecha = (tipo, nome, sub, passos, porque) => ({tipo, nome, sub, passos, km: arred(somaKm(passos, r)), porque: porque || PORQUE[tipo], pecas: m});
  if (m.jeito === 'leve') return {...leve(Math.max(1, m.km), m.retas && m.km >= 3, r)};
  if (m.jeito === 'longo') { const f = m.fim; return longao(m.km, f && (f.length === 3 ? m.km >= f[0] * f[1] + f[0] + 3 : m.km >= f[0] + 3) ? f : null); }
  if (m.jeito === 'progressivo') { const a = arred(m.km * .5), b = arred(m.km * .3), c = Math.max(.5, meioA(m.km - a - b)); return {...fecha('limiar', `${num(m.km)} km progressivo`, 'do leve ao firme', [P('Leve', {km: a}, 'leve'), P('Sobe o ritmo', {km: b}, 'p42', 'forte'), P('Firme', {km: c}, 'limiar', 'forte')], 'Começa fácil e termina firme. Ensina a guardar perna.'), km: m.km}; }
  const ab = AQ(m.aq), fc = m.so ? [SO(m.so)] : [], n = m.n;
  if (m.jeito === 'subida') return fecha('subida', `${n} × ${m.seg} s`, 'na subida', [ab, X(n, P('Sobe', {seg: m.seg}, 'livre', 'forte'), P('Volta andando', {min: 1.5}, 'solto', 'descansa')), ...fc]);
  if (m.jeito === 'variado') return m.cada >= 4 ? fecha('limiar', `${n} × ${num(m.cada)} min`, 'firme', [ab, X(n, P('Forte', {min: m.cada}, 'limiar', 'forte'), TR(m.desc)), ...fc], PORQUE.minutos) : m.z && m.z !== 'livre' ? fecha('tiro', `${n} × ${num(m.cada)} min`, 'forte', [ab, X(n, P('Forte', {min: m.cada}, m.z, 'forte'), TR(m.desc)), ...fc], PORQUE.tres) : fecha('variado', `${n} × ${num(m.cada)} min`, 'rápido e solto', [ab, X(n, P('Rápido', {min: m.cada}, 'livre', 'forte'), TR(m.desc)), ...fc]);
  if (m.jeito === 'continuo') return fecha('limiar', `${num(m.dura)} min firme`, 'sem parar', [ab, P('Firme', {min: m.dura}, m.z || 'limiar', 'forte'), ...fc], PORQUE.continuo);
  if (m.jeito === 'alternado') return fecha('ritmo', `${n} × 1 km firme, 1 km leve`, 'sem parar', [ab, X(n, P('Firme', {km: 1}, 'p21', 'forte'), P('Leve', {km: 1}, 'leve', 'descansa')), ...fc], PORQUE.alternado);
  if (m.jeito === 'mistura') return fecha('limiar', `${num(m.dura)} min firme e ${n} × ${kmT(m.dist)}`, 'forte', [ab, P('Firme', {min: m.dura}, 'limiar', 'forte'), TR(3), X(n, P('Forte', {km: m.dist}, m.z, 'forte'), TR(m.desc)), ...fc], PORQUE.mistura);
  if (m.jeito === 'escada') { const l = Array.from({length: m.voltas || 1}, () => [1, 2, 3, 2, 1]).flat(); return fecha('variado', 'Escada 1-2-3-2-1', m.voltas > 1 ? 'duas vezes' : 'em minutos', [ab, ...l.flatMap((t, i) => [P('Forte', {min: t}, t > 2 ? 'limiar' : 'tiro', 'forte'), ...(i < l.length - 1 ? [TR(Math.max(1, t / 1.5 <= 1 ? 1 : 1.5))] : [])]), ...fc], PORQUE.escada); }
  if (m.corrido) return fecha('ritmo', `${num(m.corrido)} km no ritmo`, ZONA[m.z]?.replace(/^no ritmo de/, 'de').replace('de maratona', 'da maratona') || '', [ab, P('Ritmo', {km: m.corrido}, m.z, 'forte'), ...fc]);
  return fecha(m.jeito === 'firme' ? 'limiar' : m.jeito, `${n} × ${kmT(m.dist)}`, ZONA[m.z] || 'forte', [ab, X(n, P('Forte', {km: m.dist}, m.z, 'forte'), TR(m.desc)), ...fc], m.jeito === 'tiro' && m.z === 'p10' && m.dist >= .8 ? PORQUE.dez : m.jeito === 'tiro' && m.dist <= .2 ? PORQUE.duzentos : '');
}
/* treino livre, montado em partes: {nome, partes: [{nome, q: {km|min|seg}, z} | {x, nome, q, z, d: {nome, q}}]} */
function montaLivre(l, r) {
  const u = l.partes.length - 1, facil = z => z === 'leve' || z === 'solto';
  const passos = l.partes.map((p, i) => p.x ? X(p.x, P(p.nome, p.q, p.z, 'forte'), P(p.d.nome, p.d.q, 'solto', 'descansa')) : P(p.nome, p.q, p.z, facil(p.z) ? i === 0 && u ? 'aquece' : i === u && u ? 'solta' : '' : 'forte'));
  return {tipo: passos.some(p => p.x || p.fase === 'forte') ? 'variado' : 'leve', nome: l.nome, sub: '', passos, km: arred(somaKm(passos, r)), porque: l.porque || PORQUE.variado, livre: true};
}
/* quanto do treino é forte, em km */
const forteKm = (l, r) => l.partes.reduce((t, p) => t + (p.x || !/leve|solto/.test(p.z) ? (p.x || 1) * somaKm([P(p.nome, p.q, p.z)], r) : 0), 0);
/* cabe no tempo, no tamanho ou na dose de esforço: tira repetição primeiro, depois encurta o aquecimento e a volta */
function encolhe(l, cabeN) {
  const o = copiaO(l); let g = 0;
  while (!cabeN(o) && g++ < 60) {
    const b = o.partes.filter(p => p.x > 2).sort((a, c) => c.x - a.x)[0]; if (b) { b.x--; continue; }
    const m = o.partes.filter(p => !p.x).sort((a, c) => (c.q.km || c.q.min / 6 || 0) - (a.q.km || a.q.min / 6 || 0))[0]; if (!m) break;
    if (m.q.km > 1) m.q.km = Math.max(.5, meioA(m.q.km * .8)); else if (m.q.min > 5) m.q.min = Math.max(5, Math.round(m.q.min * .8)); else if (o.partes.length > 1) o.partes.splice(o.partes.indexOf(m), 1); else break;
  }
  return o;
}
/* o que dá pra pedir da biblioteca, com a dose da semana daquele dia. menos e mais mexem na dose, não na conta.
   no começo do plano, a semana quebrada não conta: vale o que a pessoa já corria */
const doDia = (d, pl) => { const w = pl.semanas.find(w => d >= w.seg && d <= w.dom), l = pl.semanas.filter(x => x.seg <= d && !['prova', 'fora', 'anda'].includes(x.fase)).slice(-4), vol = Math.max(12, ...l.map(x => x.km), w?.fase === 'fora' ? 0 : w?.km || 0, pl.semanas.indexOf(w) < 3 ? (pl.vol0 || 0) * .92 : 0); return {vol: ['volta', 'polimento', 'prova'].includes(w?.fase) ? vol * .7 : vol, r: pl.r}; };
/* outro tipo de treino, com mais ou menos o mesmo tamanho do que estava no dia */
function outroJeito(j, km, cl) {
  const aq = km >= 9 ? 2 : 1.5, S = lim(km * .45, 2, 10), T = lim(km * .36, 1.6, 6);
  if (j === 'leve') return {jeito: 'leve', km: arred(km)};
  if (j === 'progressivo') return {jeito: 'progressivo', km: Math.max(4, arred(km))};
  if (j === 'subida') return {jeito: 'subida', aq, n: lim(Math.round(km), 6, 12), seg: 30, so: 1};
  if (j === 'variado') return {jeito: 'variado', aq, n: lim(Math.round(km * 1.3), 6, 15), cada: 1, desc: 1, so: 1};
  if (j === 'ritmo') return {jeito: 'ritmo', aq, corrido: lim(Math.round(km * .5), 2, 12), z: RITMO[cl][0], so: 1};
  if (j === 'firme') { const [n, d] = cabe(T_LIM, S); return {jeito: 'firme', aq, n, dist: d, z: 'limiar', desc: 2, so: 1}; }
  const [n, d] = cabe(T_TIRO, T); return {jeito: 'tiro', aq, n, dist: d, z: 'tiro', desc: d <= .4 ? 1.5 : 2, so: 1};
}
/* x: o treino do plano. a: o que a pessoa pediu. devolve o treino novo, com o original guardado dentro */
function ajusta(x, a, r, cl = 'm', cx = null) {
  if (!x || !a || x.tipo === 'prova' || x.foi || x.perdeu) return x;
  const orig = x.orig || x; let m = pecas(orig);
  if (a.livre) {
    let l = a.livre; if (a.forca < 0) l = {...l, partes: l.partes.map(p => p.x ? {...p, x: Math.max(2, Math.floor(p.x * .7))} : p)}; if (a.forca > 0) l = {...l, partes: l.partes.map(p => p.x ? {...p, x: p.x + Math.max(1, Math.round(p.x * .2))} : p)};
    if (a.min) l = encolhe(l, o => tempoT(montaLivre(o, r).passos, r) / 60 <= a.min + 2);
    return {data: x.data, ...montaLivre(l, r), ...(x.extra && {extra: true}), ...(x.veio && {veio: x.veio}), ...(a.onde && a.onde !== 'rua' && {onde: a.onde}), orig, aj: a, pecas: {jeito: 'livre'}};
  }
  if (m.jeito === 'teste' || m.jeito === 'anda') { if (!a.jeito && !a.min) return {...orig, ...(a.onde && {onde: a.onde}), orig, aj: a}; m = {jeito: 'leve', km: Math.max(3, Math.min(orig.km, 6))}; if (orig.tipo === 'anda' && !a.jeito) return orig; }
  if (a.livro && LIVRO[a.livro]) {
    const t = LIVRO[a.livro], c = cx || {vol: 35, r}, k = a.forca < 0 ? .7 : a.forca > 0 ? 1.15 : 1;
    /* longão com ritmo da prova: a mesma distância, com 1/3 dela no ritmo. sem longão no dia, fica como estava */
    if (t.longo) { if (m.jeito === 'longo') { const z = RITMO[cl === 'm' ? 'm' : 'h'][0], S = Math.min(Math.round(m.km * .33 * k), cl === 'm' ? 14 : 8, Math.floor((cl === 'm' ? 75 : 45) * 60 / sZ(z, r))), d = z === 'p42' ? (S >= 12 ? 4 : 3) : 2, n = Math.max(2, Math.floor(S / d)); if (S >= 2) m.fim = a.livro === 'longoblocos' && n * d + n + 3 <= m.km ? [n, d, z] : [S, z]; } }
    else m = doLivro(a.livro, {...c, a: k});
  }
  else if (a.jeito && a.jeito !== m.jeito) m = outroJeito(a.jeito, Math.min(orig.km, orig.tipo === 'longo' ? 12 : 99), cl);
  const bloco = () => 'n' in m, total = () => montaT(m, r).km, tempo = () => tempoT(montaT(m, r).passos, r) / 60;
  /* tamanho do tiro: um só é livre, os outros se ajeitam pra não virar loucura */
  if (a.dist && 'dist' in m) { const S = m.n * m.dist; m.dist = a.dist; m.z = m.jeito === 'tiro' && a.dist >= 1.6 ? 'limiar' : m.z; m.n = a.n || lim(Math.round(S / a.dist), 3, 16); m.desc = a.dist <= .25 ? 1 : a.dist <= .4 ? 1.5 : 2; }
  if (a.cada) { m.cada = a.cada; m.desc = a.cada >= 4 ? 2 : m.desc; } if (a.seg && 'seg' in m) m.seg = a.seg;
  if (a.n && bloco()) m.n = a.n; if (a.dura && m.dura) m.dura = a.dura; if (a.corrido && m.corrido) m.corrido = a.corrido; if (a.voltas && m.voltas) m.voltas = a.voltas;
  if (a.desc && 'desc' in m) m.desc = a.desc; if (a.maisDesc && 'desc' in m) m.desc = lim(m.desc + a.maisDesc * .5, .5, 5);
  if (a.aq && 'aq' in m) m.aq = a.aq;
  /* no treino da biblioteca, cansado e voando já entraram na dose. se a pessoa mexeu numa peça, a conta volta a ser em cima dela */
  const naDose = a.livro && !LIVRO[a.livro]?.longo && !(a.n || a.dura || a.corrido || a.voltas);
  if (naDose) ; else if (a.forca < 0) { if (bloco()) { m.n = Math.max(2, Math.floor(m.n * .7)); if (m.z === 'tiro') m.z = 'p10'; else if (m.z === 'limiar') m.z = 'p21'; } else if (m.corrido) m.corrido = Math.max(2, Math.round(m.corrido * .7)); else if (m.dura) m.dura = Math.max(8, Math.round(m.dura * .7)); else if (m.voltas) m.voltas = 1; else { m.km = Math.max(2, arred(m.km * .7)); m.retas = false; m.fim = null; } }
  if (naDose) ; else if (a.forca > 0) { if (bloco()) m.n += Math.max(1, Math.round(m.n * .2)); else if (m.corrido) m.corrido += Math.max(1, Math.round(m.corrido * .2)); else if (m.dura) m.dura += Math.max(3, Math.round(m.dura * .2)); else if (m.voltas) m.voltas = 2; else if (m.jeito === 'longo') m.fim = m.fim || [lim(Math.round(m.km * .2), 1, 5), 'p42']; else { m.km = arred(m.km * 1.15); m.retas = m.jeito === 'leve'; } }
  const alvo = a.km || (a.soma ? Math.max(1, orig.km + a.soma) : 0);
  if (!('km' in m) && alvo > orig.km * 1.6) m = {jeito: 'leve', km: alvo};
  if (alvo) { if ('km' in m) m.km = alvo; else for (let g = 0; g < 60 && Math.abs(total() - alvo) >= .75; g++) { const falta = alvo - total(); if (falta > 0) { if (m.aq < 3) m.aq += .5; else if (m.so < 2.5) m.so += .5; else if (m.corrido) m.corrido += 1; else if (m.dura) m.dura += 3; else if (m.n) m.n++; else break; } else if (m.so > .5) m.so -= .5; else if (m.aq > 1) m.aq -= .5; else if (m.corrido > 2) m.corrido -= 1; else if (m.dura > 8) m.dura -= 2; else if (m.n > 2) m.n--; else break; } }
  /* cabe no tempo: corta primeiro o que menos importa, e a parte forte por último */
  if (a.min) {
    if ('km' in m) { const p = 60 / paceZ('leve', r); m.km = Math.max(1, Math.floor(a.min * p * 2 + .15) / 2); if (m.km > 6 && m.jeito !== 'progressivo') m.km = Math.floor(m.km + .2); m.retas = m.retas && a.min >= 25; if (m.fim && m.fim[0] > m.km * .35) m.fim = null; }
    else {
      for (let g = 0; g < 80 && tempo() > a.min + 1; g++) { if (m.so > .5) m.so -= .5; else if (m.aq > 1) m.aq -= .5; else if (m.corrido > 1) m.corrido -= 1; else if (m.dura > 8) m.dura -= 1; else if (m.voltas > 1) m.voltas = 1; else if (m.n > (m.dist >= .8 || m.cada >= 4 ? 2 : 3)) m.n--; else if (m.dist > .4) { m.dist = m.dist > 1 ? 1 : .4; m.n = 4; } else if (m.n > 2) m.n--; else break; }
      if (tempo() > a.min + 4) m = {jeito: 'leve', km: Math.max(1, Math.floor(a.min * 60 / paceZ('leve', r) * 2) / 2)};
      else for (let g = 0; g < 40 && tempo() < a.min - 6; g++) { if (m.aq < 3) m.aq += .5; else if (m.so < 2.5) m.so += .5; else if (m.corrido) m.corrido += 1; else if (m.dura) m.dura += 2; else if (m.n) m.n++; else break; }
    }
  }
  const y = montaT(m, r);
  return {data: x.data, ...y, ...(x.extra && {extra: true}), ...(x.veio && {veio: x.veio}), ...(a.onde && a.onde !== 'rua' && {onde: a.onde}), orig, aj: a, pecas: m};
}
/* junta um pedido novo com o que já tinha sido mudado no dia. trocar o tipo ou o tempo derruba o que não faz mais sentido */
function somaAjuste(v = {}, a) {
  const o = {...v};
  /* treino montado do zero vale sozinho. e pedir outro tipo, distância ou número de tiros derruba ele */
  if (a.livre) return {...(v.onde && {onde: v.onde}), ...a};
  if (a.livro) return {...(v.onde && {onde: v.onde}), ...a};
  if (o.livro && a.jeito) delete o.livro;
  if (o.livre && (a.jeito || a.km || a.soma || a.n || a.dist || a.cada || a.seg || a.desc)) { delete o.livre; delete o.min; delete o.forca; }
  if (a.jeito) for (const k of ['n', 'dist', 'cada', 'seg', 'desc', 'aq', 'dura', 'corrido', 'voltas', 'maisDesc', ...(a.forca ? [] : ['forca'])]) delete o[k];
  if (a.min) { delete o.km; delete o.soma; } if (a.km || a.soma) { delete o.min; delete o[a.km ? 'soma' : 'km']; }
  if (a.forca) delete o.min;
  /* mexeu nas peças: o tempo e a distância pedidos antes deixam de mandar */
  if ((a.n || a.dist || a.cada || a.seg || a.desc || a.aq || a.dura || a.corrido || a.voltas) && !a.min && !a.km) { delete o.min; delete o.km; delete o.soma; if (a.n || a.dist) delete o.forca; }
  Object.assign(o, a); if (a.maisDesc && v.maisDesc) o.maisDesc = v.maisDesc + a.maisDesc; if (a.soma && v.soma) o.soma = v.soma + a.soma;
  if (o.onde === 'rua') delete o.onde; if (o.forca === 0) delete o.forca;
  return o;
}
/* o que vale um aviso, sem impedir ninguém */
function avisoDoAjuste(y, pl) {
  if (!y?.orig || !y.pecas) return '';
  const i = pl.semanas.findIndex(w => y.data >= w.seg && y.data <= w.dom), w = pl.semanas[i], antes = pl.semanas.slice(Math.max(0, i - 4), i).flatMap(s => s.ses.map(x => x.km)), maior = Math.max(8, ...antes, y.orig.km), S = y.pecas.n && y.pecas.dist && y.pecas.jeito !== 'mistura' ? y.pecas.n * y.pecas.dist : 0;
  if (y.km > maior * 1.25 && y.km > y.orig.km + 2) return `São ${num(y.km)} km, e o seu maior até aqui é ${num(maior)}. Eu iria até ${num(Math.floor(maior * 1.1 + .5))}.`;
  if (S > Math.max(6, (w?.km || 30) * .22)) return `São ${num(S)} km de parte forte. Pro seu volume é muito: eu faria ${Math.max(2, Math.floor(Math.max(4, (w?.km || 30) * .16) / y.pecas.dist))}.`;
  return '';
}
if (typeof module !== 'undefined') Object.assign(globalThis, module.exports = {ajusta, somaAjuste, pecas, montaT, montaLivre, forteKm, encolhe, tempoT, avisoDoAjuste, paceZ, doDia});
