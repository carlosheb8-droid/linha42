/* comeco.js: duas perguntas, uma por tela. Onde a linha acaba e quanto a pessoa corre hoje. Os dias quem escolhe é o plano, e tudo muda depois nas configurações */
let Q = null, D = null, novinho = false;
const existe = d => PROVAS.find(p => p.data === d);
const DISTS = [[42.195, '42 km'], [21.0975, '21 km'], [10, '10 km'], [5, '5 km']], temKm = (p, km) => p.kms.some(k => Math.abs(k - km) < .6), daLista = (p, km = p.kms[0]) => { const k = p.kms.find(x => Math.abs(x - km) < .6) ?? p.kms[0]; return {data: p.data, km: k, nome: nomeDaProva(p, k)}; };
/* Buenos Aires, enquanto der tempo. depois dela, a próxima da lista que ainda deixa treinar */
function provaPadrao(km = 42.195) {
  const da = km > 30 ? 55 : km > 15 ? 48 : 34, l = PROVAS.filter(p => p.data > mais(hoje, da) && temKm(p, km)), p = l.find(p => p.cidade === 'Buenos Aires') || (km < 15 ? l[0] : l.find(p => entre(hoje, p.data) > da * 2) || l[l.length - 1]);
  return p ? daLista(p, km) : km > 30 ? provaPadrao(21.0975) : null;
}
/* a maior corrida de quem não disse: uma vez e meia a média, pra baixo na dúvida */
const maiorDe = (v, n = v < 10 ? 3 : v < 45 ? 4 : v < 70 ? 5 : 6) => v ? lim(Math.round(v / n * 1.5), 2, 24) : 0, fimDe = l => [6, 5].find(d => l.includes(d)) ?? l[l.length - 1];
/* quem já tem plano não responde de novo o que o app sabe */
const volAgora = () => { const i = dentro(hoje); if (i < 2) return E.cfg.vol; const l = pl.semanas.slice(Math.max(0, i - 4), Math.max(1, i)); return l.length ? Math.max(...l.map(w => w.km)) : E.cfg.vol; };
const maiorAgora = () => { const i = dentro(hoje), l = pl.semanas.slice(Math.max(0, i - 4), Math.max(1, i)); return Math.round(Math.max(E.cfg.maior, ...l.map(w => w.longo)) || 0); };
function novoQ() {
  const c = E.cfg; if (!c) return {passo: 0, prova: provaPadrao(), extras: [], fora: [], vol: 20, maior: null, nao: [], quer: null, dias: null, longo: null, tempo: null, txt: ''};
  const a = alvoDe(c), r = c.marca, fim = a.data < hoje, vol = Math.min(100, Math.round(volAgora() / 5) * 5);
  return {passo: 0, edita: true, acabou: fim, prova: fim ? provaPadrao(a.km) || provaPadrao() : {data: a.data, km: a.km, nome: a.nome}, extras: c.provas.filter(p => p.id !== a.id && p.data >= hoje).map(p => ({...p})), fora: [], vol, maior: maiorAgora(), nao: [...(c.nao || [])], quer: c.quer ?? null, dias: c.auto ? null : [...c.dias], longo: c.auto ? null : c.longo, tempo: r ? {km: r.km, seg: r.seg} : null, txt: ''};
}
/* n dias, com os que a pessoa já disse dentro */
function comDias(l, n, longo) { const d = [...l]; for (const x of [...diasPra(SETE, longo)[lim(n, 3, 6)], ...SETE]) if (d.length < Math.max(l.length, lim(n, 3, 6)) && !d.includes(x)) d.push(x); return d.sort(); }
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
  const poda = ds.length && ds.length < 5 && new RegExp(`\\b(?:menos|exceto|tirando|nao (?:posso|consigo|da|corro))(?: \\w+){0,4} (?:${RS})`).test(c);
  /* "menos quarta" é dia que não dá. "terça, quinta e domingo" e "3x por semana" são escolha dela, e o plano obedece */
  if (poda) { r.nao = ds; if (r.n) r.dias = diasPra(SETE.filter(d => !ds.includes(d)), r.longo)[lim(r.n, 3, 7 - ds.length > 5 ? 6 : 7 - ds.length)]; } else if (ds.length >= 3) { if (/\b(?:consigo|posso|da pra|livre|tenho)\b/.test(c) && !r.n) r.nao = SETE.filter(d => !ds.includes(d)); else r.dias = ds.length > 6 ? ds.slice(0, 6) : ds; } else if (r.n) r.dias = comDias(ds, r.n, r.longo);
  /* provas, viagem e tempo, pedaço por pedaço */
  const l = c.split(/[.;\n]|, | (?:e|depois) (?=(?:quero|fiz|meu|minha|corri|corro|vou|viaj|consigo|posso|tenho|um|uma|a|o|ja|treino) ?)/).map((x, i) => ` ${x.trim()} `).filter(x => x.trim().length > 2);
  for (const p of l) {
    const falaP = /\b(meia(?! h)|maratona|prova|sao silvestre|\d{1,2} km)\b/.test(p) || cidDe(p), o = ordem(falaP && !/\b(fiz|corri|corro|faco|meu|minha|semana|tempo|maior|longao|cada|treino)\b/.test(p) ? ' quero correr' + p : p, cx); if (!o) continue;
    if (o.t === 'prova' || o.t === 'troca') r.provas.push(o); else if (o.t === 'viagem' && o.de) r.fora.push({de: o.de, ate: o.ate, motivo: 'viagem', ...(o.corre && {corre: true})});
    else if ((o.t === 'marca' || o.t === 'feito' && o.seg) && o.km >= 1.5) r.tempo = {km: o.km, seg: o.seg};
  }
  const casa = (o, alvo) => { const s = PROVAS.filter(p => p.data > mais(hoje, 20) && (!o.km || p.kms.some(k => Math.abs(k - o.km) < .6)) && (!o.cid || p.cidade === o.cid || p.nome === o.cid) && (o.mes == null || dt(p.data).getMonth() === o.mes) && (!o.l?.length || p.data === o.l[0]) && (!alvo || p.data < alvo.data)), km = p => o.km ? p.kms.find(k => Math.abs(k - o.km) < .6) : alvo ? p.kms.find(k => k < 22) || p.kms[0] : p.kms[0]; if (s.length) { const p = alvo ? s[melhorProva(s.map(q => ({data: q.data, km: km(q), real: true})), alvo)] : s.length === 1 || o.mes != null || o.cid ? s[0] : null; return p && {data: p.data, km: km(p), nome: nomeDaProva(p, km(p))}; } return o.l?.length && o.km ? {data: o.l[0], km: o.km, nome: nomeSolto(o.km, o.l[0])} : null; };
  const pr = [...r.provas].sort((a, b) => (b.km || 42) - (a.km || 42)); if (pr[0]) { r.prova = casa(pr[0]); if (r.prova && !pr[0].km && pr[0].mes == null && !pr[0].l?.length) r.chute = true; if (!r.prova) r.quer = pr[0].km || 42.195; for (const o of pr.slice(1)) { const e = r.prova && casa(o, r.prova); if (e) (r.extras ??= []).push(e); } }
  r.algo = r.prova || r.quer || r.vol != null || r.dias || r.nao || r.tempo || r.maior; return r;
}
/* o que as regras não pegaram, a IA lê. o que ela traz passa pela mesma peneira: prova que existe, data no futuro, número possível */
function juntaIA(r, j) {
  if (!j || typeof j !== 'object') return r; const nr1 = (v, a, b) => typeof v === 'number' && v >= a && v <= b ? v : null, futura = d => ehData(d) && d > mais(hoje, 6) && entre(hoje, d) < 800, dist = k => k == null ? null : Math.abs(k - 42) < .6 ? 42.195 : Math.abs(k - 21) < .6 ? 21.0975 : k;
  const acha = (km, data, nome) => { const p = futura(data) && PROVAS.find(q => q.data === data && (km == null || q.kms.some(k => Math.abs(k - km) < .6))); if (p) { const k = km == null ? p.kms[0] : p.kms.find(x => Math.abs(x - km) < .6); return {data, km: k, nome: nomeDaProva(p, k)}; } return futura(data) && km ? {data, km, nome: curtinho(nome, 40) || nomeSolto(km, data)} : null; };
  const km = dist(nr1(j.prova_km, 3, 100)); if (!r.prova || r.chute) { const p = acha(km, j.prova_data, j.prova_nome); if (p) { r.prova = p; delete r.quer; delete r.chute; } else if (km && !r.quer) r.quer = km; }
  if (r.vol == null) { const v = nr1(j.km_por_semana, 0, 160); if (v != null) r.vol = Math.round(v); else if (j.nao_corre === true) { r.vol = 0; r.maior = 0; } } if (r.maior == null && nr1(j.maior_corrida_km, 1, 60)) r.maior = Math.round(j.maior_corrida_km);
  const lD = l => [...new Set((Array.isArray(l) ? l : []).map(x => DS.indexOf(x)).filter(x => x >= 0))].sort(); if (r.longo == null && DS.includes(j.longao)) r.longo = DS.indexOf(j.longao);
  if (!r.nao && lD(j.dias_que_nao_da).length && lD(j.dias_que_nao_da).length < 5) r.nao = lD(j.dias_que_nao_da);
  if (!r.dias) { const d = lD(j.dias), n = nr1(j.vezes_por_semana, 1, 7); if (d.length > 2 && d.length < 7) r.dias = d; else if (n) r.dias = comDias(d, n, r.longo); }
  if (!r.tempo && nr1(j.tempo_km, 1.5, 100) && nr1(j.tempo_segundos, 200, 60000)) { const v = vdot(j.tempo_km, j.tempo_segundos); if (v > 15 && v < 86) r.tempo = {km: dist(j.tempo_km), seg: Math.round(j.tempo_segundos)}; }
  if (!r.extras && r.prova) { const x = (Array.isArray(j.outras) ? j.outras : []).map(o => acha(dist(nr1(o?.km, 3, 100)), o?.data, o?.nome)).filter(o => o && o.data < r.prova.data); if (x.length) r.extras = x.slice(0, 4); }
  if (!r.fora.length) r.fora = (Array.isArray(j.viagens) ? j.viagens : []).filter(v => ehData(v?.de) && ehData(v?.ate) && v.de <= v.ate && v.ate > hoje && entre(v.de, v.ate) < 90).slice(0, 6).map(v => ({de: v.de < hoje ? hoje : v.de, ate: v.ate, motivo: 'viagem', ...(v.corre && {corre: true})}));
  r.notas = (Array.isArray(j.notas) ? j.notas : []).map(x => curtinho(x, 120)).filter(Boolean).slice(0, 5);
  r.algo = r.prova || r.quer || r.vol != null || r.dias || r.nao || r.tempo || r.maior; return r;
}
let lendo = false;
/* conta tudo de uma vez: o que as regras não pegam, a IA lê. o que ela não disse continua com o que o plano escolheu */
async function leComeco() {
  const e = $('#c-t'), t = e.value.trim(); if (lendo) return; if (!t) return e.focus(); let r = lePerfil(t); Q.txt = t; e.blur(); $('#c-n').textContent = '';
  if (temIA() && (!r.prova || r.chute || r.vol == null || !r.dias && !r.nao || t.length > 150)) {
    const b = $('#c-form .cheio'), quem = Q; lendo = true; b.disabled = true; b.textContent = 'Lendo…';
    try { r = juntaIA(r, await comecoIA(t)); } catch {} lendo = false; if (Q !== quem || !$('#c-form')) return; b.disabled = false; b.textContent = 'Montar com isso';
  }
  if (!r.algo) { $('#c-n').textContent = 'Não peguei. Me diz a prova e quanto você corre por semana.'; return; }
  if (r.prova) Q.prova = r.prova; else if (r.quer) Q.prova = provaPadrao(r.quer) || Q.prova;
  if (r.extras) Q.extras = r.extras; if (r.fora.length) Q.fora = r.fora; if (r.vol != null) { Q.vol = Math.min(r.vol, 160); Q.maior = r.maior ?? null; } else if (r.maior) Q.maior = r.maior;
  if (r.dias) { Q.dias = r.dias; Q.longo = r.longo ?? null; if (r.longo != null && !Q.dias.includes(r.longo)) Q.dias = [...Q.dias, r.longo].sort().slice(-6); if (!Q.dias.includes(Q.longo)) Q.longo = fimDe(Q.dias); } else { if (r.nao) { Q.nao = r.nao; Q.dias = null; } if (r.longo != null) { Q.quer = r.longo; Q.nao = Q.nao.filter(d => d !== r.longo); } }
  if (r.notas?.length) Q.notas = r.notas; if (r.tempo) Q.tempo = r.tempo; Q.contou = true; fecha(); segueQ();
}
/* ---------- o plano, com o que já se sabe ---------- */
function cfgQ() {
  const q = Q, vol = q.vol ?? 20, auto = !q.dias, g = auto && diasPra(SETE.filter(d => !q.nao.includes(d)), q.quer), dias = auto ? [...g[3]] : [...q.dias].sort(), alvo = {id: idNovo(q.prova.data, q.prova.km), nome: q.prova.nome || nomeSolto(q.prova.km, q.prova.data), data: q.prova.data, km: q.prova.km, alvo: true};
  return {inicio: comecaEm(), dias, longo: auto ? g.longo : dias.includes(q.longo) ? q.longo : fimDe(dias), vol, maior: vol ? Math.min(q.maior ?? maiorDe(vol, auto ? undefined : dias.length), Math.max(vol, 3)) : 0, marca: q.tempo ? {...q.tempo} : null, provas: [...q.extras.filter(p => p.data < alvo.data && p.data > hoje).map(p => ({nome: p.nome, data: p.data, km: p.km, id: p.id || idNovo(p.data, p.km), ...(p.modo && {modo: p.modo})})), alvo], fora: q.fora, trocas: [], extra: {}, ajustes: {}, ...(auto && {auto: true, nao: [...q.nao], ...(q.quer != null && {quer: q.quer})})};
}
/* arrastando a régua, cada valor é calculado uma vez só */
let jaVi = new Map();
function previa() {
  if (!Q.prova || Q.prova.data <= mais(hoje, 6)) return null; const c = cfgQ(), k = JSON.stringify(c); if (jaVi.size > 60) jaVi = new Map();
  try { if (!jaVi.has(k)) jaVi.set(k, agora(c, {}, hoje)); return jaVi.get(k); } catch { return null; }
}
let desenhoQ = null;
/* a linha no alto acompanha a régua. o título, o recado e o texto dos dias têm lugar fixo: nada pula enquanto o dedo anda */
function mexeLinhaQ(solto) {
  const el = $('#c-linha'), p = previa(); if (!el || !p) return; const B = trilhoDe(p), o = {alt: lim((innerHeight - 420) * .46, 52, 170) | 0};
  $('#q-da').textContent = {folga: 'Dá tempo com folga.', certo: 'Dá tempo.', apertado: 'Dá, mas é apertado.', nao: 'É pouco tempo pra essa prova.'}[p.nivel]; $('#q-ds').textContent = quantasTxt(p);
  if (solto) { cancelAnimationFrame(el.quadro); desenha(el, B, B, 1, o); rotulos(el, B, o); } else anima(el, desenhoQ || vazio(B), B, o, 600); desenhoQ = B;
}
const semanasAte = d => { const n = Math.max(1, Math.ceil(entre(hoje, d) / 7)); return `${n} ${n > 1 ? 'semanas' : 'semana'}`; }, tituloQ = p => `${semanasAte(p.data)}<br>até ${esc(ate(p))}`;
/* quantos dias, sem dizer quais: quem quiser saber vê no plano */
const VEZES = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis'], quantasTxt = p => { const n = p.corre.dias.length, l = p.corre.entra, f = l.length ? l[l.length - 1].n : n; return Q.dias ? `Nos dias que você disse: ${lista(Q.dias.map(d => DIAC[d]))}.` : `O plano escolhe os dias. ${f > n ? `Começa com ${VEZES[n]} por semana e vai até ${VEZES[f]}.` : `São ${VEZES[n]} por semana.`}`; };
const ficha = (k, v, sim, t) => `<button role="radio" aria-checked="${!!sim}" data-q="${k}" data-x="${esc(v)}">${esc(t)}</button>`;
const cx = (id, v, t) => `<input id="${id}" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${v}" aria-label="${t}" placeholder="00">`;
const volTxt = v => v ? `<span class="grande">${v}</span> km por semana${v >= 100 ? ' ou mais' : ''}` : '<span class="grande zero">Ainda não corro</span>', maiorTxt = v => `<span class="grande">${v}</span> km`;
/* como fica a semana com estes dias, na frente da pessoa, antes de confirmar */
function ficaTxt(d) {
  if (Q.dias && !d.mexeu) return `Você corre ${lista(Q.dias.map(i => DIAS[i]))}. Mudou aqui, o plano escolhe entre os que sobram.`;
  const {quer, ...c} = E.cfg || cfgQ(), n = {...c, auto: true, nao: d.nao, ...(d.quer != null && !d.nao.includes(d.quer) && {quer: d.quer})}; let p; try { p = agora(n, E.feitos, hoje, E.passado); } catch { return ''; }
  return correTxt(p);
}
const correTxt = p => `Corre ${lista(p.corre.dias.map(i => DIAS[i]))}, com o longão ${noDia(p.corre.longo)}. ${entraTxt(p)}`.trim();
const diasTxt = l => maiuscula(lista(l.map(d => DIAC[d]))), noDia = d => `${d > 4 ? 'no' : 'na'} ${DIAS[d]}`, tempoTxt = t => `${nomeKm(t.km).replace('maratona', '42 km').replace('meia', '21 km')} em ${tempoC(t.seg)}`;
function lerTempo(p = 'q') { const v = i => { const e = $(`#${p}-${i}`); return e ? parseInt(e.value, 10) || 0 : 0; }; return v('h') * 3600 + v('m') * 60 + v('s'); }
const regua = (id, v, a, b, passo, nome) => `<input type="range" id="${id}" min="${a}" max="${b}" step="${passo}" value="${v}" aria-label="${nome}">`;
/* ---------- as provas numa linha de trem. cada uma é uma estação, e a escolhida é onde a linha acaba.
   tocar só escolhe: a lista não fecha nem muda de lugar, e dá pra tocar em outra quantas vezes quiser ---------- */
