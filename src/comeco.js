/* comeco.js: a pessoa conta a corrida dela, de uma vez ou tocando, e o plano vai se desenhando na frente dela */
let Q = null, novinho = false;
const existe = d => PROVAS.find(p => p.data === d), PADRAO = {3: [1, 3, 6], 4: [1, 3, 5, 6], 5: [0, 1, 3, 5, 6], 6: [0, 1, 2, 3, 5, 6]};
const LINHAS = ['prova', 'vol', 'dias', 'tempo'];
/* quem já tem plano não responde de novo o que o app sabe */
const volAgora = () => { const i = dentro(hoje), l = pl.semanas.slice(Math.max(0, i - 4), Math.max(1, i)); return l.length ? Math.max(...l.map(w => w.km)) : E.cfg.vol; };
const maiorAgora = () => { const i = dentro(hoje), l = pl.semanas.slice(Math.max(0, i - 4), Math.max(1, i)); return Math.round(Math.max(E.cfg.maior, ...l.map(w => w.longo)) || 0); };
function novoQ() {
  const c = E.cfg; if (!c) return {prova: null, extras: [], fora: [], vol: null, maior: null, dias: null, longo: 6, tempo: null, km: 42.195, aberta: null, txt: ''};
  const a = alvoDe(c), r = c.marca;
  return {edita: true, prova: {data: a.data, km: a.km, nome: a.nome}, extras: c.provas.filter(p => p.id !== a.id && p.data >= hoje).map(p => ({...p})), fora: [], vol: Math.min(100, Math.round(volAgora() / 5) * 5), maior: maiorAgora(), dias: [...c.dias], longo: c.longo, tempo: r ? {km: r.km, seg: r.seg} : 0, km: a.km, aberta: null, txt: '', solta: !existe(a.data)};
}
/* ---------- tudo de uma vez: tira da frase o que ela já disse ---------- */
function lePerfil(txt) {
  const c = arrumaTexto(txt), r = {provas: [], fora: []}, longe = {id: 'x', nome: '', data: '2099-12-31', km: 42.195, alvo: true}, cx = {hoje, cfg: {provas: [longe], dias: [1, 3, 5, 6], longo: 6, inicio: hoje}}; let m;
  const sem = '(?:por|na|a|toda|cada|\\/) ?semana';
  if ((m = new RegExp(`\\b(\\d{1,3})(?: a (\\d{1,3})| ou (\\d{1,3}))? km(?: \\w+)? ?${sem}|\\b(\\d{1,3}) km semanais|\\b(?:corro|faco|rodo|to correndo)(?: uns| umas)? (\\d{2,3}) ${sem}`).exec(c))) { const a = +(m[1] || m[4] || m[5]), b = +(m[2] || m[3] || a); r.vol = Math.round((a + b) / 2); }
  if ((m = new RegExp(`\\b([2-7]) ?(?:x|vezes|dias|treinos)(?: \\w+)? ?${sem}|\\b(?:corro|treino|consigo|posso|correr)(?: \\w+)? ([2-7]) ?(?:x|vezes|dias)\\b`).exec(c))) r.n = +(m[1] || m[2]);
  if ((m = /\b(\d{1,2}) km (?:cada|por treino|de cada vez|por vez|toda vez)\b/.exec(c))) { r.maior = +m[1]; if (r.vol == null && r.n) r.vol = r.n * m[1]; }
  if ((m = /\b(?:maior(?: corrida)?|mais long[oa]|longao|no maximo|ja corri|cheguei a|aguento|consigo correr)(?: \w+){0,4}? (\d{1,2}) km\b/.exec(c))) r.maior = +m[1];
  if (r.vol == null && /\b(?:nao corro|nunca corri|sedentari[oa]|do zero|comecando|comecar|nao faco nada|iniciante|parad[oa])\b/.test(c)) { r.vol = 0; r.maior = 0; }
  /* dias */
  let ds = diasDaSemana(c); if (/\bsegunda a sexta\b/.test(c)) ds = [0, 1, 2, 3, 4]; if (/\bfimdesemana\b/.test(c)) ds = [...new Set([...ds, 5, 6])].sort();
  if ((m = new RegExp(`\\blongao (?:no |na |de |aos? |sempre (?:no |na )?)*(${RS})`).exec(c)) || (m = new RegExp(`\\b(${RS})(?: e| pro| pra| para)? (?:o )?longao`).exec(c))) r.longo = D_N.indexOf(m[1]);
  if (/\b(?:menos|exceto|tirando|nao (?:posso|consigo|da|corro))\b/.test(c) && ds.length && ds.length < 4 && new RegExp(`\\b(?:menos|exceto|tirando|nao (?:posso|consigo|da|corro))(?: \\w+){0,4} (?:${RS})`).test(c)) ds = [0, 1, 2, 3, 4, 5, 6].filter(d => !ds.includes(d)), r.poda = true;
  if (ds.length >= 3 && !r.poda) r.dias = ds.length > 6 ? ds.slice(0, 6) : ds; else if (r.n || r.poda) { let d = PADRAO[lim(r.n || 4, 3, 6)]; if (r.poda) { d = d.filter(x => ds.includes(x)); for (const x of [5, 6, 1, 3, 2, 4, 0]) if (d.length < lim(r.n || 4, 3, 6) && ds.includes(x) && !d.includes(x)) d.push(x); d.sort(); } else if (ds.length) { d = [...new Set([...ds, ...d])].slice(0, Math.max(ds.length, lim(r.n, 3, 6))).sort(); } r.dias = d; r.confere = 'dias'; }
  /* provas, viagem e tempo, pedaço por pedaço */
  const l = c.split(/[.;\n]|, | (?:e|depois) (?=(?:quero|fiz|meu|minha|corri|corro|vou|viaj|consigo|posso|tenho|um|uma|a|o|ja|treino) ?)/).map((x, i) => ` ${x.trim()} `).filter(x => x.trim().length > 2);
  for (const p of l) {
    const falaP = /\b(meia(?! h)|maratona|prova|sao silvestre|\d{1,2} km)\b/.test(p) || cidDe(p), o = ordem(falaP && !/\b(fiz|corri|corro|faco|meu|minha|semana|tempo|maior|longao|cada|treino)\b/.test(p) ? ' quero correr' + p : p, cx); if (!o) continue;
    if (o.t === 'prova' || o.t === 'troca') r.provas.push(o); else if (o.t === 'viagem' && o.de) r.fora.push({de: o.de, ate: o.ate, motivo: 'viagem', ...(o.corre && {corre: true})});
    else if ((o.t === 'marca' || o.t === 'feito' && o.seg) && o.km >= 1.5) r.tempo = {km: o.km, seg: o.seg};
  }
  const casa = (o, alvo) => { const s = PROVAS.filter(p => p.data > mais(hoje, 20) && (!o.km || p.kms.some(k => Math.abs(k - o.km) < .6)) && (!o.cid || p.cidade === o.cid || p.nome === o.cid) && (o.mes == null || dt(p.data).getMonth() === o.mes) && (!o.l?.length || p.data === o.l[0]) && (!alvo || p.data < alvo.data)), km = p => o.km ? p.kms.find(k => Math.abs(k - o.km) < .6) : alvo ? p.kms.find(k => k < 22) || p.kms[0] : p.kms[0]; if (s.length) { const p = alvo ? s[melhorProva(s.map(q => ({data: q.data, km: km(q), real: true})), alvo)] : s.length === 1 || o.mes != null || o.cid ? s[0] : null; return p && {data: p.data, km: km(p), nome: nomeDaProva(p, km(p))}; } return o.l?.length && o.km ? {data: o.l[0], km: o.km, nome: nomeSolto(o.km, o.l[0])} : null; };
  const pr = [...r.provas].sort((a, b) => (b.km || 42) - (a.km || 42)); if (pr[0]) { r.prova = casa(pr[0]); if (r.prova && !pr[0].km && pr[0].mes == null && !pr[0].l?.length) r.chute = true; if (!r.prova) r.quer = pr[0].km || 42.195; for (const o of pr.slice(1)) { const e = r.prova && casa(o, r.prova); if (e) (r.extras ??= []).push(e); } }
  r.algo = r.prova || r.quer || r.vol != null || r.dias || r.tempo || r.maior; return r;
}
/* o que as regras não pegaram, a IA lê. o que ela traz passa pela mesma peneira: prova que existe, data no futuro, número possível */
function juntaIA(r, j) {
  if (!j || typeof j !== 'object') return r; const nr1 = (v, a, b) => typeof v === 'number' && v >= a && v <= b ? v : null, futura = d => ehData(d) && d > mais(hoje, 6) && entre(hoje, d) < 800, dist = k => k == null ? null : Math.abs(k - 42) < .6 ? 42.195 : Math.abs(k - 21) < .6 ? 21.0975 : k;
  const acha = (km, data, nome) => { const p = futura(data) && PROVAS.find(q => q.data === data && (km == null || q.kms.some(k => Math.abs(k - km) < .6))); if (p) { const k = km == null ? p.kms[0] : p.kms.find(x => Math.abs(x - km) < .6); return {data, km: k, nome: nomeDaProva(p, k)}; } return futura(data) && km ? {data, km, nome: curtinho(nome, 40) || nomeSolto(km, data)} : null; };
  const km = dist(nr1(j.prova_km, 3, 100)); if (!r.prova || r.chute) { const p = acha(km, j.prova_data, j.prova_nome); if (p) { r.prova = p; delete r.quer; delete r.chute; } else if (km && !r.quer) r.quer = km; }
  if (r.vol == null) { const v = nr1(j.km_por_semana, 0, 160); if (v != null) r.vol = Math.round(v); else if (j.nao_corre === true) { r.vol = 0; r.maior = 0; } } if (r.maior == null && nr1(j.maior_corrida_km, 1, 60)) r.maior = Math.round(j.maior_corrida_km);
  if (!r.dias) { const d = [...new Set((Array.isArray(j.dias) ? j.dias : []).map(x => DS.indexOf(x)).filter(x => x >= 0))].sort(), n = nr1(j.vezes_por_semana, 1, 7); if (d.length > 2 && d.length < 7) r.dias = d; else if (n) { r.dias = [...new Set([...d, ...PADRAO[lim(n, 3, 6)]])].slice(0, Math.max(d.length, lim(n, 3, 6))).sort(); r.confere = 'dias'; } }
  if (r.longo == null && DS.includes(j.longao)) r.longo = DS.indexOf(j.longao);
  if (!r.tempo && nr1(j.tempo_km, 1.5, 100) && nr1(j.tempo_segundos, 200, 60000)) { const v = vdot(j.tempo_km, j.tempo_segundos); if (v > 15 && v < 86) r.tempo = {km: dist(j.tempo_km), seg: Math.round(j.tempo_segundos)}; }
  if (!r.extras && r.prova) { const x = (Array.isArray(j.outras) ? j.outras : []).map(o => acha(dist(nr1(o?.km, 3, 100)), o?.data, o?.nome)).filter(o => o && o.data < r.prova.data); if (x.length) r.extras = x.slice(0, 4); }
  if (!r.fora.length) r.fora = (Array.isArray(j.viagens) ? j.viagens : []).filter(v => ehData(v?.de) && ehData(v?.ate) && v.de <= v.ate && v.ate > hoje && entre(v.de, v.ate) < 90).slice(0, 6).map(v => ({de: v.de < hoje ? hoje : v.de, ate: v.ate, motivo: 'viagem', ...(v.corre && {corre: true})}));
  r.notas = (Array.isArray(j.notas) ? j.notas : []).map(x => curtinho(x, 120)).filter(Boolean).slice(0, 5);
  r.algo = r.prova || r.quer || r.vol != null || r.dias || r.tempo || r.maior; return r;
}
let lendo = false;
async function leComeco() {
  const e = $('#c-t'), t = e.value.trim(); if (lendo) return; if (!t) return e.focus(); let r = lePerfil(t); Q.txt = t; e.blur(); $('#c-n').textContent = '';
  if (temIA() && (!r.prova || r.chute || r.vol == null || !r.dias || t.length > 150)) {
    const b = $('#c-form .cheio'), quem = Q; lendo = true; b.disabled = true; b.textContent = 'Lendo…';
    try { r = juntaIA(r, await comecoIA(t)); } catch {} lendo = false; if (Q !== quem || vista !== 'quiz') return; b.disabled = false; b.textContent = 'Montar com isso';
  }
  if (!r.algo) { $('#c-n').textContent = 'Não peguei. Me diz a prova, quanto você corre e que dias dá.'; return; }
  if (r.prova) { Q.prova = r.prova; Q.km = r.prova.km; Q.solta = !existe(r.prova.data); } else if (r.quer) { Q.op = 'o'; Q.km = r.quer; }
  if (r.extras) Q.extras = r.extras; if (r.fora.length) Q.fora = r.fora; if (r.vol != null) { Q.vol = Math.min(r.vol, 160); Q.maior = r.maior ?? Q.maior; } else if (r.maior) Q.maior = r.maior;
  if (r.dias) Q.dias = r.dias; if (r.longo != null) { Q.longo = r.longo; if (Q.dias && !Q.dias.includes(r.longo)) Q.dias = [...Q.dias, r.longo].sort(); } if (Q.dias && !Q.dias.includes(Q.longo)) Q.longo = [6, 5].find(d => Q.dias.includes(d)) ?? Q.dias[Q.dias.length - 1];
  if (r.notas?.length) Q.notas = r.notas; if (r.tempo) Q.tempo = r.tempo; Q.aberta = faltaQ()[0] || r.chute && 'prova' || r.confere || null; pinta(); scrollTo(0, 0);
}
/* ---------- o que já dá pra desenhar ---------- */
const faltaQ = () => [!Q.prova && 'prova', Q.vol == null && 'vol', (!Q.dias || Q.dias.length < 3 || Q.dias.length > 6) && 'dias'].filter(Boolean);
function cfgQ() {
  const q = Q, dias = q.dias?.length >= 3 && q.dias.length < 7 ? [...q.dias].sort() : [1, 3, 5, 6], vol = q.vol ?? 20, alvo = {id: idNovo(q.prova.data, q.prova.km), nome: q.prova.nome || nomeSolto(q.prova.km, q.prova.data), data: q.prova.data, km: q.prova.km, alvo: true};
  return {inicio: comecaEm(), dias, longo: dias.includes(q.longo) ? q.longo : dias[dias.length - 1], vol, maior: vol ? Math.min(q.maior ?? (q.vol == null ? 8 : 0), Math.max(vol, 3)) : 0, marca: q.tempo ? {...q.tempo} : null, provas: [...q.extras.filter(p => p.data < alvo.data && p.data > hoje).map(p => ({nome: p.nome, data: p.data, km: p.km, id: p.id || idNovo(p.data, p.km), ...(p.modo && {modo: p.modo})})), alvo], fora: q.fora, trocas: [], extra: {}, ajustes: {}};
}
const previa = () => { try { return Q.prova && Q.prova.data > mais(hoje, 6) ? agora(cfgQ(), {}, hoje) : null; } catch { return null; } };
let desenhoQ = null;
/* a linha no alto acompanha cada resposta */
function mexeLinhaQ(solto) {
  const el = $('#c-linha'), p = previa(); if (!el || !p) return; const B = trilhoDe(p), o = {alt: lim(innerHeight * .11, 64, 100) | 0};
  el.classList.toggle('fraco', Q.vol == null || !Q.dias); $('.quiz h1').innerHTML = tituloQ(p);
  if (solto) { cancelAnimationFrame(el.quadro); desenha(el, B, B, 1, o); rotulos(el, B, o); } else anima(el, desenhoQ || vazio(B), B, o, 600); desenhoQ = B;
  /* rolando, o título sai e a linha fica */
  const c = $('.conta-q'); c.style.setProperty('--some', Math.max(0, el.offsetTop - 10) + 'px');
}
const tituloQ = p => { const n = Math.ceil(entre(hoje, p.alvo.data) / 7); return `${n} semanas até ${esc(ate(p.alvo))}`; };
const radio = (k, v, sim, t, s) => `<button role="radio" aria-checked="${!!sim}" data-q="${k}" data-x="${esc(v)}"><span><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></button>`;
const ficha = (k, v, sim, t) => `<button role="radio" aria-checked="${!!sim}" data-q="${k}" data-x="${esc(v)}">${esc(t)}</button>`;
const cx = (id, v, t) => `<input id="${id}" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${v}" aria-label="${t}" placeholder="00">`;
const volTxt = v => v ? `<span class="grande">${v}</span> km por semana${v >= 100 ? ' ou mais' : ''}` : '<span class="grande" style="font-size:32px">Ainda não corro</span>', maiorTxt = v => `<span class="grande">${v}</span> km`;
function lerTempo(p = 'q') { const v = i => { const e = $(`#${p}-${i}`); return e ? parseInt(e.value, 10) || 0 : 0; }; return v('h') * 3600 + v('m') * 60 + v('s'); }
const DISTS = [[5, '5 km'], [10, '10 km'], [21.0975, '21 km'], [42.195, '42 km']];
/* cada linha da ficha: a resposta quando tem, a pergunta quando falta */
const FICHA_Q = {
  prova: {
    t: 'Qual é a prova?', v: q => q.prova && [q.prova.nome || nomeSolto(q.prova.km, q.prova.data), `${porExtenso(q.prova.data)} de ${q.prova.data.slice(0, 4)}${q.extras.length ? `. Antes: ${lista(q.extras.map(p => p.nome))}` : ''}`],
    c: q => {
      const op = q.op || (!q.prova ? '' : q.prova.data === '2027-09-19' ? 'm' : q.prova.data === '2027-08-22' ? 'h' : 'o'), l = [['m', '2027-09-19'], ['h', '2027-08-22']].filter(([, d]) => d > mais(hoje, 20)), k0 = op === 'o' ? PROVAS.filter(p => p.data > mais(hoje, 20) && p.cidade !== 'Buenos Aires' && p.kms.some(k => Math.abs(k - q.km) < .6)) : [];
      return `<div class="op" role="radiogroup" aria-label="Prova">${l.map(([k, d]) => radio('op', k, op === k, existe(d).nome, `${existe(d).kms[0] > 30 ? '42' : '21'} km, ${porExtenso(d)} de ${d.slice(0, 4)}`)).join('')}${radio('op', 'o', op === 'o', 'Outra prova', '')}</div>${op === 'o' ? `<div class="fichas" role="radiogroup" aria-label="Distância">${DISTS.map(([k, t]) => ficha('km', k, Math.abs(q.km - k) < .6, t)).join('')}</div><div class="op" role="radiogroup" aria-label="Qual">${k0.map(p => radio('data', p.data, !q.solta && q.prova?.data === p.data, nomeDaProva(p, q.km).replace(/, \d+ km$/, ''), `${porExtenso(p.data)} de ${p.data.slice(0, 4)}${p.nome.includes(p.cidade) || /Rio$/.test(p.nome) ? '' : `, ${p.cidade}`}`)).join('')}${radio('solta', 1, q.solta, 'Não está aqui', 'Eu digo a data')}</div>${q.solta ? `<label class="campoin">Data<input type="date" id="q-data" min="${mais(hoje, 7)}" max="${mais(hoje, 700)}" value="${esc(q.prova?.data || '')}"></label><label class="campoin">Nome, se quiser<input id="q-nome" maxlength="40" value="${esc(q.nomeS || '')}" autocomplete="off"></label>` : ''}` : ''}`;
    }
  },
  vol: {
    t: 'Quanto você corre hoje?', v: q => q.vol != null && [q.vol ? `${q.vol} km por semana` : 'Ainda não corro', q.vol ? q.maior ? `a maior corrida do mês com ${q.maior} km` : 'toca pra dizer a maior corrida do mês' : 'começa misturando caminhada e corrida'],
    c: q => { const v = q.vol ?? 20; return `<div><p class="numero" id="q-vt">${volTxt(v)}</p><input type="range" id="q-vol" min="0" max="100" step="5" value="${Math.min(100, Math.round(v / 5) * 5)}" aria-label="Quilômetros por semana"></div><div id="q-mx" ${v ? '' : 'hidden'}><p>Maior corrida do último mês</p><p class="numero" id="q-mt">${maiorTxt(Math.max(2, q.maior ?? 8))}</p><input type="range" id="q-maior" min="2" max="35" step="1" value="${Math.max(2, q.maior ?? 8)}" aria-label="Maior corrida do último mês, em km"></div><p class="mudo">Na dúvida, chuta pra baixo. O plano cresce a partir daqui.</p>`; }
  },
  dias: {
    t: 'Que dias dá pra correr?', v: q => q.dias?.length >= 3 && q.dias.length < 7 && [maiuscula(lista(q.dias.map(d => DIAC[d]))), `longão ${q.longo > 4 ? 'no' : 'na'} ${DIAS[q.longo]}`],
    c: q => { const d = q.dias || []; return `<div class="sete" role="group" aria-label="Dias">${DIAC.map((n, i) => `<button aria-pressed="${d.includes(i)}" data-q="dia" data-x="${i}" aria-label="${DIAS[i]}">${n}</button>`).join('')}</div>${d.length > 2 ? `<div><p style="margin-bottom:8px">A corrida mais longa fica em</p><div class="fichas" role="radiogroup" aria-label="Dia do longão">${d.map(i => ficha('longo', i, q.longo === i, DIAS[i])).join('')}</div></div>` : ''}`; }
  },
  tempo: {
    t: 'Tem um tempo recente?', v: q => q.tempo ? [`${nomeKm(q.tempo.km).replace('maratona', '42 km').replace('meia', '21 km')} em ${tempoC(q.tempo.seg)}`, 'é dele que saem os seus ritmos'] : q.tempo === 0 && ['Sem tempo por enquanto', 'o plano marca um teste de 5 km'],
    c: q => { const mk = q.mk ?? (q.tempo ? DISTS.map(d => d[0]).find(k => Math.abs(k - q.tempo.km) < .6) || 10 : null), s0 = q.tempo && Math.abs(q.tempo.km - mk) < .6 ? q.tempo.seg : 0, [h, m, s] = s0 ? [Math.floor(s0 / 3600), Math.floor(s0 % 3600 / 60), Math.round(s0 % 60)] : ['', '', ''], lg = mk > 15; return `<div class="fichas" role="radiogroup" aria-label="Distância do tempo">${DISTS.map(([k, t]) => ficha('mk', k, mk && Math.abs(mk - k) < .6, t)).join('')}${ficha('mk', 0, q.tempo === 0 && !q.mk, 'Não tenho')}</div>${mk ? `<div class="tempoque">${lg ? cx('q-h', h, 'horas') + '<span>h</span>' : ''}${cx('q-m', lg ? m : h ? h * 60 + m : m, 'minutos')}<span>min</span>${cx('q-s', s === '' ? '' : p2(s), 'segundos')}<span>s</span></div><p class="erro" id="q-erro" role="status"></p>` : '<p class="mudo">Prova ou treino forte dos últimos meses. Serve pra acertar os ritmos.</p>'}`; }
  }
};
function vQuiz() {
  const q = Q, comecou = q.prova || q.edita;
  const linhas = LINHAS.map(k => { const f = FICHA_Q[k], v = f.v(q), on = q.aberta === k; return `<li class="${v ? 'ok' : ''} ${on ? 'on' : ''}"><button data-a="qabre" data-x="${k}" aria-expanded="${on}"><i>${v ? OK : ''}</i><span><b>${esc(v ? v[0] : f.t)}</b>${v && !on ? `<small>${esc(v[1])}</small>` : on && v ? `<small>${f.t}</small>` : ''}</span></button>${on ? `<div class="corpo">${f.c(q)}</div>` : ''}</li>`; }).join('');
  return `<button class="volta" data-a="qvolta" aria-label="Voltar">${VOLTA}</button><header class="campo quiz conta-q"><h1>${comecou ? '' : 'Me conta a sua corrida'}</h1>${comecou ? '<div class="trilho" id="c-linha" aria-hidden="true"></div>' : `<form id="c-form"><div class="fala-c"><textarea id="c-t" rows="4" maxlength="600" enterkeyhint="send" aria-label="Conta a sua corrida" placeholder="Quero a maratona de Buenos Aires e uma meia em julho. Corro 20 km por semana, terça, quinta e domingo. Fiz 10 km em 55.">${esc(q.txt)}</textarea></div><p class="erro" id="c-n" role="status"></p><div class="manda">${botaoVoz()}<button class="cheio">Montar com isso</button></div></form>`}</header>
  <section class="papel quiz2">${comecou ? '' : '<p class="ou">Ou responde tocando</p>'}<ul class="ficha">${linhas}</ul>${q.fora.length ? `<p class="mudo">Já contei ${q.fora.length > 1 ? 'as viagens' : 'a viagem'}: ${lista(q.fora.map(f => faixa(f.de, f.ate).toLowerCase()))}.</p>` : ''}</section><div class="pe">${peQ()}</div>`;
}
/* um botão só, sempre no mesmo lugar: confirma a linha aberta, vai pra próxima ou mostra o plano */
function peQ() {
  const q = Q, f = faltaQ(), b = (t, a = 'qfeito', ok = true) => `<button class="cheio largo" data-a="${a}" ${ok ? '' : 'disabled'}>${t}</button>`, d = q.dias?.length || 0, fim = b(q.edita ? 'Refazer o plano' : 'Ver meu plano', 'qmonta');
  if (q.aberta === 'vol') return b('É isso'); if (q.aberta === 'dias') return b(d < 3 ? 'Escolhe pelo menos três' : d > 6 ? 'Deixa um dia de folga' : 'É isso', 'qfeito', d > 2 && d < 7);
  if (q.aberta === 'prova' && !(q.prova && !q.solta)) return b(q.solta ? 'É essa' : 'Escolhe a prova', 'qfeito', !!q.prova);
  if (q.aberta === 'tempo' && (q.mk || q.tempo)) return b('É isso', 'qfeito', !!q.tempoOk || !!q.tempo && !q.mk);
  return f.length ? b(q.prova || q.vol != null || q.dias ? 'Continuar' : 'Começar', 'qsegue') : fim;
}
/* respondeu uma: fecha ela e abre a próxima que falta */
function qProxima() { const i = LINHAS.indexOf(Q.aberta), f = LINHAS.filter(k => k === 'tempo' ? Q.tempo == null : faltaQ().includes(k)); Q.op = null; Q.mk = null; Q.tempoOk = false; Q.aberta = Q.edita ? null : f.find(k => LINHAS.indexOf(k) > i) || f[0] || null; pinta(); $('.ficha .on')?.scrollIntoView({block: 'nearest', behavior: parado ? 'auto' : 'smooth'}); }
function respondeQ(b) {
  const k = b.dataset.q, x = b.dataset.x, y = scrollY, poe = d => { const p = existe(d); Q.prova = {data: d, km: Q.km, nome: nomeDaProva(p, Q.km)}; Q.solta = false; };
  if (k === 'op') { if (x === 'o') { Q.op = 'o'; if (Q.prova && existe(Q.prova.data)?.cidade === 'Buenos Aires') Q.prova = null; } else { Q.km = x === 'm' ? 42.195 : 21.0975; poe(x === 'm' ? '2027-09-19' : '2027-08-22'); return qProxima(); } }
  else if (k === 'km') { Q.op = 'o'; Q.km = +x; if (Q.solta && Q.prova) Q.prova = {...Q.prova, km: Q.km, nome: Q.nomeS || nomeSolto(Q.km, Q.prova.data)}; else if (!existe(Q.prova?.data)?.kms.some(v => Math.abs(v - Q.km) < .6)) Q.prova = null; }
  else if (k === 'data') { poe(x); return qProxima(); }
  else if (k === 'solta') { Q.op = 'o'; if (!Q.solta) Q.prova = null; Q.solta = true; }
  else if (k === 'dia') { const d = +x, l = Q.dias || []; Q.dias = l.includes(d) ? l.filter(v => v !== d) : [...l, d].sort(); if (!Q.dias.includes(Q.longo) || !Q.longoDito) Q.longo = Q.longoDito && Q.dias.includes(Q.longo) ? Q.longo : [6, 5].find(v => Q.dias.includes(v)) ?? Q.dias[Q.dias.length - 1] ?? 6; }
  else if (k === 'longo') { Q.longo = +x; Q.longoDito = true; }
  else if (k === 'mk') { if (+x === 0) { Q.tempo = 0; Q.mk = null; return qProxima(); } if (Q.tempo && Math.abs(Q.tempo.km - x) > .6) Q.tempo = null; Q.mk = +x; Q.tempoOk = !!Q.tempo; }
  pinta(); scrollTo(0, y); $(`[data-q="${k}"][data-x="${CSS.escape(x)}"]`)?.focus({preventScroll: true}); if (k === 'mk') $('#q-h,#q-m')?.focus();
}
function montaPlano() {
  const c = cfgQ(), v = E.cfg, igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* mudou só a prova, os dias ou o tempo: o que já foi corrido continua valendo */
  if (Q.edita && Q.vol === novoQ().vol && Q.maior === novoQ().maior) { const de = trilhoDe(pl), marca = c.marca && v.marca && c.marca.km === v.marca.km && c.marca.seg === v.marca.seg ? v.marca : c.marca; const n = {...v, provas: igual(c.provas.map(p => p.id), v.provas.map(p => p.id)) ? v.provas : c.provas, dias: c.dias, longo: c.longo, marca}; guardaAntes('a ficha', n, E.feitos); E.cfg = n; calcula(); salva(); veioDe = de; vai('caminho'); marcaEnvio(); return avisa('Plano refeito.', 'Desfazer', desfaz); }
  if (v) { c.gosto = v.gosto; c.ajuste = v.ajuste || 0; c.fora = [...(v.fora || []).filter(f => f.ate >= hoje), ...c.fora]; }
  const tudo = v && {cfg: v, feitos: E.feitos, passado: E.passado, frente: E.frente, linha: E.linha};
  Object.assign(E, {cfg: c, feitos: {}, passado: {}, frente: {}, ultima: tudo ? {txt: 'plano novo', em: hoje, tudo} : null, linha: null}); if (Q.notas) anotaIA({lembra: Q.notas, esquece: []}); dia = c.inicio; semSel = -1; desenhoQ = null; calcula(); salva(); novinho = true; vai('caminho'); marcaEnvio();
}
