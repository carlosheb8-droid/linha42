/* conversa.js: a conversa com o treinador. O que é simples o app resolve na hora, pelas regras dele, até sem internet. O resto vai pra IA.
   O que muda um dia já vale, com volta. O que mexe no plano inteiro mostra o antes e o depois, e espera o sim */
let M = null, PP = null, indoIA = null;
const topoFolha = t => `<div class="f-topo"><h2 id="f-h" tabindex="-1">${t}</h2><button class="fecha" data-a="fecha" aria-label="Fechar">${XIS}</button></div>`;
function abreFolha(h, curta) { const f = $('#folha'); f.classList.toggle('curta', !!curta); f.innerHTML = h; if (!f.open) f.showModal(); f.scrollTop = 0; f.tabIndex = -1; f.focus({preventScroll: true}); }
function fecha() { calaVoz(); indoIA?.abort(); indoIA = null; const f = $('#folha'); if (f.open) f.close(); M = null; T = null; document.activeElement?.blur?.(); }

/* ---------- voz ---------- */
const Voz = window.SpeechRecognition || window.webkitSpeechRecognition, temVoz = () => !!Voz && !(ios && instalado) && !vozRuim;
let vozRuim = false, ouvindo = null;
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/></svg>';
const botaoVoz = () => temVoz() ? `<button type="button" class="mic" data-a="ouve" aria-label="Falar">${MIC}</button>` : '';
function calaVoz() { try { ouvindo?.abort(); } catch {} ouvindo = null; $$('.mic').forEach(b => b.classList.remove('on')); }
/* ouve, escreve o que entendeu e já manda */
function ouve(campo, pronto) {
  if (ouvindo) { try { ouvindo.stop(); } catch {} return; }
  let v; try { v = new Voz(); } catch { vozRuim = true; return campo.focus(); }
  const antes = campo.value; let veio = '';
  Object.assign(v, {lang: 'pt-BR', interimResults: true, continuous: false, maxAlternatives: 1});
  v.onresult = e => { veio = [...e.results].map(r => r[0].transcript).join(' ').trim(); campo.value = veio; };
  v.onerror = e => { if (/not-allowed|service|language/.test(e.error)) { vozRuim = true; $$('.mic').forEach(b => { b.hidden = true; }); campo.placeholder = 'Usa o microfone do teclado'; campo.focus(); } };
  v.onend = () => { if (ouvindo !== v) return; ouvindo = null; $$('.mic').forEach(b => b.classList.remove('on')); if (veio) pronto(); else if (!campo.value) campo.value = antes; };
  try { v.start(); ouvindo = v; campo.value = ''; campo.placeholder = 'Ouvindo…'; $$('.mic').forEach(b => b.classList.add('on')); } catch { vozRuim = true; campo.focus(); }
}

