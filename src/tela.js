/* tela.js: o que fica guardado no aparelho, e os desenhos da linha */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const gruda = h => h.replace(/>([^<]+)</g, (m, t) => `>${t.replace(/(\d) (km|min|m|s|semanas)\b/g, '$1\u00a0$2')}<`);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const instalado = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CASA = 'linha42';
const E = {cfg: null, feitos: {}, passado: {}, frente: {}, ultima: null, linha: null, notas: []};
let hoje = iso(new Date()), pl = null, dia = hoje, semSel = -1, vista = '';

/* ---------- guardar ---------- */
/* no iPhone, o navegador e o ícone da tela de início não dividem memória. por isso o plano também anda no endereço */
const paraLink = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const doLink = t => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch { return null; } };
/* a nota da corrida é só da pessoa: não vai no link */
const noLink = () => ({c: E.cfg, f: Object.fromEntries(Object.entries(E.feitos).map(([d, {nota, ...x}]) => [d, x])), ...(E.linha && {l: E.linha})});
function salva() {
  grava(CASA, E);
  if (E.cfg) history.replaceState(null, '', '#c=' + paraLink(noLink()));
}
const ehData = s => /^20\d\d-\d\d-\d\d$/.test(s) && iso(dt(s)) === s, nr = (x, a, b, p) => Number.isFinite(+x) && x !== null ? lim(+x, a, b) : p;
/* o que vem do endereço pode ter sido mexido: só entra o que tem a cara certa */
function limpaCfg(c) {
  if (!c || !ehData(c.inicio) || !Array.isArray(c.dias) || !Array.isArray(c.provas)) return null;
  const dias = [...new Set(c.dias.filter(d => Number.isInteger(d) && d >= 0 && d < 7))].sort();
  const provas = c.provas.filter(p => p && ehData(p.data) && p.data >= c.inicio && +p.km >= 1 && +p.km <= 100).slice(0, 12).map((p, i) => ({id: `p${i}-${p.data}`, nome: String(p.nome || 'Prova').slice(0, 60), data: p.data, km: +p.km, ...(p.alvo && {alvo: true}), ...((p.modo === 'treino' || p.modo === 'valendo') && {modo: p.modo})}));
  if (dias.length < 3 || dias.length > 6 || !provas.length || provas.some(p => entre(c.inicio, p.data) > 800)) return null;
  const o = {inicio: c.inicio, dias, longo: dias.includes(c.longo) ? c.longo : dias[dias.length - 1], vol: nr(c.vol, 0, 160, 0), maior: nr(c.maior, 0, 60, 0), marca: null, provas, fora: [], trocas: [], extra: {}, ajuste: Math.round(nr(c.ajuste, -2, 2, 0))};
  if (c.auto === true) { o.auto = true; o.nao = [...new Set((Array.isArray(c.nao) ? c.nao : []).filter(d => Number.isInteger(d) && d >= 0 && d < 7))].sort(); if (o.nao.length > 4) o.nao = []; if (Number.isInteger(c.quer) && c.quer >= 0 && c.quer < 7 && !o.nao.includes(c.quer)) o.quer = c.quer; }
  if (c.marca && +c.marca.km >= 1.5 && +c.marca.seg > 200) o.marca = {km: nr(c.marca.km, 1.5, 100, 5), seg: nr(c.marca.seg, 200, 60000, 1800), ...(ehData(c.marca.em) && {em: c.marca.em})};
  for (const f of Array.isArray(c.fora) ? c.fora.slice(0, 60) : []) if (f && ehData(f.de) && ehData(f.ate) && f.de <= f.ate) o.fora.push({de: f.de, ate: f.ate, motivo: String(f.motivo || 'folga').slice(0, 12), ...(f.corre && {corre: true})});
  for (const t of Array.isArray(c.trocas) ? c.trocas.slice(0, 200) : []) if (Array.isArray(t) && ehData(t[0]) && ehData(t[1])) o.trocas.push([t[0], t[1]]);
  for (const d in c.extra || {}) if (ehData(d)) o.extra[d] = nr(c.extra[d], 1, 30, 5);
  o.ajustes = {}; for (const d in c.ajustes || {}) if (ehData(d)) { const a = limpaAjuste(c.ajustes[d]); if (Object.keys(a).length) o.ajustes[d] = a; }
  const g = c.gosto || {}, h = {}; if ([0, 1, 2].includes(g.fortes)) h.fortes = g.fortes; if (/^(tiro|firme|subida|variado)$/.test(g.tipo || '')) h.tipo = g.tipo; if (+g.teto) h.teto = nr(g.teto, 6, 36, 28); if (g.medida === 'min') h.medida = 'min'; if (Object.keys(h).length) o.gosto = h;
  if (c.alvos && typeof c.alvos === 'object') { o.alvos = {}; for (const k in c.alvos) if (/^[\w-]{3,40}$/.test(k) && +c.alvos[k] > 300 && +c.alvos[k] < 60000) o.alvos[k] = Math.round(+c.alvos[k]); }
  return o;
}
function limpaAjuste(a) {
  const o = {}; if (!a || typeof a !== 'object') return o;
  for (const [k, x, y] of [['min', 5, 400], ['km', .5, 60], ['soma', -30, 30], ['n', 1, 60], ['dist', .1, 6], ['cada', .25, 60], ['seg', 5, 300], ['desc', .25, 15], ['aq', .5, 5], ['corrido', 1, 40], ['dura', 5, 90], ['voltas', 1, 3], ['maisDesc', -10, 10]]) if (Number.isFinite(a[k])) o[k] = lim(a[k], x, y);
  if (a.forca === 1 || a.forca === -1) o.forca = a.forca; if (/^(esteira|pista|trilha)$/.test(a.onde || '')) o.onde = a.onde; if (/^(leve|longo|firme|tiro|subida|variado|progressivo|ritmo)$/.test(a.jeito || '')) o.jeito = a.jeito; if (typeof a.livro === 'string' && Object.hasOwn(LIVRO, a.livro)) o.livro = a.livro;
  const z = q => /^(leve|solto|limiar|tiro|p5|p10|p21|p42|livre)$/.test(q) ? q : 'leve', med = q => +q?.km ? {km: nr(q.km, .05, 60, 1)} : +q?.min ? {min: nr(q.min, .1, 400, 1)} : {seg: nr(q?.seg, 5, 3600, 30)}, L = a.livre;
  if (L && Array.isArray(L.partes) && L.partes.length) o.livre = {nome: String(L.nome || 'Treino montado').slice(0, 40), porque: String(L.porque || '').slice(0, 200), partes: L.partes.slice(0, 18).map(p => ({nome: String(p?.nome || 'Corre').slice(0, 24), q: med(p?.q), z: z(p?.z), ...(+p?.x > 1 && {x: Math.round(nr(p.x, 2, 60, 2)), d: {nome: String(p.d?.nome || 'Trote').slice(0, 24), q: med(p.d?.q)}})}))};
  return o;
}
function limpaFeitos(f) { const o = {}; for (const d in f || {}) if (ehData(d) && f[d]) o[d] = f[d].nao ? {nao: true} : {km: nr(f[d].km, 0, 120, 0), ...(+f[d].seg && {seg: +f[d].seg}), ...(f[d].rel && {rel: true}), ...(+f[d].m >= 0 && {m: nr(f[d].m, 0, 400, 0)}), ...(/^(facil|medida|sofrido)$/.test(f[d].sente) && {sente: f[d].sente}), ...(typeof f[d].nota === 'string' && f[d].nota.trim() && {nota: f[d].nota.trim().slice(0, 140)})}; return o; }
const limpaLinha = l => l && typeof l.q === 'string' && l.q.length < 40 && Math.abs(+l.fim) < 3000 && Math.abs(+l.de) < 3000 && +l.de < +l.fim ? {q: l.q, fim: +l.fim, de: +l.de} : null;
/* plano guardado por uma versão antiga do app ainda não tem a lista de dias que não dá */
const calcula = () => { if (E.cfg.auto) E.cfg.nao ??= []; pl = roda(E, hoje); assenta(); };

