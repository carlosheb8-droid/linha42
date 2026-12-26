/* oficina.js: cada treino em peças, e o plano do jeito da pessoa */
let T = null;
const passo = (t, v, k, a, b, o = {}) => `<div class="pas"><span>${t}</span><button class="mm" data-a="aj" data-k="${k}" data-x="${a}" aria-label="${t}: menos" ${o.min ? 'disabled' : ''}>−</button><output>${v}</output><button class="mm" data-a="aj" data-k="${k}" data-x="${b}" aria-label="${t}: mais">+</button></div>`;
const grupo = (t, k, l, sim) => `<div class="gr"><p>${t}</p><div class="fichas" role="radiogroup" aria-label="${t}">${l.map(([v, n]) => `<button role="radio" aria-checked="${v === sim}" data-a="aj" data-k="${k}" data-x="${v}">${n}</button>`).join('')}</div></div>`;
const minT = x => Math.round(tempoT(x.passos, pl.r) / 300) * 5 || 5, relog = m => `${Math.floor(m)}:${p2(Math.round(m % 1 * 60))}`;
function folhaTreino(d = dia) { T = {d}; abreFolha('<div class="f-corpo" id="t-c"></div><div class="f-pe"><button class="cheio largo" data-a="fecha">Pronto</button></div>'); pintaTreino(); }
function pintaTreino() {
  const x = pl.dias[T.d], a = E.cfg.ajustes?.[T.d] || {}, m = pecas(x), r = resumo(x), bl = 'n' in m, min = minT(x), av = avisoDoAjuste(x, pl), y = $('#folha .f-corpo').scrollTop;
  let h = `<div class="quadro peca"><button class="fecha" data-a="fecha" aria-label="Fechar">${XIS}</button><small>${T.d === hoje ? 'Hoje' : maiuscula(quando(T.d))}</small><h3 id="f-h">${esc(titulo(x))}</h3><p>${esc(maiuscula(r.sub))}</p>${r.t ? `<p>${esc(maiuscula(r.t))}</p>` : ''}${x.passos.length > 1 ? perfil(x) : ''}</div>${av ? `<p class="ruim">${esc(av)}</p>` : ''}`;
  if (m.jeito !== 'teste' && m.jeito !== 'anda') {
    h += grupo('Como você tá', 'forca', [[-1, 'Cansado'], [0, 'Normal'], [1, 'Voando']], a.forca || 0) + `<div class="passos-t">${passo('Tempo', comHora(min), 'min', min - 5, min + 5, {min: min <= 10})}`;
    if (bl) h += passo(m.jeito === 'subida' ? 'Subidas' : 'Repetições', m.n, 'n', m.n - 1, m.n + 1, {min: m.n <= 1}) + (m.desc ? passo('Descanso', relog(m.desc), 'desc', m.desc - .5, m.desc + .5, {min: m.desc <= .5}) : '');
    if (m.dura) h += passo('Firme', `${m.dura} min`, 'dura', m.dura - (m.dura > 12 ? 5 : 2), m.dura + (m.dura >= 10 ? 5 : 2), {min: m.dura <= 6});
    else if (m.voltas) h += passo('Quantas vezes', m.voltas, 'voltas', m.voltas - 1, m.voltas + 1, {min: m.voltas <= 1});
    else if (m.corrido) h += passo('No ritmo', `${num(m.corrido)} km`, 'corrido', m.corrido - 1, m.corrido + 1, {min: m.corrido <= 1});
    else if (!bl && m.jeito !== 'livre') h += passo('Distância', `${num(x.km)} km`, 'km', x.km - (x.km > 6 ? 1 : .5), x.km + (x.km >= 6 ? 1 : .5), {min: x.km <= 1.5});
    h += '</div>';
    if ('dist' in m) h += grupo('Cada uma', 'dist', [[.2, '200 m'], [.4, '400 m'], [.6, '600 m'], [.8, '800 m'], [1, '1 km'], [1.6, '1,6 km'], [2, '2 km'], [3, '3 km']].filter(([v]) => m.jeito === 'mistura' ? v <= .8 : m.jeito === 'tiro' ? v <= 1.6 : v >= .8), m.dist);
    if (m.jeito === 'variado') h += grupo('Cada uma', 'cada', [...new Set([1, 2, 3, 5, 8, 10, m.cada])].sort((a, b) => a - b).map(v => [v, `${num(v)} min`]), m.cada);
    if (m.jeito === 'subida') h += grupo('Cada uma', 'seg', [[20, '20 s'], [30, '30 s'], [45, '45 s'], [60, '1 min']], m.seg);
    h += blocoTroca(T.d) + '<button class="vazio largo" data-a="monta">Pedir pro treinador montar</button>';
  }
  h += grupo('Onde', 'onde', [['rua', 'Rua'], ['esteira', 'Esteira'], ['pista', 'Pista'], ['trilha', 'Trilha']], x.onde || 'rua');
  if (Object.keys(a).length) h += '<button class="texto" data-a="original">Voltar ao original</button>';
  $('#t-c').innerHTML = gruda(h); $('#folha .f-corpo').scrollTop = y;
}
/* um toque numa peça: o treino muda ali mesmo */
function mexePeca(b) {
  const k = b.dataset.k, v = /^(jeito|onde|livro)$/.test(k) ? b.dataset.x : +b.dataset.x, d = T.d, orig = pl.dias[d].orig || pl.dias[d]; E.cfg.ajustes ??= {};
  let a = somaAjuste(E.cfg.ajustes[d], {[k]: v});
  if (k === 'jeito' && v === pecas(orig).jeito) { a = {...(a.onde && {onde: a.onde})}; }
  if (Object.keys(a).length) E.cfg.ajustes[d] = a; else delete E.cfg.ajustes[d];
  const f = `[data-k="${k}"][data-x="${CSS.escape(b.dataset.x)}"]`; depoisDaPeca(); ($(`#folha ${f}`) || b)?.focus?.({preventScroll: true});
}
function depoisDaPeca() { const y = scrollY; calcula(); salva(); pinta(); scrollTo(0, y); pintaTreino(); marcaEnvio(); }