/* no caminho só entra o que vem antes da prova principal e ainda não está lá */
const provasDe = km => PROVAS.filter(p => p.data > mais(hoje, 20) && temKm(p, km) && (D?.k !== 'outra' || p.data < pl.alvo.data && !E.cfg.provas.some(q => q.data === p.data))), distDe = p => DISTS.map(x => x[0]).find(k => Math.abs(k - (p?.km || 42.195)) < .6) || 42.195, quemP = () => /^(prova|outra)$/.test(D?.k) ? D : Q;
const foraLista = o => o.prova && !provasDe(o.km).some(p => p.data === o.prova.data), semNome = n => /^(Maratona|Meia|[\d,]+ km) de \d/.test(n);
const distQ = km => `<div class="dist" role="radiogroup" aria-label="Distância">${DISTS.map(([k, t]) => `<button role="radio" aria-checked="${Math.abs(k - km) < .6}" data-q="km" data-x="${k}">${t}</button>`).join('')}</div>`;
const viaQ = km => `<div class="via" role="radiogroup" aria-label="Prova"><i class="via-t"></i>${provasDe(km).map(p => `<button role="radio" aria-checked="false" data-q="data" data-x="${p.data}"><i></i><span><b>${esc(curtaP(p))}</b><small>${porExtenso(p.data)}</small></span><em>${semanasAte(p.data)}</em></button>`).join('')}<label class="outra"><i></i><span><b>Outra data</b><small>Escolhe o dia</small></span><em></em><input type="date" id="q-data" aria-label="Outra data" min="${mais(hoje, 7)}" max="${mais(hoje, 700)}"></label></div>`;
/* acende a estação escolhida e leva a linha até ela, sem redesenhar a lista */
function marcaVia(leva) {
  const v = $('.via'), o = quemP(); if (!v || !o) return; const solta = foraLista(o), l = $('.outra', v), dt1 = $('input', l); let alvo = solta ? l : null;
  for (const b of $$('[role=radio]', v)) { const sim = !solta && b.dataset.x === o.prova?.data; b.setAttribute('aria-checked', sim); if (sim) alvo = b; }
  l.classList.toggle('sim', !!solta); $('b', l).textContent = solta && !semNome(o.prova.nome) ? o.prova.nome : 'Outra data'; $('small', l).textContent = solta ? `${porExtenso(o.prova.data)} de ${o.prova.data.slice(0, 4)}` : 'Escolhe o dia'; $('em', l).textContent = solta ? semanasAte(o.prova.data) : ''; if (solta && dt1.value !== o.prova.data) dt1.value = o.prova.data;
  v.style.setProperty('--vai', (alvo ? alvo.offsetTop + alvo.offsetHeight / 2 : 0) + 'px');
  if (leva && alvo) { const c = $('#q-c'), r = alvo.getBoundingClientRect(); if (c) c.scrollTop = 0; else scrollTo(0, 0); const alto = c ? c.getBoundingClientRect().bottom : innerHeight - ($('.pe')?.offsetHeight || 0), q = alvo.getBoundingClientRect().bottom + 10 - alto; if (q > 0) (c || window).scrollBy(0, q); }
}
function poeProva(p) { const o = quemP(); if (!p) return; o.prova = p; marcaVia(); if (o === D) peD(); else $('.pe .cheio').disabled = false; }
/* trocou a distância: fica na mesma prova se ela também tem essa, senão vai pra de Buenos Aires ou a próxima */
function trocaKm(k) {
  const o = quemP(), a = o.prova, l = provasDe(k), fica = a && l.find(p => p.data === a.data), p = !fica && !(a && foraLista(o)) && o.k !== 'outra' && provaPadrao(k); if (Math.abs(o.km - k) < .6) return;
  o.prova = fica ? daLista(fica, k) : a && foraLista(o) ? {...a, km: k, nome: semNome(a.nome) ? nomeSolto(k, a.data) : a.nome} : p && Math.abs(p.km - k) < .6 ? p : null; o.km = k;
  for (const b of $$('.dist [data-x]')) b.setAttribute('aria-checked', Math.abs(+b.dataset.x - k) < .6); $('.via').outerHTML = gruda(viaQ(k)); marcaVia(true); if (o === D) peD(); else $('.pe .cheio').disabled = !o.prova;
}
/* ---------- tela 1: qual é a prova. tela 2: quanto corre hoje, com o plano se desenhando ---------- */
function vQuiz() {
  const q = Q, volta = `<button class="volta" data-a="volta" aria-label="Voltar">${VOLTA}</button>`; q.km ??= distDe(q.prova);
  if (!q.passo || !q.prova) return `<header class="campo quiz conta-q via-topo">${volta}<h1>${q.edita ? 'Qual é a próxima?' : 'Qual é a prova?'}</h1>${distQ(q.km)}</header><section class="papel via-p">${viaQ(q.km)}</section>
  <div class="pe"><button class="cheio largo" data-a="qsegue"${q.prova ? '' : ' disabled'}>Continuar</button>${q.edita ? '' : '<button class="texto meio" data-a="qmuda" data-x="conta">Prefiro contar escrevendo</button>'}</div>`;
  const sei = [q.tempo && q.contou && `Seu tempo: ${tempoTxt(q.tempo)}.`, q.extras.length && `Antes tem ${lista(q.extras.map(p => esc(p.nome)))}.`, q.fora.length && `Já contei ${q.fora.length > 1 ? 'as viagens' : 'a viagem'}: ${lista(q.fora.map(f => faixa(f.de, f.ate).toLowerCase()))}.`, q.contou && q.nao.length && !q.dias && `Sem corrida ${lista(q.nao.map(noDia))}.`].filter(Boolean).join(' ');
  return `${volta}<header class="campo quiz conta-q ate-q"><h1>${tituloQ(q.prova)}</h1><p class="da" id="q-da"></p><div class="trilho" id="c-linha" aria-hidden="true"></div></header>
  <section class="papel quiz2"><h2 class="um">Quanto você corre hoje?</h2><p class="numero" id="q-vt">${volTxt(q.vol)}</p>${regua('q-vol', Math.min(100, Math.round(q.vol / 5) * 5), 0, 100, 5, 'Quilômetros por semana')}<p class="mudo ds" id="q-ds"></p>${sei ? `<p class="mudo">${sei}</p>` : ''}</section>
  <div class="pe"><button class="cheio largo" data-a="qmonta">${q.edita ? 'Refazer o plano' : 'Ver meu plano'}</button></div>`;
}
function segueQ() { if (!Q.prova) return; Q.passo = 1; desenhoQ = null; history.pushState(null, '', location.href); pinta(); scrollTo(0, 0); }
const voltaQ = () => { if (vista !== 'quiz' || !Q?.passo) return false; Q.passo = 0; pinta(); marcaVia(true); return true; };
/* ---------- as folhas: cada uma muda uma coisa só, aqui e nas configurações ---------- */
const FICHA_Q = {
  prova: {
    t: 'Qual é a prova?',
    c: d => distQ(d.km) + viaQ(d.km),
    pe: d => [d.prova && !(d.prova.data === d.era.data && Math.abs(d.prova.km - d.era.km) < .6) ? 'Trocar pra essa' : 'Pronto', !!d.prova]
  },
  outra: {
    t: 'Uma prova no caminho',
    c: d => distQ(d.km) + viaQ(d.km),
    pe: d => ['Pôr no caminho', !!d.prova]
  },
  nao: {
    t: 'Que dia não dá?',
    c: d => { const f = [5, 6].filter(i => !d.nao.includes(i)); return `<div class="sete nao" role="group" aria-label="Dias que não dá">${DIAC.map((n, i) => `<button aria-pressed="${d.nao.includes(i)}" data-q="nao" data-x="${i}" aria-label="${DIAS[i]} não dá">${n}</button>`).join('')}</div><p id="d-fica">${ficaTxt(d)}</p>${f.length > 1 ? `<div><p class="rotulo">Longão no</p><div class="fichas" role="radiogroup" aria-label="Dia do longão">${f.map(i => ficha('quer', i, (d.quer ?? 6) === i, DIAS[i])).join('')}</div></div>` : ''}`; },
    pe: () => ['Pronto', true]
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
  Q ??= novoQ(); const vol = Q.vol ?? 20;
  /* quem ditou os dias vê os outros como dias que não dá. mexeu aqui, a escolha volta pro plano */
  D = {k, prova: Q.prova, era: Q.prova, km: distDe(Q.prova), nao: Q.dias ? SETE.filter(d => !Q.dias.includes(d)) : [...Q.nao], quer: Q.dias ? ([5, 6].includes(Q.longo) ? Q.longo : null) : Q.quer, mexeu: false, vol, maior: Q.maior ?? maiorDe(vol), tempo: Q.tempo};
  if (k === 'outra') { D.prova = null; D.km = pl.alvo.km > 22 ? 21.0975 : pl.alvo.km > 11 ? 10 : 5; }
  abreFolha(`<div class="f-corpo" id="q-c"></div><div class="f-pe" id="q-pe"></div>`, true); pintaD(); if (/^(prova|outra)$/.test(k)) marcaVia(true); if (k === 'conta') { aquece(); $('#c-t').focus({preventScroll: true}); }
}
function pintaD() { const f = FICHA_Q[D.k], c = $('#q-c'), y = c.scrollTop; c.innerHTML = gruda(topoFolha(f.t) + f.c(D)); c.scrollTop = y; peD(); }
function peD() { const b = FICHA_Q[D.k].pe(D), p = $('#q-pe'); p.hidden = !b; p.innerHTML = b ? `<button class="cheio largo" data-a="qpronto" ${b[1] ? '' : 'disabled'}>${b[0]}</button>` : ''; }
function respondeQ(b) {
  const k = b.dataset.q, x = b.dataset.x;
  if (k === 'data') return poeProva(daLista(existe(x), quemP().km));
  if (k === 'km') return trocaKm(+x);
  if (k === 'nao') { const d = +x, tem = D.nao.includes(d); if (!tem && D.nao.length > 3) { $('#d-fica').textContent = 'O plano precisa de três dias por semana. Solta um dos outros primeiro.'; return; } D.nao = tem ? D.nao.filter(v => v !== d) : [...D.nao, d].sort(); D.mexeu = true; }
  else if (k === 'quer') { D.quer = +x; D.mexeu = true; }
  else if (k === 'mk') { if (D.tempo && Math.abs(D.tempo.km - x) > .6) D.tempo = null; D.mk = +x; D.tempoOk = !!D.tempo; }
  pintaD(); $(`#q-c [data-q="${k}"][data-x="${CSS.escape(x)}"]`)?.focus({preventScroll: true}); if (k === 'mk') $('#q-h,#q-m')?.focus();
}
/* confirmou: no começo a tela se redesenha. com plano pronto, ele se refaz ali mesmo, com volta */
function prontoQ() {
  const d = D, k = d.k; if (k === 'outra') return poeOutra(d.prova); if (k === 'prova') Q.prova = d.prova;
  if (k === 'nao' && d.mexeu) { Q.dias = null; Q.longo = null; Q.nao = d.nao; Q.quer = d.nao.includes(d.quer) ? null : d.quer; }
  if (k === 'vol') { Q.vol = +$('#d-vol').value; Q.maior = Q.vol ? +$('#d-maior').value : 0; Q.zera = true; }
  if (k === 'tempo') Q.tempo = {km: d.mk || d.tempo.km, seg: lerTempo()};
  if (vista === 'quiz') { fecha(); pinta(); } else { montaPlano({prova: 'a prova', nao: 'os dias que não dá', tempo: 'o tempo recente'}[k]); fecha(); }
}
/* mais uma prova: o motor decide se dá pra correr valendo ou se é treino, e diz */
function poeOutra(p) {
  const r = aplica([{t: 'prova', km: p.km, l: [p.data]}], {hoje, cfg: E.cfg, feitos: E.feitos, pl}), de = trilhoDe(pl); if (!r.mexeu) return avisa(r.falas[0] || 'Essa não coube.');
  fecha(); troca(r, `${p.nome} no caminho`, null, false); if (vista === 'caminho') veioDe = de; semSel = -1; pinta(); scrollTo(0, 0); marcaEnvio(); const q = pl.provas.find(x => x.data === p.data);
  avisa(r.falas[0] || `${nomeRot(p)}, ${porExtenso(p.data)}, entrou${q && modoDa(q, pl.alvo) === 'treino' ? ' como treino, porque fica perto da principal' : ' no caminho'}.`, 'Desfazer', desfaz);
}
function montaPlano(oque = 'o plano') {
  const c = cfgQ(), v = E.cfg, igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* mudou só a prova, os dias ou o tempo: o que já foi corrido continua valendo */
  if (Q.edita && !Q.acabou && !Q.zera && Q.vol === novoQ().vol) {
    const de = trilhoDe(pl), marca = c.marca && v.marca && c.marca.km === v.marca.km && c.marca.seg === v.marca.seg ? v.marca : c.marca, n = {...v, provas: igual(c.provas.map(p => p.id), v.provas.map(p => p.id)) ? v.provas : c.provas, marca};
    if (c.auto) { n.auto = true; n.nao = c.nao; if (c.quer == null) delete n.quer; else n.quer = c.quer; }
    if (igual(n, v)) { if (vista === 'quiz') vai('caminho'); return; } guardaAntes(oque, n, E.feitos); E.cfg = n; calcula(); salva();
    if (vista === 'quiz' || vista === 'caminho') veioDe = de; if (vista === 'quiz') vai('caminho'); else { const y = scrollY; pinta(); scrollTo(0, y); } marcaEnvio(); return avisa('Plano refeito.', 'Desfazer', desfaz);
  }
  if (v) { c.gosto = v.gosto; c.ajuste = v.ajuste || 0; c.fora = [...(v.fora || []).filter(f => f.ate >= hoje), ...c.fora]; }
  const tudo = v && {cfg: v, feitos: E.feitos, passado: E.passado, frente: E.frente, linha: E.linha}, notas = Q.notas;
  Object.assign(E, {cfg: c, feitos: {}, passado: {}, frente: {}, ultima: tudo ? {txt: 'plano novo', em: hoje, tudo} : null, linha: null}); if (notas) anotaIA({lembra: notas, esquece: []}); dia = c.inicio; semSel = -1; desenhoQ = null; cresceu = false; calcula(); salva(); novinho = true; vai('caminho'); marcaEnvio();
  if (tudo) avisa('Plano novo, a partir de hoje.', 'Desfazer', desfaz);
}
