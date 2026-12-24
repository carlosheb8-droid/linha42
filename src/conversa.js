/* conversa.js: a pessoa fala, o plano responde. O que muda um dia vale na hora. O que mexe no plano inteiro mostra antes */
let M = null;
const topoFolha = t => `<div class="f-topo"><h2 id="f-h" tabindex="-1">${t}</h2><button class="fecha" data-a="fecha" aria-label="Fechar">${XIS}</button></div>`;
function abreFolha(h) { const f = $('#folha'); f.innerHTML = h; if (!f.open) f.showModal(); f.scrollTop = 0; }
function fecha() { calaVoz(); const f = $('#folha'); if (f.open) f.close(); M = null; T = null; document.activeElement?.blur?.(); }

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
/* o que faz sentido dizer agora, olhando o dia e o plano */
function sugestoes() {
  const d = vista === 'hoje' && dia >= hoje ? dia : hoje, x = pl.dias[d], l = [], q = d === hoje ? '' : ` ${/^(hoje|amanhã)$/.test(quando(d)) ? quando(d) : 'na ' + quando(d)}`.replace(/na (sábado|domingo)/, 'no $1');
  if (vista !== 'caminho' && x && !x.foi && !x.perdeu && !E.feitos[d] && x.tipo !== 'prova') l.push(`Só tenho 30 min${q}`, d === hoje ? 'Tô morto hoje' : `Pega leve${q}`, x.pecas || ehForte(x) && x.tipo !== 'longo' ? `Troca por um leve${q}` : `Quero tiro de 400${q}`, `Vou correr na esteira${q}`, d === hoje ? 'Hoje não dá' : `Passa pra ${DIAS[(dsem(d) + 1) % 7]}`);
  return [...new Set([...l, ...exemplos(E.cfg, pl)])].slice(0, vista === 'caminho' ? 7 : 8);
}
function folhaMudar(txt = '', roda) {
  M = {txt: '', esc: {}};
  const u = E.ultima;
  abreFolha(`<div class="f-corpo">${topoFolha('O que mudou?')}<form id="f-form"><div class="fala-c"><textarea id="f-t" rows="2" maxlength="300" enterkeyhint="send" placeholder="Fala ou escreve do seu jeito" aria-label="O que mudou">${esc(txt)}</textarea></div><div class="manda">${botaoVoz()}<button class="cheio">Mandar</button></div></form><div id="f-saida"><div class="ex">${sugestoes().map(f => `<button data-a="ex" data-t="${esc(f)}">${esc(f)}</button>`).join('')}</div>${u ? `<p class="mudo" style="margin-top:22px">Última mudança: ${esc(u.txt)}</p><button class="texto" data-a="desfaz">Desfazer</button>` : ''}</div></div>`);
  if (roda) entende(); else $('#f-t').focus();
}
const contexto = () => ({hoje, cfg: E.cfg, pl, dia: vista === 'hoje' && dia >= hoje ? dia : hoje});
const fichasEx = l => `<div class="ex">${l.map(f => `<button data-a="ex" data-t="${esc(f)}">${esc(f)}</button>`).join('')}</div>`;
function entende() {
  const t = $('#f-t').value.trim(); if (!t) return $('#f-t').focus();
  if (t !== M.txt) { M.txt = t; M.esc = {}; M.antes = null; }
  const cx = contexto(), ordens = leFrase(t, cx); $('#f-t').blur();
  if (!ordens.length) { M.r = null; $('#f-saida').innerHTML = `<p class="fala">Essa eu não peguei. Tenta de outro jeito, tipo:</p>${fichasEx(sugestoes().slice(0, 6))}`; pePronto(false); return; }
  const r = M.r = aplica(ordens, {hoje, cfg: E.cfg, feitos: E.feitos, pl}, M.esc);
  if (r.desfaz) { if (E.ultima) return desfaz(); r.falas.push('Não tem nada pra desfazer.'); }
  M.passado = r.feitos[hoje] && !(hoje in E.passado) ? {...E.passado, [hoje]: pl.dias[hoje] || null} : E.passado;
  if (r.ja && r.mexeu) return valeJa();
  M.novo = r.mexeu ? agora(r.cfg, r.feitos, hoje, M.passado) : null;
  mostraMudanca();
}
/* o que acontece com cada treino que a frase cancelou */
const furados = (novo, f) => Object.keys(f).filter(d => f[d].nao && !E.feitos[d]?.nao && pl.dias[d]).map(d => { const x = novo.dias[d], n = titulo(pl.dias[d]), q = maiuscula(quando(d)); return x?.foi ? `${n} passa pra ${quando(x.foi)}, ${porExtenso(x.foi)}.` : x?.perdeu ? `${q} vira folga. ${n} não cabe mais nesta semana.` : `${q} vira folga. Corrida leve que fura não volta.`; });
/* mostra o antes e o depois. nada muda até a pessoa confirmar */
function mostraMudanca() {
  const {r, novo} = M, l = novo ? [...furados(novo, r.feitos), ...explica(pl, novo, E.cfg, r.cfg)] : [], A = trilhoDe(pl), B = novo && trilhoDe(novo), dif = novo ? A.n !== B.n || A.s.some((s, i) => Math.abs(s.km - (B.s[i]?.km || 0)) >= 2 || !!s.p !== !!B.s[i]?.p) : false;
  let h = [...r.falas, ...r.pergs.map(p => responde(p, r))].map(f => `<p class="fala">${esc(f)}</p>`).join('');
  if (r.opcoes?.length > 1) h += `<div class="op" role="radiogroup" aria-label="Qual prova">${r.opcoes.map((o, i) => `<button role="radio" aria-checked="${o.sim}" data-a="esc" data-c="prova" data-x="${i}"><span><b>${esc(o.nome)}</b><small>${porExtenso(o.data)}${o.nota ? `, ${o.nota}` : ''}</small></span></button>`).join('')}</div>`;
  for (const p of r.perguntas) h += `<div>${p.txt ? `<p class="fala" style="margin-bottom:10px">${esc(p.txt)}</p>` : ''}<div class="fichas" role="radiogroup" aria-label="${esc(p.txt || 'Escolha')}">${p.ops.map(([v, t]) => `<button role="radio" aria-checked="${v === p.val}" data-a="esc" data-c="${p.campo}" data-x="${esc(JSON.stringify(v))}">${esc(t)}</button>`).join('')}</div></div>`;
  if (r.sugere.length) h += fichasEx(r.sugere);
  if (novo && dif) h += '<div class="quadro"><div class="trilho" id="f-linha"></div></div>';
  if (l.length) h += `<ul class="mudou">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  else if (novo && !r.falas.length && !r.perguntas.length) h += '<p class="fala">O plano já dá conta disso. Quase nada muda.</p>';
  if (!novo && !h) h = '<p class="fala">Isso não muda o plano.</p>';
  const s = $('#f-saida'), tx = $('#f-t'); s.innerHTML = gruda(`<div class="f-res">${h}</div>`); pePronto(!!novo);
  if (tx) { $('#f-form').classList.add('pronto'); tx.rows = 1; tx.style.height = 'auto'; tx.style.height = tx.scrollHeight + 'px'; }
  if (novo && dif) { const el = $('#f-linha'), o = {alt: 84, ja: dentro(hoje)}, de = M.antes || A; anima(el, de, B, {...o, antes: A}); M.antes = B; }
}
function pePronto(sim) {
  $('.f-pe')?.remove();
  if (sim) $('#folha').insertAdjacentHTML('beforeend', '<div class="f-pe"><button class="cheio largo" data-a="vale">Confirmar</button><button class="texto" data-a="fecha">Deixa como estava</button></div>');
}
/* guarda o jeito de antes, pra dar pra desfazer */
const guardaAntes = (txt, c, f, fala) => { E.ultima = {txt, em: hoje, fala, cfg: copia(E.cfg), feitos: copia(E.feitos), linha: E.linha, pos: {cfg: copia(c), feitos: copia(f)}}; };
function troca(r, txt, passado, fala = true) { guardaAntes(txt, r.cfg, r.feitos, fala); E.cfg = r.cfg; E.feitos = r.feitos; if (passado) E.passado = passado; calcula(); salva(); }
/* muda na hora, na frente da pessoa */
function valeJa() {
  const {r, txt, passado} = M, antes = viagem().pos, x0 = r.dia && pl.dias[r.dia]; troca(r, txt, passado); fecha();
  if (r.corridas) { const d = r.corridas[r.corridas.length - 1]; if (vista !== 'hoje') vista = 'hoje'; dia = d > hoje ? hoje : d; pinta(); scrollTo(0, 0); marcaEnvio(); return d <= pl.alvo.data ? abreChegada(d, antes) : undefined; }
  if (r.dia) dia = r.dia; else if (r.furo) dia = r.furo[r.furo.length - 1]; else if (r.passou) dia = r.passou[0];
  vista = 'hoje'; pinta(); scrollTo(0, 0); marcaEnvio(); mexeu();
  if (r.furo) { const x = pl.dias[dia]; return avisa(x?.foi ? `${titulo(x)} passou pra ${quando(x.foi)}.` : x && ehForte(x) ? 'Não cabe mais nesta semana. O plano segue.' : 'Tudo bem. O plano segue.', 'Desfazer', desfaz); }
  if (r.passou) { const x = pl.dias[r.passou[1]]; return avisa(x ? `${titulo(x)} passou pra ${quando(r.passou[1])}.` : 'Pronto, passou.', 'Desfazer', desfaz); }
  const x = pl.dias[r.dia]; avisa(r.cansado ? 'Cortei pra um leve curto. Se nem isso der, folga.' : x0 && x && titulo(x0) === titulo(x) ? x.onde && x.onde !== x0.onde ? `Pronto, ${LUGAR_T[x.onde]}.` : `Pronto: ${resumo(x).t || titulo(x)}.` : `Agora é ${titulo(x)}.`.replace('é L', 'é l'), 'Desfazer', desfaz);
}
/* pisca o treino que acabou de mudar */
const mexeu = () => { const h = $('.hoje h1'); if (h && !parado) { h.classList.remove('novo'); void h.offsetWidth; h.classList.add('novo'); } };
function vale() {
  const {r, txt, passado} = M, prova = r.cfg.provas.map(p => p.id).join() !== E.cfg.provas.map(p => p.id).join(), de = trilhoDe(pl), antes = viagem().pos;
  troca(r, txt, passado); fecha();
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
function desfaz() { const u = E.ultima; if (!u) return; const de = trilhoDe(pl); if (u.tudo) { Object.assign(E, u.tudo); novinho = false; } else { E.cfg = semAMudanca(u.cfg, u.pos?.cfg, E.cfg); E.feitos = semAMudanca(u.feitos, u.pos?.feitos, E.feitos); if (u.linha) E.linha = u.linha; } E.ultima = null; if (!E.feitos[hoje]) delete E.passado[hoje]; calcula(); salva(); fecha(); fechaChegada(); if (vista === 'caminho') veioDe = de; pinta(); marcaEnvio(); avisa('Voltou como estava.'); }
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
