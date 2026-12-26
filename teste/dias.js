/* vive o plano um dia de cada vez, com treino feito, furado, esquecido e plano mudando no meio */
const M = require('../src/motor.js'), {BA} = require('./ver.js'), N = +process.argv[2] || 300;
let sem = +process.argv[3] || 7; const rnd = () => (sem = (sem * 1103515245 + 12345) % 2147483648) / 2147483648, um = l => l[Math.floor(rnd() * l.length)];
const falhas = {}; const falha = (t, x) => { (falhas[t] ??= []).push(x); };
let dias = 0;
for (let n = 0; n < N; n++) {
  const inicio = M.mais('2026-12-21', Math.floor(rnd() * 120)), qs = um([[1, 3, 5], [1, 3, 5, 6], [0, 2, 4, 6], [1, 2, 3, 5, 6], [0, 1, 3, 4, 5, 6], [2, 4, 6]]);
  const E = {cfg: {inicio, ...(process.env.AUTO && {auto: true, nao: um([[], [], [1], [2], [3], [6], [0, 4], [1, 3, 5]])}), dias: qs, longo: um([qs[qs.length - 1], qs[qs.length - 1], qs[0]]), vol: um([0, 10, 20, 30, 45, 60]), maior: um([5, 8, 12, 18]), marca: rnd() < .6 ? {km: 10, seg: 2600 + rnd() * 1500 | 0} : null, provas: [BA], fora: [], trocas: [], extra: {}, ajuste: 0}, feitos: {}, passado: {}, frente: {}};
  if (rnd() < .4) E.cfg.provas = [BA, {id: 'x', nome: 'Meia', data: M.mais(inicio, 40 + rnd() * 80 | 0), km: 21.0975}];
  let hoje = inicio, antes = {}, plSeg = null, mudou = false;
  for (let k = 0; k < 100 && hoje < BA.data; k++, hoje = M.mais(hoje, 1)) {
    dias++;
    let pl = M.roda(E, hoje);
    if (M.dsem(hoje) === 0 || !plSeg) {
      if (plSeg && !mudou) { const w = M.mais(M.segunda(hoje), -7), d7 = [0, 1, 2, 3, 4, 5, 6].map(i => M.mais(w, i)), fez = d7.filter(d => E.feitos[d]?.km && M.ehForte(pl.dias[d]) && !pl.dias[d].foi && !pl.dias[d].perdeu).length; if (fez > plSeg) falha('fez mais forte do que tinha na semana', [n, w, fez, plSeg]); }
      const s = pl.semanas.find(w => hoje >= w.seg && hoje <= w.dom); plSeg = s ? s.ses.filter(M.ehForte).length : 0; mudou = false;
    }
    /* o passado não muda */
    const nu = z => { if (!z) return 'null'; const {foi, perdeu, ...y} = z; return JSON.stringify(y); };
    for (const d in antes) if (nu(pl.dias[d]) !== nu(JSON.parse(antes[d])) && d < M.mais(hoje, -1)) { falha('passado mudou', [n, hoje, d, antes[d], JSON.stringify(pl.dias[d])]); delete antes[d]; }
    /* nada de dois fortes colados daqui pra frente, nem treino em dia que não pode */
    for (let i = 0; i < 10; i++) { const a = M.mais(hoje, i), b = M.mais(a, 1), x = pl.dias[a], y = pl.dias[b], viva = z => z && !z.foi && !z.perdeu && !E.feitos[z.data]?.nao; if (viva(x) && viva(y) && M.ehForte(x) && M.ehForte(y) && x.tipo !== 'prova' && (x.veio || y.veio)) falha('mudança colou dois fortes', [n, hoje, a, x.nome, y.nome]); if (viva(x) && x.tipo !== 'prova' && !(E.cfg.auto ? !E.cfg.nao.includes(M.dsem(a)) : E.cfg.dias.includes(M.dsem(a)))) falha('treino em dia que não pode', [n, a, x.nome]); }
    const x = pl.dias[hoje], s = rnd();
    if (x) {
      if (s < .72) { const era = JSON.stringify(x); M.anota(E, pl, hoje, {km: Math.max(1, Math.round(x.km * (.9 + rnd() * .2)))}, hoje); if (x.tipo === 'teste') E.cfg.marca = {km: 5, seg: 1500, em: hoje}; pl = M.roda(E, hoje); if (JSON.stringify(pl.dias[hoje]) !== era) falha('treino feito trocou de cara', [n, hoje, era.slice(0, 80), JSON.stringify(pl.dias[hoje]).slice(0, 80)]); }
      else if (s < .9) { M.anota(E, pl, hoje, {nao: true}, hoje); pl = M.roda(E, hoje); const y = pl.dias[hoje]; if (M.ehForte(x) && x.tipo !== 'prova' && !y.foi && !y.perdeu) falha('forte furado ficou sem destino', [n, hoje, x.nome, x.veio]); if (y?.foi && !pl.dias[y.foi]?.veio) falha('destino não recebeu', [n, hoje, y.foi]); }
    }
    if (rnd() < .02) { E.cfg = {...E.cfg, fora: [...E.cfg.fora, {de: M.mais(hoje, 2), ate: M.mais(hoje, 2 + rnd() * 9 | 0), motivo: 'viagem'}]}; mudou = true; }
    for (let i = 1; i < 14; i++) { const d = M.mais(hoje, -i); if (pl.dias[d] !== undefined || d >= inicio) antes[d] ??= JSON.stringify(pl.dias[d] || null); }
  }
}
console.log(N, 'corredores,', dias, 'dias vividos'); for (const f in falhas) console.log('FALHA', f, falhas[f].length, falhas[f].slice(0, 3).map(x => JSON.stringify(x)).join('\n     '));
if (!Object.keys(falhas).length) console.log('nenhuma falha');
