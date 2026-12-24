/* diario.js: o que a pessoa já correu, e como ela achou que foi */
const corridasD = () => Object.keys(E.feitos).filter(d => E.feitos[d].km > 0 && d <= hoje).sort();
/* cada semana, da primeira corrida até agora: o que o plano pedia e o que saiu */
function semanasD() {
  const l = corridasD(); if (!l.length) return []; const s = [], de = segunda(l[0] < E.cfg.inicio ? l[0] : E.cfg.inicio);
  for (let a = de; a <= hoje; a = mais(a, 7)) { const b = mais(a, 6), w = pl.semanas.find(q => q.seg === a), c = l.filter(d => d >= a && d <= b); s.push({a, b, n: c.length, fez: c.reduce((t, d) => t + E.feitos[d].km, 0), pedia: w ? w.ses.reduce((t, x) => t + (x.foi ? 0 : x.km), 0) : 0}); }
  return s;
}
/* semanas seguidas com três corridas ou mais. a de agora só entra quando chega em três, e enquanto não chega não quebra a conta */
function seguidasD(s) { let i = s.length - 1, n = 0; if (s[i]?.n >= 3) n++; for (i--; i >= 0 && s[i].n >= 3; i--) n++; return n; }
const legendaD = w => `${w.b >= hoje ? 'Nesta semana' : faixa(w.a, w.b)}: ${num(w.fez)} km${w.pedia ? `, e o plano pedia ${num(Math.round(w.pedia * 10) / 10)}` : ''}.`;
const MAX_D = 12;
let semD = -1, todasD = false;
/* previsto em azul, corrido em preto por cima. a linha de baixo é a mesma do plano */
function barrasD(s) {
  const l = s.slice(-MAX_D), W = Math.max(200, largura() - (innerWidth <= 340 ? 32 : 44)), alt = 108, p = Math.min(W / Math.max(l.length, 4), 74), teto = Math.max(10, ...l.map(w => Math.max(w.fez, w.pedia))), h = k => k / teto * (alt - 22), larg = Math.min(p * .72, 40), sel = semD >= 0 && semD < l.length ? semD : l.length - 1;
  const rot = l.length < 8 ? () => true : i => i === sel;
  return `<div class="barras-d" id="barras-d"><svg viewBox="0 0 ${W} ${alt + 26}" width="${W}" height="${alt + 26}" role="img" aria-label="Km por semana">${l.map((w, i) => { const x = i * p + p / 2, a = h(w.pedia), b = h(w.fez), y = alt - b - 6; return `<g class="${i === sel ? 'sel' : ''}"><rect class="pe-d" x="${(x - larg / 2).toFixed(1)}" y="${(alt - a).toFixed(1)}" width="${larg.toFixed(1)}" height="${a.toFixed(1)}"/><rect class="fe-d" x="${(x - larg * .27).toFixed(1)}" y="${(alt - b).toFixed(1)}" width="${(larg * .54).toFixed(1)}" height="${b.toFixed(1)}"/>${rot(i) && w.fez ? `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${num(Math.round(w.fez))}</text>` : ''}<text class="d" x="${lim(x, 0, W - 21).toFixed(1)}" y="${alt + 22}">${p > 46 || i === sel || !i && sel > 2 ? w.b >= hoje ? 'agora' : curto(w.a) : ''}</text></g>`; }).join('')}<path d="M-60 ${alt + 3}H${(l.length * p).toFixed(1)}"/></svg></div>`;
}
const SENTE = {facil: 'Fácil', medida: 'Na medida', sofrido: 'Sofrido'};
function linhaCorrida(d) {
  const f = E.feitos[d], x = pl.dias[d], t = x && !x.foi && !x.perdeu ? titulo(x) : 'Corrida extra', q = f.sente && SENTE[f.sente].toLowerCase(), s = f.seg ? [`${relogioDe(f.seg)}, ${pace(Math.round(f.seg / f.km))} por km`, q].filter(Boolean).join(', ') : q ? `Foi ${q}` : '';
  return `<li><button data-dia="${d}"><b class="q">${curto(d)}</b><span>${esc(t)}${s ? `<small>${s}</small>` : ''}${f.nota ? `<small class="nota-d">${esc(f.nota)}</small>` : ''}</span><b class="fim">${num(f.km)} km</b></button></li>`;
}
/* dentro do Mapa, entre o mapa e o que vem a seguir */
function diarioTxt() {
  const l = corridasD(); if (!l.length) return hoje < E.cfg.inicio || !viagem().chegou ? '<p class="mudo vazio-d">As suas corridas entram aqui quando você marcar a primeira.</p>' : '';
  const s = semanasD(), tot = l.reduce((t, d) => t + E.feitos[d].km, 0), m = l.reduce((a, d) => E.feitos[d].km > E.feitos[a].km ? d : a), sg = seguidasD(s), u = s[s.length - 1], i = semD >= 0 && semD < Math.min(s.length, MAX_D) ? semD : Math.min(s.length, MAX_D) - 1, v = [...l].reverse(), mostra = todasD ? v : v.slice(0, 4);
  const faltam = 3 - u.n, serie = hoje > ultimaProva().data ? '' : sg > 1 ? `São ${sg} semanas seguidas com 3 corridas ou mais.` : u.n >= 3 ? 'Esta semana já tem 3 corridas. Com mais uma semana assim, vira sequência.' : faltam <= 7 - dsem(hoje) - (E.feitos[hoje] ? 1 : 0) ? `Com mais ${faltam} ${faltam > 1 ? 'corridas' : 'corrida'}, a semana fecha em 3 e começa a contar na sequência.` : '';
  return `<h2 class="um">O que você já correu</h2><dl class="pares tres-p"><div><dt>Ao todo</dt><dd>${tot < 100 ? num(tot) : kmV(tot)} km</dd></div><div><dt>${l.length > 1 ? 'Corridas' : 'Corrida'}</dt><dd>${l.length}</dd></div><div><dt>A maior</dt><dd>${num(E.feitos[m].km)} km</dd></div></dl>
  ${barrasD(s)}<p class="mudo leg-d" id="leg-d" role="status">${legendaD(s.slice(-MAX_D)[i])}</p>${serie ? `<p class="serie-d">${serie}</p>` : ''}
  <ul class="linhas corridas">${mostra.map(linhaCorrida).join('')}</ul>${mostra.length < v.length ? `<button class="texto" data-a="todasd">Ver as ${v.length} corridas</button>` : ''}`;
}
/* o dedo nas barras escolhe a semana */
function dedoD(e) {
  const b = $('#barras-d'), s = semanasD().slice(-MAX_D); if (!b || !s.length) return; const r = b.getBoundingClientRect(), i = lim(Math.floor((e.clientX - r.left) / Math.min(r.width / Math.max(s.length, 4), 74)), 0, s.length - 1);
  if (i === semD) return; semD = i; b.outerHTML = barrasD(semanasD()); $('#leg-d').textContent = legendaD(s[i]).replace(/(\d) km/g, '$1\u00a0km');
}
let dedoNaBarra = false;
document.addEventListener('pointerdown', e => { if (e.target.closest?.('#barras-d')) { dedoNaBarra = true; dedoD(e); } });
document.addEventListener('pointermove', e => { if (dedoNaBarra) dedoD(e); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { dedoNaBarra = false; });

/* ---------- como foi ---------- */
const proximoIgual = d => { const k = familiaT(pl.dias[d]?.tipo); return Object.values(pl.dias).filter(x => x.data > hoje && x.data > d && familiaT(x.tipo) === k && vivoEm(x.data) && !E.feitos[x.data]).sort((a, b) => a.data < b.data ? -1 : 1)[0]; };
/* o que a resposta muda no próximo treino igual */
function respostaD(d) {
  const f = E.feitos[d], x = pl.dias[d], r = pl.r; if (!f?.sente || !x || x.foi || x.perdeu) return ''; const k = familiaT(x.tipo), p = proximoIgual(d), q = p ? `No próximo, ${quando(p.data) === 'amanhã' ? 'amanhã' : porExtenso(p.data)},` : 'No próximo,', s = f.sente;
  if (k === 'leve') return s === 'sofrido' ? `Leve não era pra sofrer. ${q} ${r ? `fica em ${pace(r.leve[1])} por km` : 'vai devagar até dar pra conversar'}.` : s === 'medida' ? `Se deu pra conversar, tá certo. Se não deu, ${r ? `o próximo fica em ${pace(r.leve[1])} por km` : 'o próximo vai mais devagar'}.` : '';
  if (k === 'longo') return s === 'sofrido' ? `Quase sempre é largada rápida ou pouca comida. ${q} sai mais devagar nos primeiros 3 km e come 1 hora antes.` : p ? `O próximo é em ${porExtenso(p.data)}, com ${num(p.km)} km. O ritmo continua o mesmo.` : '';
  if (k === 'forte') {
    if (s === 'facil') return 'Se sobrou, não acelera o próximo. O plano já sobe sozinho.';
    if (s === 'sofrido') { const a = ultimoIgual(x.tipo, d); return a && E.feitos[a].sente === 'sofrido' && entre(a, d) < 22 ? 'Já é o segundo treino forte sofrido seguido. Vale aliviar o plano.<button class="link" data-a="mudar" data-t="Tá muito puxado">Pedir pra aliviar</button>' : `Um dia assim acontece. ${q} se o primeiro já pesar, tira um ou dois do fim.`; }
    return '';
  }
  if (k === 'anda') return s === 'sofrido' ? 'Na próxima, corre mais devagar. A caminhada continua do mesmo tamanho.' : '';
  return '';
}
function comoFoi(d) {
  const f = E.feitos[d]; if (!faz(d) || d > hoje) return ''; const t = respostaD(d);
  return `<div class="foi"><p id="foi-t">Como foi?</p><div class="fichas tres-f" role="radiogroup" aria-labelledby="foi-t">${Object.entries(SENTE).map(([k, n]) => `<button role="radio" aria-checked="${f.sente === k}" data-a="sente" data-x="${k}">${n}</button>`).join('')}</div>${t ? `<p class="resp">${t}</p>` : ''}${f.sente || f.nota ? `<textarea id="d-nota" data-d="${d}" rows="1" maxlength="140" aria-label="Uma nota sobre esta corrida" placeholder="Uma nota, se quiser" enterkeyhint="done">${esc(f.nota || '')}</textarea>` : ''}</div>`;
}
/* a nota se guarda sozinha, sem botão. vale o dia em que ela foi escrita, mesmo que a tela já tenha mudado */
let esperaN = 0;
const cresceNota = e => { e.style.height = 'auto'; e.style.height = e.scrollHeight + 'px'; }, largaNota = () => { if (esperaN) { clearTimeout(esperaN); esperaN = 0; salva(); } };
document.addEventListener('input', e => {
  if (e.target.id !== 'd-nota') return; const f = E.feitos[e.target.dataset.d], t = e.target.value.replace(/\s+/g, ' ').trim().slice(0, 140); cresceNota(e.target); if (!f?.km) return;
  if (t) f.nota = t; else delete f.nota; clearTimeout(esperaN); esperaN = setTimeout(largaNota, 500);
});
document.addEventListener('focusout', e => { if (e.target.id === 'd-nota') largaNota(); });
document.addEventListener('keydown', e => { if (e.target.id === 'd-nota' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
const ACOES_D = {
  sente: b => { const f = E.feitos[dia], k = b.dataset.x; if (!f?.km) return; if (f.sente === k) delete f.sente; else f.sente = k; salva(); const y = scrollY; pinta(); scrollTo(0, y); $(`[data-a=sente][data-x=${k}]`)?.focus({preventScroll: true}); },
  todasd: () => { todasD = true; const y = scrollY; pinta(); scrollTo(0, y); }
};
/* tudo que as quatro partes põem na tela e nos botões */
const ACOES_NOVAS = {...ACOES_C, ...ACOES_P, ...ACOES_F, ...ACOES_T, ...ACOES_D};
function depoisDePintar() { mexeBonecos(); const n = $('#d-nota'); if (n) cresceNota(n); }