/* ---------- o plano do jeito da pessoa ---------- */
let J = null;
const VOLU = {'-2': 'Bem menos', '-1': 'Menos', 0: 'Normal', 1: 'Mais', 2: 'Bem mais'};
function folhaJeito() { J = {de: trilhoDe(pl)}; abreFolha('<div class="f-corpo" id="j-c"></div><div class="f-pe"><button class="cheio largo" data-a="fecha">Pronto</button></div>'); pintaJeito(); }
function pintaJeito() {
  const g = E.cfg.gosto || {}, aj = E.cfg.ajuste || 0, pico = Math.round(pl.pico), L = Math.round(pl.maiorLongo), y = $('#folha .f-corpo').scrollTop, novo = trilhoDe(pl), gr = (t, k, l, sim) => grupo(t, k, l, sim).replaceAll('data-a="aj"', 'data-a="jeito"');
  $('#j-c').innerHTML = gruda(`${topoFolha('Do seu jeito')}<div class="quadro"><div class="trilho" id="j-linha"></div></div><p class="mudo">Semana mais cheia com ${pico} km, longão até ${L} km.</p>${gr('Volume', 'volume', Object.entries(VOLU).sort((a, b) => a[0] - b[0]).map(([v, n]) => [+v, n]), aj)}${gr('Treinos fortes por semana', 'fortes', [['', 'O plano decide'], [0, 'Nenhum'], [1, 'Um'], [2, 'Dois']], g.fortes ?? '')}${gr('Treino forte preferido', 'tipo', [['misto', 'Um de cada'], ['tiro', 'Tiro'], ['firme', 'Firme'], ['subida', 'Subida'], ['variado', 'Variado']], g.tipo || 'misto')}${gr('Longão até', 'teto', [['', 'O plano decide'], ...(pl.alvo.km > 30 ? [22, 25, 28, 30] : pl.alvo.km > 15 ? [14, 16, 18] : [8, 10, 12]).map(k => [k, `${k} km`])], g.teto || '')}${gr('Corrida leve em', 'medida', [['km', 'Km'], ['min', 'Minutos']], g.medida || 'km')}`);
  $('#folha .f-corpo').scrollTop = y; const el = $('#j-linha'); anima(el, J.de, novo, {alt: 80, ja: dentro(hoje)}, 500); J.de = novo;
}
function mexeJeito(b) {
  const k = b.dataset.k, x = b.dataset.x, c = E.cfg, u = E.ultima?.jeito && E.ultima.em === hoje ? E.ultima : null; guardaAntes('o jeito do plano', c, E.feitos); if (u) Object.assign(E.ultima, {cfg: u.cfg, feitos: u.feitos, linha: u.linha}); E.ultima.jeito = true;
  if (k === 'volume') c.ajuste = +x; else { c.gosto = {...c.gosto}; if (x === '' || x === 'misto' || x === 'km') delete c.gosto[k]; else c.gosto[k] = /^(fortes|teto)$/.test(k) ? +x : x; }
  E.ultima.pos.cfg = copia(c); const y = scrollY; calcula(); salva(); pinta(); scrollTo(0, y); pintaJeito(); marcaEnvio();
}