/* ---------- a folha da conversa ---------- */
const lePapo = () => PP ??= le(PAPO, []).filter(m => m && typeof m.t === 'string' && ehData(m.d) && entre(m.d, hoje) < 6).slice(-30);
const guardaPapo = () => grava(PAPO, PP.filter(m => m.t && !m.solta).slice(-30).map(m => ({q: m.q, t: m.t, d: m.d, ...(m.o && {o: m.o})})));
const ENVIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.500V5M5.500 11L12 4.500l6.500 6.500"/></svg>', PARA_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.500"/></svg>', PENSA = '<div class="pensa" role="status" aria-label="Pensando"><i></i><i></i><i></i><i></i></div>';
/* o que faz sentido dizer agora, olhando o dia e o plano */
function sugestoes() {
  const d = vista === 'hoje' && dia >= hoje ? dia : hoje, x = pl.dias[d], l = [], q = d === hoje ? '' : ` ${/^(hoje|amanhã)$/.test(quando(d)) ? quando(d) : 'na ' + quando(d)}`.replace(/na (sábado|domingo)/, 'no $1'), aberto = x && !x.foi && !x.perdeu && !E.feitos[d] && x.tipo !== 'prova', fez = naViagem().length;
  if (vista !== 'caminho' && aberto) l.push(`Só tenho 30 min${q}`, d === hoje ? 'Tô morto hoje' : `Pega leve${q}`, `Monta um treino diferente${q || ' pra hoje'}`, x.pecas || ehForte(x) && x.tipo !== 'longo' ? `Troca por um leve${q}` : `Quero tiro de 400${q}`, d === hoje ? 'Hoje não dá' : `Passa pra ${DIAS[(dsem(d) + 1) % 7]}`);
  l.push(...(fez > 1 ? ['Como foi a minha semana?'] : []), 'O que mais importa nesta semana?', 'Tô no caminho pra prova?');
  return [...new Set([...l, ...exemplos(E.cfg, pl)])].slice(0, 6);
}
/* a primeira frase dele olha o dia. sai daqui mesmo, sem esperar ninguém */
function abertura() {
  const x = pl.dias[hoje], f = E.feitos[hoje], am = pl.dias[mais(hoje, 1)], minusc = t => t.replace(/^L/, 'l'), corre = y => y && !y.foi && !y.perdeu;
  if (hoje > pl.alvo.data) return 'A prova já foi. Quer falar dela, ou pensar na próxima?';
  if (f?.km) return `Hoje você correu ${num(f.km)} km. Quer saber o que eu achei, ou mexer no que vem?`;
  if (corre(x) && !f) return x.tipo === 'prova' ? 'É hoje. Quer repassar alguma coisa antes da largada?' : `Hoje tem ${minusc(titulo(x))}${resumo(x).t ? `, ${resumo(x).t.replace(/^\d+(,\d)? km ao todo, /, '')}` : ''}. Se o dia mudou, me conta que eu ajusto.`;
  return `Hoje é folga${corre(am) ? `, e amanhã tem ${minusc(titulo(am))}` : ''}. Quer mudar alguma coisa ou tirar uma dúvida?`;
}
const fichasEx = l => `<div class="ex">${l.map(f => `<button data-a="ex" data-t="${esc(f)}">${esc(f)}</button>`).join('')}</div>`;
const falaP = t => t.split(/\n+/).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('');
const falaH = m => m.q === 'eu' ? `<p class="meu">${esc(m.t)}</p>` : `<div class="dele">${m.pensa && !m.t ? PENSA : ''}${m.t ? falaP(m.t) : ''}${m.v ? `<div class="cartoes">${m.v}</div>` : ''}${m.abre ? `<button class="vazio largo" data-a="abretela" data-x="${m.abre}">${TELAS_IA[m.abre]}</button>` : ''}${m.nota ? `<p class="miudo">${esc(m.nota)}</p>` : ''}${m.falhou ? '<button class="texto" data-a="denovo">Tentar de novo</button>' : ''}${m.sugere?.length ? fichasEx(m.sugere) : ''}</div>`;
function folhaMudar(txt = '', roda) {
  M = null; lePapo(); const u = E.ultima;
  abreFolha(`<div class="f-topo papo-t"><div><h2 id="f-h" tabindex="-1">Treinador</h2><p>IA com o seu plano aberto</p></div><button class="fecha" data-a="fecha" aria-label="Fechar">${XIS}</button></div><div class="f-corpo papo" id="papo" role="log" aria-live="polite">${PP.map(m => falaH({...m, v: '', sugere: null})).join('')}</div><form class="f-pe papo-pe" id="f-form"><textarea id="f-t" rows="1" maxlength="600" enterkeyhint="send" placeholder="Fala ou escreve" aria-label="Mensagem pro treinador">${esc(txt)}</textarea>${botaoVoz()}<button class="manda-b" aria-label="Mandar">${ENVIA}</button></form>`);
  aquece();
  if (!roda) poe({q: 'ele', t: abertura(), solta: 1, sugere: sugestoes(), ...(u && {mudou: 1, v: `<p class="miudo">Última mudança: ${esc(u.fala ? `“${u.txt}”` : u.txt)}. <button class="link" data-a="desfaz">Desfazer</button></p>`})});
  desce(true); cresceT(); if (roda) manda(txt, true); else $('#f-t').focus({preventScroll: true});
}
/* cada fala entra no fim, e só a que mudou é redesenhada */
function poe(m) { m = {d: hoje, ...m}; PP.push(m); const p = $('#papo'); if (p) { $$('.dele>.ex', p).forEach(x => x.remove()); p.insertAdjacentHTML('beforeend', gruda(falaH(m))); m.el = p.lastElementChild; } desce(); return m; }
function refaz(m) { if (!m.el?.isConnected) return; const n = document.createElement('div'); n.innerHTML = gruda(falaH(m)); m.el.replaceWith(m.el = n.firstElementChild); desce(); }
function desce(ja) { const p = $('#papo'); if (p && (ja || p.scrollHeight - p.scrollTop - p.clientHeight < 420)) p.scrollTo({top: p.scrollHeight, behavior: ja || parado ? 'auto' : 'smooth'}); }
/* cartão mais alto que a tela: para no começo da fala, sem esconder o que mudou */
function mostraCartao(m) { const p = $('#papo'); if (!p || !m.el) return; const t = m.el.offsetTop - p.offsetTop - 12, fundo = p.scrollHeight - p.clientHeight; p.scrollTo({top: Math.min(t, fundo), behavior: parado ? 'auto' : 'smooth'}); }
function cresceT() { const t = $('#f-t'); if (!t || !$('#papo')) return; t.style.height = 'auto'; t.style.height = Math.min(132, t.scrollHeight) + 'px'; }
function botaoManda() { const b = $('.manda-b'); if (b) { b.innerHTML = indoIA ? PARA_I : ENVIA; b.setAttribute('aria-label', indoIA ? 'Parar' : 'Mandar'); } }
const contexto = () => ({hoje, cfg: E.cfg, pl, dia: vista === 'hoje' && dia >= hoje ? dia : hoje});
/* o que a pessoa escreve é com a IA. só três coisas não esperam por ela: sinal de alarme, toque num botão daqui, e frase curta que só tem uma leitura.
   regra que adivinha erra feio: "esquece a meia" já virou "quero uma meia" */
