/* comeco.js: uma pergunta só. A prova e os dias já vêm escolhidos, o plano se desenha na frente da pessoa, e tudo muda depois nas configurações */
let Q = null, D = null, novinho = false;
const existe = d => PROVAS.find(p => p.data === d), PADRAO = {3: [1, 3, 6], 4: [1, 3, 5, 6], 5: [0, 1, 3, 5, 6], 6: [0, 1, 2, 3, 5, 6]};
const DISTS = [[42.195, '42 km'], [21.0975, '21 km'], [10, '10 km'], [5, '5 km']], temKm = (p, km) => p.kms.some(k => Math.abs(k - km) < .6), daLista = (p, km = p.kms[0]) => { const k = p.kms.find(x => Math.abs(x - km) < .6) ?? p.kms[0]; return {data: p.data, km: k, nome: nomeDaProva(p, k)}; };
/* Buenos Aires, enquanto der tempo. depois dela, a próxima da lista que ainda deixa treinar */
function provaPadrao(km = 42.195) {
  const da = km > 30 ? 55 : km > 15 ? 48 : 34, l = PROVAS.filter(p => p.data > mais(hoje, da) && temKm(p, km)), p = l.find(p => p.cidade === 'Buenos Aires') || (km < 15 ? l[0] : l.find(p => entre(hoje, p.data) > da * 2) || l[l.length - 1]);
  return p ? daLista(p, km) : km > 30 ? provaPadrao(21.0975) : null;
}
/* quantos dias o plano escolhe, e a maior corrida de quem não disse: uma vez e meia a média, pra baixo na dúvida */
const diasDe = v => PADRAO[v < 10 ? 3 : v < 45 ? 4 : v < 70 ? 5 : 6], maiorDe = (v, n) => v ? lim(Math.round(v / n * 1.5), 2, 24) : 0, fimDe = l => [6, 5].find(d => l.includes(d)) ?? l[l.length - 1];
/* quem já tem plano não responde de novo o que o app sabe */
const volAgora = () => { const i = dentro(hoje); if (i < 2) return E.cfg.vol; const l = pl.semanas.slice(Math.max(0, i - 4), Math.max(1, i)); return l.length ? Math.max(...l.map(w => w.km)) : E.cfg.vol; };
const maiorAgora = () => { const i = dentro(hoje), l = pl.semanas.slice(Math.max(0, i - 4), Math.max(1, i)); return Math.round(Math.max(E.cfg.maior, ...l.map(w => w.longo)) || 0); };
function novoQ() {
  const c = E.cfg; if (!c) return {prova: provaPadrao(), extras: [], fora: [], vol: 20, maior: null, dias: null, longo: null, tempo: null, txt: ''};
  const a = alvoDe(c), r = c.marca, fim = a.data < hoje, vol = Math.min(100, Math.round(volAgora() / 5) * 5);
  return {edita: true, acabou: fim, prova: fim ? provaPadrao(a.km) || provaPadrao() : {data: a.data, km: a.km, nome: a.nome}, extras: c.provas.filter(p => p.id !== a.id && p.data >= hoje).map(p => ({...p})), fora: [], vol, maior: maiorAgora(), dias: [...c.dias], longo: c.longo, auto: !!c.auto, tempo: r ? {km: r.km, seg: r.seg} : null, txt: ''};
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
/* conta tudo de uma vez: o que as regras não pegam, a IA lê. o que ela não disse continua com o que o plano escolheu */
async function leComeco() {
  const e = $('#c-t'), t = e.value.trim(); if (lendo) return; if (!t) return e.focus(); let r = lePerfil(t); Q.txt = t; e.blur(); $('#c-n').textContent = '';
  if (temIA() && (!r.prova || r.chute || r.vol == null || !r.dias || t.length > 150)) {
    const b = $('#c-form .cheio'), quem = Q; lendo = true; b.disabled = true; b.textContent = 'Lendo…';
    try { r = juntaIA(r, await comecoIA(t)); } catch {} lendo = false; if (Q !== quem || !$('#c-form')) return; b.disabled = false; b.textContent = 'Montar com isso';
  }
  if (!r.algo) { $('#c-n').textContent = 'Não peguei. Me diz a prova, quanto você corre e que dias dá.'; return; }
  if (r.prova) Q.prova = r.prova; else if (r.quer) Q.prova = provaPadrao(r.quer) || Q.prova;
  if (r.extras) Q.extras = r.extras; if (r.fora.length) Q.fora = r.fora; if (r.vol != null) { Q.vol = Math.min(r.vol, 160); Q.maior = r.maior ?? null; } else if (r.maior) Q.maior = r.maior;
  if (r.dias) { Q.dias = r.dias; Q.longo = null; } if (r.longo != null) { Q.longo = r.longo; Q.dias = [...new Set([...(Q.dias || diasDe(Q.vol)), r.longo])].sort().slice(-6); } if (Q.dias && !Q.dias.includes(Q.longo)) Q.longo = fimDe(Q.dias);
  if (r.notas?.length) Q.notas = r.notas; if (r.tempo) Q.tempo = r.tempo; Q.contou = true; fecha(); pinta(); scrollTo(0, 0);
}
/* ---------- o plano, com o que já se sabe ---------- */
function cfgQ() {
  const q = Q, vol = q.vol ?? 20, dias = q.dias ? [...q.dias].sort() : diasDe(vol), alvo = {id: idNovo(q.prova.data, q.prova.km), nome: q.prova.nome || nomeSolto(q.prova.km, q.prova.data), data: q.prova.data, km: q.prova.km, alvo: true};
  return {inicio: comecaEm(), dias, longo: dias.includes(q.longo) ? q.longo : fimDe(dias), vol, maior: vol ? Math.min(q.maior ?? maiorDe(vol, dias.length), Math.max(vol, 3)) : 0, marca: q.tempo ? {...q.tempo} : null, provas: [...q.extras.filter(p => p.data < alvo.data && p.data > hoje).map(p => ({nome: p.nome, data: p.data, km: p.km, id: p.id || idNovo(p.data, p.km), ...(p.modo && {modo: p.modo})})), alvo], fora: q.fora, trocas: [], extra: {}, ajustes: {}, ...((!q.dias || q.auto) && {auto: true})};
}
/* arrastando a régua, cada valor é calculado uma vez só */
let jaVi = new Map();
function previa() {
  if (!Q.prova || Q.prova.data <= mais(hoje, 6)) return null; const c = cfgQ(), k = JSON.stringify(c); if (jaVi.size > 60) jaVi = new Map();
  try { if (!jaVi.has(k)) jaVi.set(k, agora(c, {}, hoje)); return jaVi.get(k); } catch { return null; }
}
let desenhoQ = null;
/* a linha no alto acompanha a régua */
function mexeLinhaQ(solto) {
  const el = $('#c-linha'), p = previa(); if (!el || !p) return; const B = trilhoDe(p), o = {alt: lim((innerHeight - 380) * .22, 52, 112) | 0}; $('.quiz h1').innerHTML = tituloQ(p);
  if (solto) { cancelAnimationFrame(el.quadro); desenha(el, B, B, 1, o); rotulos(el, B, o); } else anima(el, desenhoQ || vazio(B), B, o, 600); desenhoQ = B;
}
const tituloQ = p => { const n = Math.ceil(entre(hoje, p.alvo.data) / 7); return `${n} ${n > 1 ? 'semanas' : 'semana'} até ${esc(ate(p.alvo))}`; };
const radio = (k, v, sim, t, s) => `<button role="radio" aria-checked="${!!sim}" data-q="${k}" data-x="${esc(v)}"><span><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></button>`;
const ficha = (k, v, sim, t) => `<button role="radio" aria-checked="${!!sim}" data-q="${k}" data-x="${esc(v)}">${esc(t)}</button>`;
const cx = (id, v, t) => `<input id="${id}" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${v}" aria-label="${t}" placeholder="00">`;
const volTxt = v => v ? `<span class="grande">${v}</span> km por semana${v >= 100 ? ' ou mais' : ''}` : '<span class="grande zero">Ainda não corro</span>', maiorTxt = v => `<span class="grande">${v}</span> km`;
const diasTxt = l => maiuscula(lista(l.map(d => DIAC[d]))), noDia = d => `${d > 4 ? 'no' : 'na'} ${DIAS[d]}`, tempoTxt = t => `${nomeKm(t.km).replace('maratona', '42 km').replace('meia', '21 km')} em ${tempoC(t.seg)}`;
function lerTempo(p = 'q') { const v = i => { const e = $(`#${p}-${i}`); return e ? parseInt(e.value, 10) || 0 : 0; }; return v('h') * 3600 + v('m') * 60 + v('s'); }
const regua = (id, v, a, b, passo, nome) => `<input type="range" id="${id}" min="${a}" max="${b}" step="${passo}" value="${v}" aria-label="${nome}">`;
/* ---------- a tela: uma régua, e o que o plano já escolheu ---------- */
const linhaQ = (k, t, v, id = '') => `<li><button data-a="qmuda" data-x="${k}"><span><small>${t}</small><b${id ? ` id="${id}"` : ''}>${v}</b></span>${SETA}</button></li>`;
function vQuiz() {
  const q = Q, c = q.prova && cfgQ();
  return `<button class="volta" data-a="volta" aria-label="Voltar">${VOLTA}</button><header class="campo quiz conta-q"><h1>${c ? '' : 'Qual é a próxima prova?'}</h1>${c ? '<div class="trilho" id="c-linha" aria-hidden="true"></div>' : ''}</header>
  <section class="papel quiz2">${c ? `<h2 class="um">Quanto você corre hoje?</h2><p class="numero" id="q-vt">${volTxt(q.vol)}</p>${regua('q-vol', Math.min(100, Math.round(q.vol / 5) * 5), 0, 100, 5, 'Quilômetros por semana')}` : ''}
  <ul class="linhas">${linhaQ('prova', 'Prova', c ? esc(c.provas[c.provas.length - 1].nome) : 'Escolher')}${c ? linhaQ('dias', q.dias && !q.auto ? 'Dias de corrida' : 'Dias que o plano escolheu', diasTxt(c.dias), 'q-dias') : ''}${q.tempo ? linhaQ('tempo', 'Tempo recente', tempoTxt(q.tempo)) : ''}</ul>
  ${q.extras.length || q.fora.length ? `<p class="mudo">${[q.extras.length && `Antes tem ${lista(q.extras.map(p => esc(p.nome)))}.`, q.fora.length && `Já contei ${q.fora.length > 1 ? 'as viagens' : 'a viagem'}: ${lista(q.fora.map(f => faixa(f.de, f.ate).toLowerCase()))}.`].filter(Boolean).join(' ')}</p>` : ''}${q.edita ? '' : `<button class="texto meio" data-a="qmuda" data-x="conta">${q.contou ? 'Contar de outro jeito' : 'Prefiro contar escrevendo'}</button>`}</section>
  <div class="pe">${c ? `<button class="cheio largo" data-a="qmonta">${q.edita ? 'Refazer o plano' : 'Ver meu plano'}</button>` : '<button class="cheio largo" data-a="qmuda" data-x="prova">Escolher a prova</button>'}</div>`;
}
/* ---------- as folhas: cada uma muda uma coisa só, aqui e nas configurações ---------- */
const FICHA_Q = {
  prova: {
    t: 'Qual é a prova?',
    c: d => { const l = PROVAS.filter(p => p.data > mais(hoje, 20) && temKm(p, d.km)).sort((a, b) => (b.cidade === 'Buenos Aires') - (a.cidade === 'Buenos Aires') || (a.data < b.data ? -1 : 1)), onde = p => p.nome.includes(p.cidade) || /Rio$|POA/.test(p.nome) ? '' : `, ${p.cidade}`;
      return `<div class="fichas" role="radiogroup" aria-label="Distância">${DISTS.map(([k, t]) => ficha('km', k, Math.abs(d.km - k) < .6, t)).join('')}</div><div class="op" role="radiogroup" aria-label="Prova">${l.map(p => radio('data', p.data, !d.solta && d.prova?.data === p.data && Math.abs(d.prova.km - d.km) < .6, nomeDaProva(p, d.km).replace(/, \d+ km$/, ''), `${porExtenso(p.data)} de ${p.data.slice(0, 4)}${onde(p)}`)).join('')}${radio('solta', 1, d.solta, 'Outra prova', 'Eu digo a data')}</div>${d.solta ? `<label class="campoin">Data<input type="date" id="q-data" min="${mais(hoje, 7)}" max="${mais(hoje, 700)}" value="${esc(d.prova?.data || '')}"></label><label class="campoin">Nome, se quiser<input id="q-nome" maxlength="40" value="${esc(d.nomeS || '')}" autocomplete="off"></label>` : ''}`; },
    pe: d => d.solta ? ['É essa', !!d.prova] : null
  },
  dias: {
    t: 'Que dias você corre?',
    c: d => `<div class="sete" role="group" aria-label="Dias">${DIAC.map((n, i) => `<button aria-pressed="${d.dias.includes(i)}" data-q="dia" data-x="${i}" aria-label="${DIAS[i]}">${n}</button>`).join('')}</div>${d.dias.length > 2 ? `<div><p class="rotulo">O longão fica em</p><div class="fichas" role="radiogroup" aria-label="Dia do longão">${d.dias.map(i => ficha('longo', i, d.longo === i, DIAS[i])).join('')}</div></div>` : ''}${d.auto ? '<p class="mudo">Estes o plano escolheu. Toca pra mudar.</p>' : '<button class="texto" data-a="qauto">Deixar o plano escolher</button>'}`,
    pe: d => d.dias.length < 3 ? ['Escolhe pelo menos três', false] : d.dias.length > 6 ? ['Deixa um dia de folga', false] : ['Pronto', true]
  },
  vol: {
    t: 'Quanto você corre hoje?',
    c: d => `<div><p class="numero" id="d-vt">${volTxt(d.vol)}</p>${regua('d-vol', Math.min(100, Math.round(d.vol / 5) * 5), 0, 100, 5, 'Quilômetros por semana')}</div><div id="d-mx" ${d.vol ? '' : 'hidden'}><p class="rotulo">Maior corrida do último mês</p><p class="numero" id="d-mt">${maiorTxt(Math.max(2, d.maior))}</p>${regua('d-maior', Math.max(2, d.maior), 2, 35, 1, 'Maior corrida do último mês, em km')}</div><p class="mudo">O plano recomeça de hoje com isso.</p>`,
    pe: () => ['Refazer o plano', true]
  },
  tempo: {
    t: 'Tem um tempo recente?',
    c: d => { const mk = d.mk ?? (d.tempo ? DISTS.map(x => x[0]).find(k => Math.abs(k - d.tempo.km) < .6) || 10 : null), s0 = d.tempo && Math.abs(d.tempo.km - mk) < .6 ? d.tempo.seg : 0, [h, m, s] = s0 ? [Math.floor(s0 / 3600), Math.floor(s0 % 3600 / 60), Math.round(s0 % 60)] : ['', '', ''], lg = mk > 15; return `<p>Prova ou treino forte dos últimos meses. É dele que saem os seus ritmos.</p><div class="fichas" role="radiogroup" aria-label="Distância do tempo">${[...DISTS].reverse().map(([k, t]) => ficha('mk', k, mk && Math.abs(mk - k) < .6, t)).join('')}</div>${mk ? `<div class="tempoque">${lg ? cx('q-h', h, 'horas') + '<span>h</span>' : ''}${cx('q-m', lg ? m : h ? h * 60 + m : m, 'minutos')}<span>min</span>${cx('q-s', s === '' ? '' : p2(s), 'segundos')}<span>s</span></div><p class="erro" id="q-erro" role="status"></p>` : ''}`; },
    pe: d => d.mk || d.tempo ? ['Pronto', !!d.tempoOk || !!d.tempo && !d.mk] : null
  },
  conta: {
    t: 'Conta do seu jeito',
    c: () => `<form id="c-form"><div class="fala-c"><textarea id="c-t" rows="5" maxlength="600" enterkeyhint="send" aria-label="Conta a sua corrida" placeholder="Quero a maratona de Buenos Aires e uma meia em julho. Corro 20 km por semana, terça, quinta e domingo. Fiz 10 km em 55.">${esc(Q.txt)}</textarea></div><p class="erro" id="c-n" role="status"></p><div class="manda">${botaoVoz()}<button class="cheio">Montar com isso</button></div></form>`,
    pe: () => null
  }
};
function folhaQ(k) {
  Q ??= novoQ(); const vol = Q.vol ?? 20, dias = Q.dias ? [...Q.dias] : diasDe(vol);
  D = {k, prova: Q.prova, km: DISTS.map(x => x[0]).find(x => Math.abs(x - (Q.prova?.km || 42.195)) < .6) || 42.195, solta: !!Q.prova && !existe(Q.prova.data), nomeS: '', dias, longo: dias.includes(Q.longo) ? Q.longo : fimDe(dias), auto: !Q.dias || !!Q.auto, vol, maior: Q.maior ?? maiorDe(vol, dias.length), tempo: Q.tempo};
  if (D.solta && !/^(Maratona|Meia|[\d,]+ km) de \d/.test(Q.prova.nome)) D.nomeS = Q.prova.nome;
  abreFolha(`<div class="f-corpo" id="q-c"></div><div class="f-pe" id="q-pe"></div>`, true); pintaD(); if (k === 'conta') { aquece(); $('#c-t').focus({preventScroll: true}); }
}
function pintaD() { const f = FICHA_Q[D.k], c = $('#q-c'), y = c.scrollTop; c.innerHTML = gruda(topoFolha(f.t) + f.c(D)); c.scrollTop = y; peD(); }
function peD() { const b = FICHA_Q[D.k].pe(D), p = $('#q-pe'); p.hidden = !b; p.innerHTML = b ? `<button class="cheio largo" data-a="qpronto" ${b[1] ? '' : 'disabled'}>${b[0]}</button>` : ''; }
function respondeQ(b) {
  const k = b.dataset.q, x = b.dataset.x;
  if (k === 'data') { D.prova = daLista(existe(x), D.km); D.solta = false; return prontoQ(); }
  if (k === 'km') { D.km = +x; if (D.solta && D.prova) D.prova = {...D.prova, km: D.km, nome: D.nomeS || nomeSolto(D.km, D.prova.data)}; }
  else if (k === 'solta') { if (!D.solta) D.prova = null; D.solta = true; }
  else if (k === 'dia') { const d = +x; D.dias = D.dias.includes(d) ? D.dias.filter(v => v !== d) : [...D.dias, d].sort(); D.auto = false; if (!D.dias.includes(D.longo) || !D.longoDito) D.longo = D.longoDito && D.dias.includes(D.longo) ? D.longo : fimDe(D.dias) ?? 6; }
  else if (k === 'longo') { D.longo = +x; D.longoDito = true; D.auto = false; }
  else if (k === 'mk') { if (D.tempo && Math.abs(D.tempo.km - x) > .6) D.tempo = null; D.mk = +x; D.tempoOk = !!D.tempo; }
  pintaD(); $(`#q-c [data-q="${k}"][data-x="${CSS.escape(x)}"]`)?.focus({preventScroll: true}); if (k === 'mk') $('#q-h,#q-m')?.focus(); if (k === 'solta') $('#q-c').scrollTop = 1e5;
}
/* confirmou: no começo a tela se redesenha. com plano pronto, ele se refaz ali mesmo, com volta */
function prontoQ() {
  const d = D, k = d.k; if (k === 'prova') Q.prova = d.prova;
  if (k === 'dias') { Q.auto = d.auto; Q.dias = d.auto && !Q.edita ? null : d.dias; Q.longo = d.longo; }
  if (k === 'vol') { Q.vol = +$('#d-vol').value; Q.maior = Q.vol ? +$('#d-maior').value : 0; if (Q.auto) { Q.dias = null; Q.longo = null; } Q.zera = true; }
  if (k === 'tempo') Q.tempo = {km: d.mk || d.tempo.km, seg: lerTempo()};
  if (vista === 'quiz') { fecha(); pinta(); } else { montaPlano({prova: 'a prova', dias: 'os dias de corrida', tempo: 'o tempo recente'}[k]); fecha(); }
}
function montaPlano(oque = 'o plano') {
  const c = cfgQ(), v = E.cfg, igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* mudou só a prova, os dias ou o tempo: o que já foi corrido continua valendo */
  if (Q.edita && !Q.acabou && !Q.zera && Q.vol === novoQ().vol) {
    const de = trilhoDe(pl), marca = c.marca && v.marca && c.marca.km === v.marca.km && c.marca.seg === v.marca.seg ? v.marca : c.marca, n = {...v, provas: igual(c.provas.map(p => p.id), v.provas.map(p => p.id)) ? v.provas : c.provas, dias: c.dias, longo: c.longo, marca}; if (c.auto) n.auto = true; else delete n.auto;
    if (igual(n, v)) { if (vista === 'quiz') vai('caminho'); return; } guardaAntes(oque, n, E.feitos); E.cfg = n; calcula(); salva();
    if (vista === 'quiz' || vista === 'caminho') veioDe = de; if (vista === 'quiz') vai('caminho'); else { const y = scrollY; pinta(); scrollTo(0, y); } marcaEnvio(); return avisa('Plano refeito.', 'Desfazer', desfaz);
  }
  if (v) { c.gosto = v.gosto; c.ajuste = v.ajuste || 0; c.fora = [...(v.fora || []).filter(f => f.ate >= hoje), ...c.fora]; }
  const tudo = v && {cfg: v, feitos: E.feitos, passado: E.passado, frente: E.frente, linha: E.linha}, notas = Q.notas;
  Object.assign(E, {cfg: c, feitos: {}, passado: {}, frente: {}, ultima: tudo ? {txt: 'plano novo', em: hoje, tudo} : null, linha: null}); if (notas) anotaIA({lembra: notas, esquece: []}); dia = c.inicio; semSel = -1; desenhoQ = null; cresceu = false; calcula(); salva(); novinho = true; vai('caminho'); marcaEnvio();
  if (tudo) avisa('Plano novo, a partir de hoje.', 'Desfazer', desfaz);
}
