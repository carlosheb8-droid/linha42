/* o trem nunca volta e sempre chega. vidas inventadas, dia por dia. node trem.js N semente */
const fs = require('fs'), path = require('path'), S = n => fs.readFileSync(path.join(__dirname, '../src', n + '.js'), 'utf8').replace(/^if \(typeof (?:module|require) .*$/gm, '');
const codigo = ['motor', 'ajuste', 'provas', 'texto', 'mudar', 'paradas', 'viagem'].map(S).join('\n').replace(/const \$ = .*$/gm, '');
const cria = new Function('innerWidth', 'innerHeight', codigo + `
let hoje = '2026-12-24', pl = null; const E = {cfg: null, feitos: {}, passado: {}, frente: {}, linha: null}, nomeRot = p => p.nome, ate = p => p.nome, parado = true;
const calcula = () => { pl = roda(E, hoje); assenta(); };
return {E, calcula, viagem, anota: (d, f) => anota(E, pl, d, f, hoje), dia: d => { hoje = d; }, pl: () => pl, PROVAS, mais, leFrase, aplica, ajusta, somaAjuste, entre, modos: {rotuloCena, provasNaLinha, trecho}};`);
let sem = +process.argv[3] || 7; const rnd = () => (sem = (sem * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, um = l => l[Math.floor(rnd() * l.length)];
const N = +process.argv[2] || 40; let ruins = 0, dias = 0, pior = 1, melhor = 1; const reclama = (...a) => { if (ruins++ < 12) console.log('X', ...a); };
const FRASES = ['viajo de 10 a 20 de março', 'tá muito puxado', 'ta facil demais', 'quero correr 5 dias', 'só 3 dias por semana', 'longão sempre no sábado', 'quero uma meia em julho', 'só tenho 30 min', 'tô morto hoje', '10x400', 'mais 3 km hoje', 'fiz 10 km em 50 min', 'to gripado', 'hoje quero subida', 'quero mais velocidade', 'sem treino forte', 'longão de no máximo 24', 'prefiro treinar por tempo', 'não consigo mais na quinta', 'semana que vem não corro', 'voltei', 'corri 9 km hoje', 'hoje não dá'];
for (let v = 0; v < N; v++) {
  const A = cria(390, 700), {E} = A, prova = um(A.PROVAS.filter(p => p.data > '2027-03-01')), km = um(prova.kms), nd = um([[1, 3, 5], [1, 3, 5, 6], [0, 1, 3, 5, 6]]);
  E.cfg = {inicio: '2026-12-24', dias: nd, longo: nd[nd.length - 1], vol: um([0, 12, 25, 45, 70]), maior: um([0, 6, 12, 20]), marca: rnd() < .6 ? {km: 10, seg: um([2700, 3200, 3900])} : null, provas: rnd() < .15 ? [{id: 'x', nome: um(['Corrida do clube', 'Meia de Curitiba', '10 km da firma']), data: '2027-06-13', km, alvo: true}] : [{id: 'a', nome: prova.nome, data: prova.data, km, alvo: true}], fora: [], trocas: [], extra: {}, ajustes: {}};
  A.calcula(); let antes = A.viagem(), alvo = E.linha.q; const ch = rnd() * .35;
  for (let d = '2026-12-24'; d <= A.mais(A.pl().alvo.data, 2); d = A.mais(d, 1)) {
    dias++; A.dia(d); A.calcula(); let x = A.viagem();
    if (E.linha.q === alvo && x.pos < antes.pos - .06) reclama(v, d, 'voltou', antes.pos, x.pos, E.linha); alvo = E.linha.q; antes = x;
    if (rnd() < .04) { const f = um(FRASES), cx = {hoje: d, cfg: E.cfg, pl: A.pl(), dia: d}, o = A.leFrase(f, cx), r = A.aplica(o, {hoje: d, cfg: E.cfg, feitos: E.feitos, pl: A.pl()}); if (r.mexeu) { E.cfg = r.cfg; E.feitos = r.feitos; if (E.feitos[d] && !(d in E.passado)) E.passado[d] = A.pl().dias[d] || null; A.calcula(); x = A.viagem(); if (E.linha.q === alvo && x.pos < antes.pos - .06) reclama(v, d, 'voltou depois de', f, antes.pos.toFixed(1), x.pos.toFixed(1), JSON.stringify(E.linha)); alvo = E.linha.q; antes = x; } }
    const s = A.pl().dias[d]; if (s && !s.foi && !s.perdeu && !E.feitos[d]) { const z = rnd(); if (z > ch || d === A.pl().alvo.data) A.anota(d, {km: Math.round(s.km * (.85 + rnd() * .3) * 10) / 10}); else if (z > ch * .4) A.anota(d, {nao: true}); A.calcula(); x = A.viagem(); if (x.pos < antes.pos - .06 && E.linha.q === alvo) reclama(v, d, 'voltou ao marcar', antes.pos, x.pos); if (E.feitos[d]?.km && d <= A.pl().alvo.data && E.linha.q === alvo && x.pos <= antes.pos) reclama(v, d, 'correu e não andou'); antes = x; }
    pior = Math.max(pior, x.k); melhor = Math.min(melhor, x.k); for (const q of [x.pos, x.k, x.falta, x.fim, x.de]) if (!Number.isFinite(q)) { reclama(v, d, 'conta quebrada', JSON.stringify({pos: x.pos, k: x.k, falta: x.falta})); break; }
    if (d < A.pl().alvo.data && x.pos > x.fim - .01) reclama(v, d, 'chegou antes da prova'); A.modos.rotuloCena(x); A.modos.provasNaLinha(x); if (/NaN/.test(A.modos.trecho(x.de, x.pos + .1) + A.modos.trecho(x.pos, x.fim))) reclama(v, d, 'mapa quebrado');
    if (d === A.pl().alvo.data && Math.abs(x.pos - x.fim) > .01) reclama(v, d, 'não chegou', x.pos, x.fim);
  }
}
console.log(`${N} viagens, ${dias} dias: ${ruins} problemas. 1 km de treino vale de ${melhor.toFixed(2)} a ${pior.toFixed(2)} km de linha`);