/* ---------- como cada treino se lê ---------- */
const SINTO = {leve: 'dá pra conversar', limiar: 'firme, só frases curtas', tiro: 'forte, duas ou três palavras', p5: 'forte', p10: 'forte e controlado', p21: 'firme', p42: 'um pouco mais firme que o leve'};
/* na esteira o que se lê é km/h. na trilha, só o esforço */
let ondeX = '';
const kmh = s => num(3600 / s), mira = z => { const r = pl?.r; return z === 'solto' ? 'bem devagar' : z === 'livre' ? '' : !r || ondeX === 'trilha' ? SINTO[z] : ondeX === 'esteira' ? (z === 'leve' ? `${kmh(r.leve[1])} a ${kmh(r.leve[0])} km/h` : `${kmh(r[z])} km/h`) : z === 'leve' ? `${pace(r.leve[0])} a ${pace(r.leve[1])} por km` : `${pace(r[z])} por km`; };
const comHora = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? p2(m % 60) : ''}`, LUGAR_T = {esteira: 'na esteira', pista: 'na pista', trilha: 'na trilha'};
const quanto = p => p.km ? (p.km < 1 ? `${Math.round(p.km * 1000)} m` : `${num(p.km)} km`) : p.min ? `${num(p.min)} min` : `${p.seg} s`;
const titulo = x => x.tipo === 'leve' ? `${x.tempo ? comHora(x.tempo) : num(x.km) + ' km'} leve` : x.tipo === 'longo' ? `Longão de ${x.tempo ? comHora(x.tempo) : num(x.km) + ' km'}` : x.nome;
/* quanto dura, só quando dá pra saber: com ritmo de verdade ou com treino marcado em minutos */
function duracao(x) {
  const r = pl?.r, s = p => p.x ? p.x * p.de.reduce((a, q) => a + s(q), 0) : p.min ? p.min * 60 : p.seg ? p.seg : p.km * (r ? p.z === 'leve' ? (r.leve[0] + r.leve[1]) / 2 : p.z === 'solto' ? r.leve[1] : r[p.z] || r.limiar : NaN);
  return x.passos.reduce((a, p) => a + s(p), 0);
}
/* o formato do treino, sem precisar desmontar: serve só pra escolher as palavras */
const jeitoDe = x => x.livre || !x.passos ? '' : pecas(x).jeito;
function resumo(x) { ondeX = x.onde || ''; const o = resumoT(x); ondeX = ''; if (x.onde) o.t = [o.t, LUGAR_T[x.onde]].filter(Boolean).join(', '); return o; }
function resumoT(x) {
  const m = duracao(x), a = Math.round(m / 300) * 5, t = !Number.isFinite(m) ? '' : a < 60 ? `uns ${a || Math.round(m / 60)} min` : `perto de ${Math.floor(a / 60)}h${a % 60 ? p2(a % 60) : ''}`;
  if (x.tempo) return {sub: mira('leve'), t: [x.tipo === 'leve' && x.sub, `uns ${num(x.km)} km`].filter(Boolean).join(', ')};
  if (x.tipo === 'leve') return {sub: mira('leve'), t: [x.sub, t].filter(Boolean).join(', ')};
  if (x.tipo === 'longo') { const q = x.passos[1]; return {sub: x.sub ? x.sub.replace(/ no ritmo$/, `${pl.r ? ' a ' : ', '}${mira(q.x ? q.de[0].z : q.z)}`) : mira('leve'), t}; }
  if (x.tipo === 'anda') return {sub: x.sub, t: `${num(x.min)} min ao todo`};
  if (x.tipo === 'prova') { const z = x.passos[0].z, r = pl?.r, s = r && r[z] * x.km; return {sub: r && z !== 'leve' ? `${num(x.km)} km a ${pace(r[z])} por km` : `${num(x.km)} km`, t: r && z !== 'leve' ? `Dá perto de ${relogioDe(Math.round(s / 60) * 60)}` : z === 'leve' ? 'leve, como treino' : ''}; }
  if (x.livre) return {sub: 'montado pelo treinador', t: [`${num(x.km)} km ao todo`, t].filter(Boolean).join(', ')};
  if (x.tipo === 'teste') return {sub: 'no melhor que der', t: `${num(x.km)} km ao todo, com aquecimento`};
  const j = jeitoDe(x), tudo = [`${num(x.km)} km ao todo`, t].filter(Boolean).join(', '), a1 = z => (pl.r && ondeX !== 'trilha' ? 'a ' : '') + mira(z);
  const temR = pl.r && ondeX !== 'trilha', seco = z => a1(z).replace(/ (?:por km|km\/h)$/, '');
  if (j === 'mistura') return {sub: temR ? `o firme ${seco('limiar')}, os tiros ${a1(x.passos.find(p => p.x).de[0].z)}` : 'primeiro firme, depois rápido', t: tudo};
  if (j === 'escada') return {sub: temR ? `os curtos ${seco('tiro')}, o de 3 min ${a1('limiar')}` : 'os curtos fortes, o de 3 min firme', t: tudo};
  if (j === 'alternado') return {sub: `sem parar, o firme ${a1('p21')}`, t: tudo};
  const f = x.passos.find(p => p.x)?.de[0] || x.passos.find(p => p.fase === 'forte'), z = f && f.z !== 'livre' ? mira(f.z) : '';
  return {sub: !pl.r && z.startsWith(x.sub) ? z : [x.sub, z && (pl.r ? 'a ' : '') + z].filter(Boolean).join(', '), t: tudo};
}
/* os passos do treino, um por linha: [o que fazer, como, é a parte forte?] */
const voltas = km => { const v = km / .4, i = Math.floor(v), m = v - i; return Math.abs(m) > .01 && Math.abs(m - .5) > .01 ? '' : v === .5 ? 'meia volta' : `${i} ${i > 1 ? 'voltas' : 'volta'}${m ? ' e meia' : ''}`; };
function passosDe(x) { ondeX = x.onde || ''; const l = passosT(x); ondeX = ''; return l; }
function passosT(x) {
  /* a escada tem muita parte: numa linha só ela se entende melhor */
  if (jeitoDe(x) === 'escada') { const f = x.passos.filter(p => p.fase === 'forte'), n = Math.round(f.length / 5), a = z => (pl.r && ondeX !== 'trilha' ? 'a ' : '') + mira(z), p0 = x.passos[0], pf = x.passos[x.passos.length - 1]; return [[`${p0.nome} ${quanto(p0)}`, mira(p0.z), false], [`${n > 1 ? `${n} × ` : ''}1, 2, 3, 2 e 1 min forte`, `os de 1 e 2 min ${a('tiro')}, o de 3 ${a('limiar')}. Trote de 1 min a 1 min e meio entre eles`, 1], ...(pf.fase === 'solta' ? [[`${pf.nome} ${quanto(pf)}`, mira(pf.z), false]] : [])]; }
  return x.passos.map(p => {
    if (!p.x) return p.nome === 'Leve' ? [`${quanto(p)} leve`, mira('leve')] : p.nome === 'Ritmo' ? [`${quanto(p)} no ritmo`, mira(p.z), 1] : p.nome === 'Valendo' ? [`${quanto(p)} valendo`, 'forte do começo ao fim, sem disparar no primeiro km', 1] : [`${p.nome} ${quanto(p)}`, p.nome === 'Caminha' ? '' : mira(p.z), p.fase === 'forte'];
    const [f, d] = p.de, n = `${p.x} × ${quanto(f)}`;
    if (f.nome === 'Sobe') return [`${n} subindo forte`, x.onde === 'esteira' ? 'com 6% a 8% de inclinação, e volta andando no plano' : 'volta andando, sem pressa', 1];
    if (f.nome === 'Reta') return [`${n} acelerando`, `com ${quanto(d)} leve no meio`, 1];
    if (f.nome === 'Rápido') return [`${n} rápido`, `com ${quanto(d)} de trote no meio`, 1];
    if (f.nome === 'Corre leve') return [`${n} correndo leve`, `com ${quanto(d)} andando no meio`, 1];
    if (d.nome === 'Leve') return [n, `${pl.r && ondeX !== 'trilha' ? 'a ' : ''}${mira(f.z)}, com ${quanto(d)} leve no meio, sem parar`, 1];
    const vt = x.onde === 'pista' && f.km ? voltas(f.km) : ''; if (x.livre && f.z === 'livre') return [`${n} ${f.nome.toLowerCase()}`, `com ${quanto(d)} ${/^(?:and|camin|par|desc)/i.test(d.nome) ? 'andando' : 'de trote'} no meio`, 1];
    return [n, `${vt ? vt + ', ' : ''}${pl.r && ondeX !== 'trilha' ? 'a ' : ''}${mira(f.z)}, com ${quanto(d)} ${/^(?:and|camin|par|desc)/i.test(d.nome) ? 'andando' : 'de trote'} no meio`, 1];
  });
}
/* o desenho do treino: largura é tempo, altura é esforço */
function perfil(x) {
  const N = {leve: .42, solto: .26, p42: .62, p21: .7, limiar: .76, p10: .84, p5: .9, tiro: .95, livre: .86}, l = [];
  const junta = p => { if (p.x) { for (let i = 0; i < p.x; i++) p.de.forEach(junta); return; } const s = p.min ? p.min * 60 : p.seg || p.km * ({limiar: 300, tiro: 280, p5: 285, p10: 300, p21: 310, p42: 325}[p.z] || 390); l.push([s, p.nome === 'Corre leve' ? .5 : p.nome === 'Caminha' ? .16 : N[p.z] || .4, p.fase === 'forte' && p.nome !== 'Corre leve' || p.nome === 'Corre leve']); };
  x.passos.forEach(junta);
  const T = l.reduce((a, p) => a + p[0], 0), W = 350, g = l.length > 24 ? 1.2 : 2.4; let a = 0;
  return `<div class="perfil" aria-hidden="true"><svg viewBox="0 0 ${W} 76" preserveAspectRatio="none">${l.map(([s, h, f]) => { const w = s / T * W, r = `<rect x="${a.toFixed(1)}" y="${(76 - h * 74).toFixed(1)}" width="${Math.max(1, w - g).toFixed(1)}" height="${(h * 74 + 2).toFixed(1)}" class="${f ? 'k' : 'c'}"/>`; a += w; return r; }).join('')}</svg></div>`;
}

/* ---------- a linha: uma barra por semana, uma estação por prova ---------- */
const mis = (a, b, t) => a + (b - a) * t, FOLGA = 13;
const trilhoDe = p => ({n: p.N, w0: p.semanas[0].seg, s: p.semanas.map((w, i) => ({i, km: w.ses.reduce((a, x) => a + (x.tipo === 'prova' ? 0 : x.km), 0), p: w.prova, alvo: w.prova?.id === p.alvo.id}))});
const tetoDe = T => Math.max(16, ...T.s.map(s => s.km));
function desenha(el, A, B, t, {sel = -1, ja = -1, alt = 116, antes, escala = antes} = {}) {
  const W = (el.clientWidth || 350) - FOLGA, base = alt, n = mis(A.n, B.n, t), p = W / n, larg = Math.max(2, p - Math.max(1.4, p * .26)), teto = Math.max(mis(tetoDe(A), tetoDe(B), t), escala ? tetoDe(escala) : 0), f = x => x.toFixed(1), v = [];
  for (const s of A.s) v[s.i] = [s.km, 0]; for (const s of B.s) v[s.i] = [v[s.i]?.[0] || 0, s.km];
  const bar = v.map(([a, b], i) => { const h = mis(a, b, t) / teto * (alt - 4); return h > .5 && i * p < W ? `<rect x="${f(i * p + (p - larg) / 2)}" y="${f(base - h)}" width="${f(larg)}" height="${f(h)}"${i === sel ? ' class="s"' : i < ja ? ' class="p"' : ''}/>` : ''; }).join('');
  const est = new Map(); for (const s of A.s) if (s.p) est.set(s.p.data, [s, 1, 0]); for (const s of B.s) if (s.p) est.set(s.p.data, [s, est.get(s.p.data)?.[1] || 0, 1]);
  const bolas = [...est.values()].map(([s, a, b]) => { const r = mis(a, b, t) * (s.alvo ? 11 : 8.5); return r > .4 ? `<circle class="e a" cx="${f(s.i * p + p / 2)}" cy="${base + 4}" r="${f(r)}"/>` : ''; }).join('');
  /* a silhueta de antes, pra ver o que mudou */
  const sombra = antes ? `<path class="g" d="${antes.s.map((s, i) => { const y = f(base - s.km / teto * (alt - 4)); return `${i ? 'L' : 'M'}${f(i * W / antes.n)} ${y}H${f((i + 1) * W / antes.n)}`; }).join('')}"/>` : '';
  el.querySelector('svg')?.remove();
  el.insertAdjacentHTML('afterbegin', `<svg width="${W + FOLGA}" height="${alt + 20}" aria-hidden="true">${bar}${sombra}<path class="t" d="M-60 ${base + 4}H${f(W - p / 2)}"/>${bolas}</svg>`);
}
const nomeRot = p => { const q = naLista(p); return q ? curtaP(q) : p.nome.replace(/ de \d+ de \S+$/, '').slice(0, 24); };
/* nomes das estações: a última primeiro, e quem não cabe desce uma linha */
function rotulos(el, T, {ja = -1, alt = 116} = {}) {
  $$('.rot,.perna', el).forEach(x => x.remove());
  const W = (el.clientWidth || 350) - FOLGA, p = W / T.n, l = T.s.filter(s => s.p).map(s => ({x: s.i * p + p / 2, h: `<b>${esc(nomeRot(s.p))}</b>${curto(s.p.data)}`, alvo: s.alvo})).sort((a, b) => b.alvo - a.alvo || b.x - a.x);
  if (ja >= 0 && ja < T.n - 1) l.push({x: ja * p + p / 2, h: 'hoje', c: 'h'});
  const filas = []; let fundo = 0;
  for (const r of l) {
    const s = document.createElement('span'); s.className = 'rot ' + (r.c || ''); s.innerHTML = r.h; el.append(s);
    const w = s.offsetWidth; let e = lim(r.x - w / 2, 0, W + FOLGA - w), k = 0;
    for (; k < 4; k++) {
      const bate = (filas[k] ||= []).find(([a, b]) => e < b + 12 && e + w > a - 12); if (!bate) break;
      /* antes de descer uma linha, tenta encostar à esquerda de quem já está lá */
      const x = bate[0] - 12 - w; if (x >= 0 && x + w > r.x - 48 && !filas[k].some(([a, b]) => x < b + 12 && x + w > a - 12)) { e = x; break; }
    }
    if (r.c && k || k > 3) { s.remove(); continue; }
    filas[k].push([e, e + w]); s.style.left = e + 'px'; s.style.top = alt + 20 + k * 40 + 'px'; fundo = Math.max(fundo, k);
    if (k) { const b = document.createElement('i'); b.className = 'perna'; b.style.cssText = `left:${r.x - .8}px;top:${alt + 15}px;height:${k * 40 + 4}px`; el.append(b); }
  }
  el.style.height = alt + 20 + (l.length ? (fundo + 1) * 40 : 0) + 'px';
}
function mostraLinha(el, T, o) { desenha(el, T, T, 1, o); rotulos(el, T, o); }
/* de um plano pro outro, a linha se mexe na frente da pessoa */
function anima(el, A, B, o = {}, ms = 700) {
  cancelAnimationFrame(el.quadro);
  rotulos(el, B, o);
  if (parado) { desenha(el, A, B, 1, o); return Promise.resolve(); }
  return new Promise(ok => { const t0 = performance.now(), passo = t => { if (!el.isConnected) return ok(); const k = lim((t - t0) / ms, 0, 1), e = 1 - (1 - k) ** 3; desenha(el, A, B, e, {...o, escala: o.antes, antes: k === 1 ? o.antes : null}); k < 1 ? el.quadro = requestAnimationFrame(passo) : ok(); }; el.quadro = requestAnimationFrame(passo); });
}
const vazio = T => ({...T, s: T.s.map(s => ({...s, km: 0, p: null}))});
const SETA = '<svg class="seta" viewBox="0 0 9 16" aria-hidden="true"><path d="M1.5 1.5L7.5 8l-6 6.5"/></svg>', VOLTA = '<svg viewBox="0 0 11 20" aria-hidden="true"><path d="M9.5 1.5L1.5 10l8 8.5"/></svg>', IDA = '<svg viewBox="0 0 11 20" aria-hidden="true"><path d="M1.5 1.5l8 8.5-8 8.5"/></svg>', XIS = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16"/></svg>', OK = '<svg viewBox="0 0 13 13" aria-hidden="true"><path d="M2 7l3 3 6-7"/></svg>';
let some = 0;
function avisa(t, bot, fn) {
  const a = $('#aviso'); clearTimeout(some); a.textContent = t;
  if (bot) { const b = document.createElement('button'); b.textContent = bot; b.onclick = () => { a.textContent = ''; fn(); }; a.append(b); }
  some = setTimeout(() => { a.textContent = ''; }, bot ? 9000 : 4200);
}