const QDO = '(?: hoje| amanha| (?:na |no )?(?:segunda|terca|quarta|quinta|sexta|sabado|domingo))?', NA_HORA = [
  `(?:hoje )?(?:eu )?(?:so )?(?:tenho|consigo|da)(?: so)? (?:uns )?\\d{2,3} ?(?:min|minutos)${QDO}`, `(?:hoje )?nao (?:da|vai dar|rola|vou correr|vou conseguir|consigo correr)${QDO}`,
  `(?:hoje )?(?:eu )?(?:to|estou) (?:muito )?(?:mort|cansad|quebrad|acabad|exaust)[oa]${QDO}`, `(?:pega|pegar|vou pegar|troca por um) leve${QDO}`, `(?:hoje )?vou (?:de|na) esteira${QDO}`,
  `quero (?:\\d{1,2} )?tiros? de \\d{3,4}(?: ?m(?:etros)?)?${QDO}`, '(?:corri|fiz) \\d{1,2}(?:[.,]\\d)?(?: ?km)?(?: hoje| ontem)?(?: em .{2,14})?(?: hoje| ontem)?', 'passa (?:o (?:treino )?de hoje )?pra (?:amanha|segunda|terca|quarta|quinta|sexta|sabado|domingo)',
  'desfaz|desfazer|volta como (?:estava|era|tava)', '(?:to|estou) com (?:febre|gripe|covid|dengue)|(?:to|estou) gripad[oa]|(?:(?:to|estou) com )?dor (?:no|na) \\w+'].map(r => new RegExp(`^(?:${r})$`));
