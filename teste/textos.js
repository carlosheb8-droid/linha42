/* lista tudo que o app diz sobre cada tipo de treino, com e sem ritmo, pra ler com calma */
const fs = require('fs'), S = n => fs.readFileSync(__dirname + '/../src/' + n + '.js', 'utf8').replace(/^if \(typeof (?:module|require) .*$/gm, '');
const cod = ['motor', 'provas', 'texto', 'mudar', 'relogio', 'tela'].map(S).join('\n') + '\n;return {E, titulo, resumo, passosDe, treinoI, agora, poe: p => { pl = p; }};';
const f = new Function('navigator', 'matchMedia', 'localStorage', 'document', 'location', 'history', cod), A = f({userAgent: ''}, () => ({matches: false}), {getItem: () => null, setItem() {}, removeItem() {}}, {querySelector: () => null, querySelectorAll: () => []}, {}, {});
const {perfis} = require('./ver.js'), vistos = new Map();
for (const [n, c] of Object.entries(perfis)) for (const marca of [null, {km: 10, seg: 3300}]) {
  const p = A.agora({...c, marca, fora: [], trocas: [], extra: {}}, {}, c.inicio); A.poe(p);
  for (const x of Object.values(p.dias)) { const k = x.tipo + (x.sub || '').replace(/\d+/g, '#') + (marca ? 'r' : ''); if (!vistos.has(k)) vistos.set(k, [marca ? 'COM RITMO' : 'sem ritmo', A.titulo(x), Object.values(A.resumo(x)).filter(Boolean).join(' / '), A.passosDe(x).map(q => q.slice(0, 2).filter(Boolean).join(': ')).join(' | '), x.porque, A.treinoI(x, p.r).nome]); }
}
for (const v of [...vistos.values()].sort((a, b) => a[1] < b[1] ? -1 : 1)) console.log(v.join('\n   ') + '\n');