function caminhoDe(t, ordens, toque) {
  if (ordens.some(o => o.t === 'alarme')) return 'regra'; if (!temIA()) return 'regra';
  if (toque) return ordens.length && !ordens.every(o => /^(perg|fala|meta)$/.test(o.t)) ? 'regra' : 'ia';
  const c = semAc(t).toLowerCase().replace(/[^a-z0-9.,: ]/g, ' ').replace(/[.,: ]+$/, '').replace(/\s+/g, ' ').trim(); return ordens.length && NA_HORA.some(r => r.test(c)) ? 'regra' : 'ia';
}
function manda(txt, toque) {
  if (indoIA) { indoIA.abort(); return; }
  const c = $('#f-t'), t = String(txt ?? c.value).trim(); if (!t) return c.focus(); c.value = ''; cresceT();
  solta(); const antes = PP.filter(m => m.t && !m.solta).slice(-10); poe({q: 'eu', t}); guardaPapo();
  const lemb = /^(?:lembr[ae]|anot[ae]|guard[ae]|grava|n[ãa]o esquece)(?: a[ií])?(?: de)?(?: que|:)\s+(.{4,})$/i.exec(t);
  if (lemb && !temIA()) { anotaIA({lembra: [curtinho(maiuscula(lemb[1]), 120)], esquece: []}); poe({q: 'ele', t: 'Guardado.'}); return guardaPapo(); }
  const ordens = lemb ? [] : leFrase(t, contexto());
  return caminhoDe(t, ordens, toque) === 'ia' ? pelaIA(t, ordens, antes) : pelaRegra(t, ordens);
}
/* a mudança que ficou esperando o sim perde a vez quando a conversa segue */
function solta() { if (M?.m && M.pende) { M.m.v = M.m.v.replace(/<div class="dupla">[\s\S]*$/, '<p class="miudo">Ficou como estava.</p>'); refaz(M.m); } M = null; }
const passadoDe = r => r.feitos[hoje] && !(hoje in E.passado) ? {...E.passado, [hoje]: pl.dias[hoje] || null} : E.passado;
function pelaRegra(t, ordens, nota = '') {
  if (!ordens.length) { poe({q: 'ele', t: temIA() ? 'Essa eu não peguei. Fala de outro jeito?' : 'Sem internet eu só entendo o que é direto, tipo:', sugere: sugestoes().slice(0, 5)}); return guardaPapo(); }
  const m = poe({q: 'ele', t: '', nota}); M = {txt: t, ordens, esc: {}, m, regra: true}; resolve();
}
async function pelaIA(t, ordens, antes) {
  const c = indoIA = new AbortController(), m = poe({q: 'ele', t: '', pensa: 1}); botaoManda();
  try {
    /* o que o app já sabe calcular sobre a pergunta vai junto, pra ela não chutar */
    const conta = contaDe(t, ordens), cuidado = cuidadoDe(ordens);
    const r = await treinador(t, antes, {signal: c.signal, conta, cuidado, aoTexto: x => { if (x && x !== m.t) { m.t = x; refaz(m); } }});
    if (c.signal.aborted) return; indoIA = null; m.pensa = 0; m.t = r.fala; m.sugere = r.sugere; m.abre = r.abre; if (r.brutas.length && (r.ordens.length || r.lembra.length)) m.o = r.brutas; anotaIA(r);
    const nota = [...r.notas, ...r.lembra.map(x => `Guardei: ${x}.`)].join(' '); if (nota) m.nota = nota;
    if (r.ordens.length) { M = {txt: t, ordens: r.ordens, esc: {}, m, pediu: r.pediu, regra: !r.fala}; resolve(); } else refaz(m);
  } catch (e) {
    if (e.code === 'parou') { if (!$('#papo')) { PP.splice(PP.indexOf(m), 1); return guardaPapo(); } m.pensa = 0; m.t ||= 'Parei.'; m.solta = 1; }
    else if (ordens.length && !ordens.every(o => o.t === 'fala')) { indoIA = null; m.pensa = 0; m.t = ''; m.nota = `${(FALHA_IA[e.code] || FALHA_IA.erro).split('. ')[0]}. Pelas regras do app, entendi assim. Confere antes.`; M = {txt: t, ordens, esc: {}, m, regra: true, pediu: false}; resolve(); return; }
    else { m.pensa = 0; m.t = FALHA_IA[e.code] || FALHA_IA.erro; m.falhou = e.code !== 'chave'; m.solta = 1; m.de = t; }
    refaz(m);
  } finally { if (indoIA === c) indoIA = null; botaoManda(); if (PP) guardaPapo(); }
}
/* o que mudou de um plano pro outro nas próximas três semanas, dia por dia */
const cara = x => !x || x.foi || x.perdeu ? '' : JSON.stringify([titulo(x), x.passos, x.onde || '', x.tempo || 0]);
const diasQueMudam = (a, b) => Array.from({length: 22}, (_, i) => mais(hoje, i)).filter(d => cara(a.dias[d]) !== cara(b.dias[d]));
const cartaoDia = (d, P = pl, f = E.feitos) => { const x = P.dias[d], corre = x && !x.foi && !x.perdeu && !f[d]?.nao, r = corre && comAlvo(x, resumo(x)); return `<button class="cartao" data-a="verdia" data-d="${d}"><small>${maiuscula(quando(d))}${entre(hoje, d) > 6 ? `, ${curto(d)}` : ''}</small><b>${esc(corre ? titulo(x) : 'Folga')}</b>${r ? `<span>${esc(maiuscula([r.sub, r.t].filter(Boolean).join('. ').replace(/\. ([a-zà-ú])/g, (_, a) => '. ' + a.toUpperCase())))}</span>` : ''}${corre && x.passos.length > 1 ? perfil(x) : ''}</button>`; };
/* o que mudou no treino do dia, em uma frase */
function dizAjuste(a, b) {
  if (!b || b.foi || b.perdeu) return 'Pronto.'; if (!a || a.foi || a.perdeu) return `${maiuscula(quando(b.data))} era folga e ganhou uma corrida.`;
  const pa = pecas(a), pb = pecas(b), ma = Math.round(tempoT(a.passos, pl.r) / 300) * 5, mb = Math.round(tempoT(b.passos, pl.r) / 300) * 5, nome = pa.jeito === 'subida' ? ['subida', 'subidas'] : ['tiro', 'tiros'];
  if (pa.jeito !== pb.jeito) return `Sai ${titulo(a).replace(/^L/, 'l')}, entra ${titulo(b).replace(/^L/, 'l')}.`;
  if ((a.onde || '') !== (b.onde || '') && a.km === b.km) return b.onde ? `Pronto, ${LUGAR_T[b.onde]}.${b.onde === 'esteira' ? ' O ritmo já está em km/h.' : b.onde === 'trilha' ? ' Lá quem manda é o esforço, não o ritmo.' : ''}` : 'Pronto, na rua.';
  if (pa.n && pb.n && pa.dist !== pb.dist) return `Agora são ${pb.n} de ${kmT(pb.dist)}, com ${num(pb.desc)} min de trote no meio.`;
  if (pa.n && pb.n < pa.n) return `Ficam ${pb.n} ${nome[pb.n > 1 ? 1 : 0]} em vez de ${pa.n}, no mesmo esforço.`;
  if (pa.n && pb.n > pa.n) return `Subiu de ${pa.n} pra ${pb.n} ${nome[1]}. Se o último sair torto, para antes.`;
  if (pa.n && mb < ma) return `Os ${pb.n} ${nome[1]} ficam. Cortei no aquecimento e na volta.`;
  if (mb < ma) return `De uns ${comHora(ma)} pra ${comHora(mb)}. Continua valendo.`; if (mb > ma) return `De uns ${comHora(ma)} pra ${comHora(mb)}.`;
  return 'Pronto.';
}
/* a trava do descanso. se a mudança encostou dois treinos que pesam, ou pôs três fortes na semana, o app diz e oferece a saída */
function trava(novo, dias, r) {
  const pesa = (d, P = novo) => { const x = P.dias[d]; return x && !x.foi && !x.perdeu && !r.feitos[d]?.nao && ehForte(x) ? x : null; };
  /* perto, o dia da semana basta. longe, só a data não confunde */
  const perto = d => d >= hoje && entre(hoje, d) < 7, dm = d => `${dt(d).getDate()}/${dt(d).getMonth() + 1}`;
  for (const d of dias) {
    const x = pesa(d), antes = pesa(d, pl); if (!x || x.tipo === 'prova' || antes && antes.tipo === x.tipo) continue;
    const v = [mais(d, 1), mais(d, -1)].find(q => pesa(q)); if (v) {
      const y = pesa(v), w = segunda(d), alt = [0, 1, 2, 3, 4, 5, 6].map(i => mais(w, i)).find(q => q >= hoje && q !== d && q <= pl.alvo.data && !pesa(q) && !novo.provas.some(p => entre(q, p.data) >= 0 && entre(q, p.data) < 3) && ![mais(q, 1), mais(q, -1)].some(z => z !== d && pesa(z))), nome = y.tipo === 'longo' ? 'no longão' : y.tipo === 'prova' ? 'na prova' : 'no treino forte';
      return {txt: `Fica colado ${nome} de ${quando(v)}.${alt ? ` ${maiuscula(quando(alt))} seria melhor.` : y.tipo === 'longo' ? ' Faz com sobra.' : ' Se a perna pesar, um dos dois vira leve.'}`, frase: alt ? perto(d) && perto(alt) ? `Passa ${quando(d)} pra ${quando(alt)}` : `Passa o treino do dia ${dm(d)} pro dia ${dm(alt)}` : FORTES.includes(y.tipo) && v > hoje && perto(v) ? `Deixa ${quando(v)} leve` : ''};
    }
    const w = novo.semanas.find(w => d >= w.seg && d <= w.dom), f = w ? w.ses.filter(q => FORTES.includes(q.tipo) && pesa(q.data)) : [], o = f.filter(q => q.data !== d && q.data >= hoje && !r.feitos[q.data]).pop();
    if (f.length > 2 && o) return {txt: 'Com esse, são três treinos fortes na semana. Eu deixaria um leve.', frase: perto(o.data) ? `Deixa ${quando(o.data)} leve` : ''};
  }
  return null;
}
/* as ordens viram plano. decide se já vale ou se mostra antes */
function resolve() {
  const r = M.r = aplica(copia(M.ordens), {hoje, cfg: E.cfg, feitos: E.feitos, pl}, M.esc), {m} = M;
  if (r.desfaz) { if (E.ultima) { M = null; m.t ||= 'Voltou como estava.'; desfaz(m); return guardaPapo(); } r.falas.push('Não tem nada pra desfazer.'); }
  M.passado = passadoDe(r); M.novo = r.mexeu ? agora(r.cfg, r.feitos, hoje, M.passado) : null;
  const falas = [...r.falas, ...r.pergs.map(p => responde(p, r))].filter(Boolean);
  if (M.regra) m.t = falas.join('\n'); else if (falas.length && !m.nota) m.nota = falas.slice(0, 2).join(' ');
  const dias = M.novo ? diasQueMudam(pl, M.novo) : [], tr = M.novo && dias.length < 5 ? dias.map(d => avisoDoAjuste(M.novo.dias[d], M.novo)).filter(Boolean).map(txt => ({txt}))[0] || trava(M.novo, dias, r) : null;
  if (tr) { m.nota = [m.nota, tr.txt].filter(Boolean).join(' '); if (tr.frase) m.sugere = [tr.frase, ...(m.sugere || [])].slice(0, 3); }
  if (r.mexeu && r.ja && M.pediu !== false && dias.length < 4) jaVale(dias);
  /* pediu pra IA e não sobrou nada em aberto: muda, mostra o antes e o depois, e a volta fica no cartão */
  else if (r.mexeu && !M.regra && M.pediu !== false && !r.perguntas.length && !(r.opcoes?.length > 1)) jaValeTudo(dias);
  else mostraMudanca(dias);
  guardaPapo();
}
/* o que acontece com cada treino que a frase cancelou */
const furados = (novo, f) => Object.keys(f).filter(d => f[d].nao && !E.feitos[d]?.nao && pl.dias[d]).map(d => { const x = novo.dias[d], n = titulo(pl.dias[d]), q = maiuscula(quando(d)); return x?.foi ? `${n} passa pra ${quando(x.foi)}, ${porExtenso(x.foi)}.` : x?.perdeu ? `${q} vira folga. ${n} não cabe mais nesta semana.` : `${q} vira folga. Corrida leve que fura não volta.`; });
/* o antes e o depois, com as escolhas que a frase deixou em aberto. nada muda até a pessoa confirmar */
function quadroMudanca(dias, feito) {
  const {r, novo} = M, poucos = novo && r.ja && dias.length && dias.length < 4, l = novo && !poucos ? [...furados(novo, r.feitos), ...explica(pl, novo, E.cfg, r.cfg)] : [], A = trilhoDe(pl), B = novo && trilhoDe(novo);
  M.dif = novo && !poucos ? A.n !== B.n || A.s.some((s, i) => Math.abs(s.km - (B.s[i]?.km || 0)) >= 2 || !!s.p !== !!B.s[i]?.p) : false; let h = '';
  if (r.opcoes?.length > 1) h += `<div class="op" role="radiogroup" aria-label="Qual prova">${r.opcoes.map((o, i) => `<button role="radio" aria-checked="${o.sim}" data-a="esc" data-c="prova" data-x="${i}"><span><b>${esc(o.nome)}</b><small>${porExtenso(o.data)}${o.nota ? `, ${o.nota}` : ''}</small></span></button>`).join('')}</div>`;
  for (const p of r.perguntas) h += `<div>${p.txt ? `<p class="fala">${esc(p.txt)}</p>` : ''}<div class="fichas" role="radiogroup" aria-label="${esc(p.txt || 'Escolha')}">${p.ops.map(([v, t]) => `<button role="radio" aria-checked="${v === p.val}" data-a="esc" data-c="${p.campo}" data-x="${esc(JSON.stringify(v))}">${esc(t)}</button>`).join('')}</div></div>`;
  if (poucos) h += dias.map(d => cartaoDia(d, novo, r.feitos)).join('');
  if (M.dif) h += '<div class="quadro"><div class="trilho f-linha"></div></div>';
  if (l.length) h += `<ul class="mudou">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  else if (novo && !poucos && !r.falas.length && !r.perguntas.length) h += '<p>O plano já dá conta disso. Quase nada muda.</p>';
  if (!novo && !h && M.regra && !r.falas.length && !r.pergs.length) h = '<p>Isso não muda o plano.</p>';
  if (r.sugere.length && !feito) h += fichasEx(r.sugere);
  return h + (feito ? '<button class="texto" data-a="desfaz">Desfazer</button>' : novo ? `<div class="dupla"><button class="cheio" data-a="vale">${M.pediu === false ? 'Pode fazer' : 'Confirmar'}</button><button class="vazio" data-a="naovale">Deixa</button></div>` : '');
}
function mostraMudanca(dias = diasQueMudam(pl, M.novo)) {
  const {m, novo} = M, h = quadroMudanca(dias), alvo = m || $('#f-saida'); M.pende = !!novo;
  if (m) { m.v = h; refaz(m); if (!novo && !M.r.perguntas.length && !M.r.opcoes) M = null; } else alvo.innerHTML = gruda(`<div class="cartoes">${h}</div>`);
  if (M?.dif) { const el = $('.f-linha', m ? m.el : alvo), A = trilhoDe(pl), B = trilhoDe(novo); anima(el, M.antes || A, B, {alt: 84, ja: dentro(hoje), antes: A}); M.antes = B; }
  if (m && M) mostraCartao(m); else desce();
}
function escolhe(b) { if (!M) return; M.esc[b.dataset.c] = b.dataset.c === 'prova' ? +b.dataset.x : JSON.parse(b.dataset.x); const q = `[data-c="${b.dataset.c}"][data-x="${CSS.escape(b.dataset.x)}"]`; resolve(); $(`#folha ${q}`)?.focus({preventScroll: true}); }
/* guarda o jeito de antes, pra dar pra desfazer */
const guardaAntes = (txt, c, f, fala) => { E.ultima = {txt, em: hoje, fala, cfg: copia(E.cfg), feitos: copia(E.feitos), linha: E.linha, pos: {cfg: copia(c), feitos: copia(f)}}; };
function troca(r, txt, passado, fala = true) { guardaAntes(txt, r.cfg, r.feitos, fala); E.cfg = r.cfg; E.feitos = r.feitos; if (passado) E.passado = passado; calcula(); salva(); }
/* muda na hora, na frente da pessoa, e a volta fica no próprio cartão */
function jaVale(dias) {
  const {r, txt, passado, m, regra} = M, antes = viagem().pos, velho = pl; troca(r, txt, passado); M = null;
  if (r.corridas) { const d = r.corridas[r.corridas.length - 1]; m.t ||= `Anotei ${num(E.feitos[d].km)} km ${d === hoje ? 'hoje' : quando(d)}.`; guardaPapo(); fecha(); vista = 'hoje'; dia = d > hoje ? hoje : d; pinta(); scrollTo(0, 0); marcaEnvio(); return d <= pl.alvo.data ? abreChegada(d, antes) : undefined; }
  dia = r.dia || (r.furo ? r.furo[r.furo.length - 1] : r.passou ? r.passou[0] : dias[0] || dia); vista = 'hoje'; pinta(); scrollTo(0, 0); marcaEnvio();
  if (regra) {
    if (r.furo) { const x = pl.dias[dia]; m.t ||= x?.foi ? `${titulo(x)} passou pra ${quando(x.foi)}.` : x && ehForte(x) ? 'Não cabe mais nesta semana. O plano segue.' : 'Tudo bem. O plano segue.'; }
    else if (r.passou) { const x = pl.dias[r.passou[1]]; m.t ||= x ? `${titulo(x)} passou pra ${quando(r.passou[1])}.` : 'Pronto, passou.'; }
    else if (r.cansado) m.t ||= 'Cortei pra um leve curto. Se nem isso der, folga.'; else m.t ||= dias.length ? dizAjuste(velho.dias[dias[0]], pl.dias[dias[0]]) : 'Já estava assim.';
  }
  m.v = `${(dias.length ? dias : [dia]).slice(0, 3).map(d => cartaoDia(d)).join('')}<button class="texto" data-a="desfaz">Desfazer</button>`; m.mudou = 1; refaz(m);
}
function jaValeTudo(dias) {
  const {r, txt, passado, m, novo} = M, A = trilhoDe(pl), B = trilhoDe(novo), h = quadroMudanca(dias, true), dif = M.dif, prova = r.cfg.provas.map(p => p.id).join() !== E.cfg.provas.map(p => p.id).join();
  troca(r, txt, passado); M = null; if (dias.length) dia = dias[0]; if (prova) semSel = -1; pinta(); marcaEnvio();
  m.v = h; m.mudou = 1; m.t ||= 'Pronto.'; refaz(m); if (dif) anima($('.f-linha', m.el), A, B, {alt: 84, ja: dentro(hoje), antes: A}); mostraCartao(m);
}
/* pisca o treino que acabou de mudar */
const mexeu = () => { const h = $('.hoje h1'); if (h && !parado) { h.classList.remove('novo'); void h.offsetWidth; h.classList.add('novo'); } };
function vale() {
  const {r, txt, passado, m, novo} = M, prova = r.cfg.provas.map(p => p.id).join() !== E.cfg.provas.map(p => p.id).join(), de = trilhoDe(pl), antes = viagem().pos, dias = diasQueMudam(pl, novo), um = m && r.ja && dias.length < 4;
  if (um) return jaVale(dias);
  troca(r, txt, passado); if (m) { m.v = '<p class="miudo">Confirmado.</p>'; m.t ||= 'Plano refeito.'; guardaPapo(); } fecha();
  if (r.corridas) { vista = 'hoje'; dia = r.corridas[r.corridas.length - 1]; pinta(); marcaEnvio(); return abreChegada(dia, antes); }
  if (prova || vista === 'caminho') { semSel = -1; vista = 'caminho'; veioDe = de; }
  pinta(); if (prova) scrollTo(0, 0); marcaEnvio();
  avisa('Plano refeito.', 'Desfazer', desfaz);
}
let veioDe = null;
/* volta o que a última mudança mexeu. o que a pessoa fez depois dela (marcou corrida, ajustou outro treino) fica */
function semAMudanca(velho, pos, agora1) {
  if (!pos) return velho; const r = {...velho}, igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  for (const k of new Set([...Object.keys(agora1), ...Object.keys(pos)])) if (!igual(agora1[k], pos[k])) { if (k === 'ajustes') r[k] = semAMudanca(velho[k] || {}, pos[k] || {}, agora1[k] || {}); else if (agora1[k] === undefined) delete r[k]; else r[k] = agora1[k]; }
  return r;
}
function desfaz(m) { const u = E.ultima; if (!u) return; if (u.pos?.cfg?.auto) Object.assign(u.pos.cfg, {dias: E.cfg.dias, longo: E.cfg.longo}); const de = trilhoDe(pl), papo = $('#folha').open && $('#papo'), alvo = m?.q ? m : papo && [...PP].reverse().find(x => x.mudou); if (u.tudo) { Object.assign(E, u.tudo); novinho = false; } else { E.cfg = semAMudanca(u.cfg, u.pos?.cfg, E.cfg); E.feitos = semAMudanca(u.feitos, u.pos?.feitos, E.feitos); if (u.linha) E.linha = u.linha; } E.ultima = null; if (!E.feitos[hoje]) delete E.passado[hoje]; calcula(); salva(); if (papo) { pinta(); marcaEnvio(); for (const x of PP) if (x.mudou) { x.mudou = 0; if (x !== alvo) { x.v = '<p class="miudo">Voltou como estava.</p>'; x.sugere = null; refaz(x); } } if (alvo) { alvo.v = m?.q ? '' : '<p class="miudo">Voltou como estava.</p>'; refaz(alvo); } return; } fecha(); fechaChegada(); if (vista === 'caminho') veioDe = de; pinta(); marcaEnvio(); avisa('Voltou como estava.'); }
/* a pausa acabou antes da hora */
function voltei() { const r = aplica([{t: 'voltei'}], {hoje, cfg: E.cfg, feitos: E.feitos, pl}, {}); if (!r.mexeu) return; troca(r, 'a pausa acabou antes', null, false); vista = 'hoje'; dia = hoje; pinta(); scrollTo(0, 0); marcaEnvio(); avisa('Boa. O plano retoma daqui, por baixo.', 'Desfazer', desfaz); }

/* ---------- pergunta que o próprio plano responde ---------- */
const O_QUE = {longao: 'É a corrida mais comprida da semana, sempre devagar. É ela que ensina o corpo a aguentar a prova.', firme: 'É um ritmo que você seguraria por uma hora: dá pra falar frase curta, não dá pra conversar.', tiro: 'Um trecho curto e rápido, com descanso no meio. Puxa a velocidade.', variado: 'Acelerar e soltar sem olhar o relógio. É treino forte com cara de brincadeira.', progressivo: 'Começa leve e termina firme. Ensina a guardar perna pro fim.', retas: 'Uns 100 metros acelerando solto, sem chegar no máximo, com trote no meio.', solta: 'Aquecer é trotar antes da parte forte. Soltar é trotar depois, pra baixar aos poucos.', pace: 'É quantos minutos você leva pra fazer um km. 6:00 é um km a cada seis minutos.'};
function responde(p, r) {
  const x = pl.dias[p.d], q = pl.r, faixaL = q && `${pace(q.leve[0])} a ${pace(q.leve[1])}`, sug = (...l) => r.sugere.push(...l);
  switch (p.q) {
    case 'dia': return x && !x.foi && !x.perdeu ? `${maiuscula(quando(p.d))}: ${titulo(x)}. ${maiuscula(resumo(x).sub || resumo(x).t || '')}.`.replace(/\. \.$/, '.') : `${maiuscula(quando(p.d))} é folga.`;
    case 'ritmo': return q ? `Leve de ${faixaL}, firme a ${pace(q.limiar)}, tiro a ${pace(q.tiro)}, maratona a ${pace(q.p42)}. Tudo por km.` : 'Ainda não sei os seus. Me diz um tempo de 5 ou 10 km, ou espera o teste do plano. Até lá, vai pelo esforço.';
    case 'falta': { const v = viagem(), n = entre(hoje, pl.alvo.data); return `Faltam ${n < 21 ? `${n} dias` : `${Math.ceil(n / 7)} semanas`} e ${kmV(v.falta)} km até ${ate(pl.alvo)}.`; }
    case 'porque': return x ? x.porque : 'Folga também é treino: é nela que o corpo melhora.';
    case 'devagar': return `O leve constrói o fôlego e poupa a perna pros dias fortes. Se tudo sair forte, o treino que importa sai ruim.${q ? ` O seu leve é de ${faixaL}.` : ''}`;
    case 'longao': sug('Meu longão de no máximo 25'); return 'O longão já cresce no passo seguro, uns 10% por vez, com uma semana leve no meio. Mais rápido que isso, a lesão chega antes do ganho.';
    case 'proxLongo': { const l = Object.values(pl.dias).filter(y => y.tipo === 'longo' && y.data >= hoje && !E.feitos[y.data]).sort((a, b) => a.data < b.data ? -1 : 1)[0]; return l ? `${maiuscula(quando(l.data))}, ${porExtenso(l.data)}: ${num(l.km)} km.` : 'Não tem mais longão até a prova.'; }
    case 'oque': return O_QUE[p.o] || 'Me pergunta de um treino: longão, firme, tiro, variado, progressivo.';
    case 'chuva': if (espera(hoje, pl.dias[hoje])) sug('Hoje vou de esteira', 'Hoje não dá'); return 'Chuva não estraga treino. Com raio, não sai.';
    case 'calor': if (espera(hoje, pl.dias[hoje])) sug('Hoje vou de esteira'); return 'No calor o ritmo cai, e tudo bem: vai pelo esforço. Sai cedo ou no fim do dia, e leva água.';
    case 'forca': return 'Pode, e ajuda. Uma ou duas vezes por semana, longe do longão. Perna, de preferência no mesmo dia do treino forte, depois de correr.';
    case 'comer': return 'Corrida de até uma hora, sai como preferir. Longão pede carboidrato antes, e de uns 75 minutos pra cima leva gel ou bala, e água. Testa no treino, nunca na prova.';
    case 'tenis': return 'O que já é confortável no primeiro minuto. E nada de estrear tênis em longão ou em prova.';
    case 'hora': return 'O horário não muda o plano. Só não cola um treino forte à noite num longão de manhã cedo.';
    case 'prazo': return prazo(pl);
    case 'peso': return 'O plano ajuda, mas quem decide é a comida. Nisso, um nutricionista vale mais do que eu.';
    case 'ou': { const d = p.para, mal = ehForte(pl.dias[p.de]) && ehForte(pl.dias[mais(d, 1)]); if (!mal && espera(p.de, pl.dias[p.de])) sug(`Passa o treino de ${quando(p.de)} pra ${quando(d)}`); return mal ? `${maiuscula(quando(p.de))}. Se deixar pra ${quando(d)}, ele cola no treino do dia seguinte, que também pesa.` : `Tanto faz pro plano. Se quiser, eu passo pra ${quando(d)}.`; }
  }
  return '';
}
