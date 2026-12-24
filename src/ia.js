/* ia.js: o treinador. Quem pensa é o Gemini, do Google, pela conta gratuita da casa ou pela chave de quem usa.
   Ele lê o plano, responde, e quando é pra mudar alguma coisa devolve ordens. Quem mexe no plano continua sendo o motor do app:
   ordem que não existe, data que não dá ou exagero ficam de fora aqui, antes de chegar na tela */
const CASA_IA = {projeto: 'linha42-a0811', chave: 'AIzaSyDxmLGhOW89S2bDkWxs3k-xRF2K1CZf4OE', app: '1:1015523293835:web:a2c8b0ae20c1df8638b28e', site: '6Lez608uAAAAAIz0wOewcVnrHhx82oXmHHYgK6n3'};
const CHAVE_IA = 'linha42-ia', SELO = 'linha42-selo', PAPO = 'linha42-papo';
const chaveIA = () => le(CHAVE_IA, null), temIA = () => navigator.onLine !== false;

/* ---------- a conta da casa: o reCAPTCHA diz pro Google que o pedido veio deste app, sem pedir nada pra pessoa ---------- */
let guarda1 = null, pedindo = null;
function guardaDoApp() {
  return guarda1 ??= (async () => {
    if (!window.grecaptcha?.enterprise) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://www.google.com/recaptcha/enterprise.js?render=explicit'; s.onload = ok; s.onerror = () => no(falha('rede')); document.head.append(s); });
    await new Promise(ok => grecaptcha.enterprise.ready(ok));
    const d = document.createElement('div'); d.hidden = true; document.body.append(d);
    return grecaptcha.enterprise.render(d, {sitekey: CASA_IA.site, size: 'invisible'});
  })().catch(e => { guarda1 = null; throw e; });
}
function passe(novo) {
  const g = !novo && le(SELO, null); if (g?.t && g.ate > Date.now() + 6e4) return Promise.resolve(g.t);
  return pedindo ??= (async () => {
    const w = await guardaDoApp(), prova = await grecaptcha.enterprise.execute(w, {action: 'fire_app_check'});
    const r = await fetch(`https://content-firebaseappcheck.googleapis.com/v1/projects/${CASA_IA.projeto}/apps/${CASA_IA.app}:exchangeRecaptchaEnterpriseToken?key=${CASA_IA.chave}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({recaptcha_enterprise_token: prova}), signal: AbortSignal.timeout?.(15000)}).catch(() => { throw falha('rede'); });
    if (!r.ok) throw falha('selo');
    const j = await r.json(); grava(SELO, {t: j.token, ate: Date.now() + (parseFloat(j.ttl) || 3600) * 1000}); return j.token;
  })().finally(() => { pedindo = null; });
}
/* deixa a linha aberta antes de a pessoa mandar a frase */
let aquecida = false;
function aquece() {
  if (!temIA()) return; if (!chaveIA()) passe().catch(() => {}); if (aquecida) return; aquecida = true;
  document.head.insertAdjacentHTML('beforeend', `<link rel="preconnect" href="https://${chaveIA() ? 'generativelanguage' : 'firebasevertexai'}.googleapis.com" crossorigin>`);
}

/* ---------- a conversa com o Google, com o texto chegando aos poucos ---------- */
const MODELOS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'], semNivel = new Set(), semForma = new Set(), dormindo = {};
async function umModelo(m, corpo, forma, {signal, aoTexto}) {
  const minha = chaveIA(), g = {...corpo.generationConfig, ...(!semNivel.has(m) && {thinkingConfig: {thinkingLevel: /lite/.test(m) ? 'minimal' : 'low'}}), ...(forma && {responseMimeType: 'application/json', ...(!semForma.has(m) && {responseSchema: forma})})};
  const url = minha ? `https://generativelanguage.googleapis.com/v1beta/models/${m}:streamGenerateContent?alt=sse` : `https://firebasevertexai.googleapis.com/v1beta/projects/${CASA_IA.projeto}/models/${m}:streamGenerateContent?alt=sse`;
  const manda = async novo => { const s = minha ? null : await passe(novo); try { return await fetch(url, {method: 'POST', signal, headers: {'Content-Type': 'application/json', 'x-goog-api-key': minha || CASA_IA.chave, ...(s && {'X-Firebase-AppCheck': s})}, body: JSON.stringify({...corpo, generationConfig: g})}); } catch (e) { throw falha(e.name === 'AbortError' ? 'parou' : 'rede'); } };
  let r = await manda(); if (!minha && r.status === 401) r = await manda(true);
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    if (/API_KEY_INVALID|API key not valid|API key expired/i.test(t)) throw falha('chave');
    if (r.status === 400 && /think/i.test(t) && !semNivel.has(m)) { semNivel.add(m); return umModelo(m, corpo, forma, {signal, aoTexto}); }
    if (r.status === 400 && /schema|response_?mime/i.test(t) && !semForma.has(m)) { semForma.add(m); return umModelo(m, corpo, forma, {signal, aoTexto}); }
    if (r.status === 429) { dormindo[m] = Date.now() + 6e4; throw falha('cheio'); }
    if (r.status === 401 || r.status === 403) throw falha('selo');
    dormindo[m] = Date.now() + 3e4; throw falha('erro');
  }
  let txt = '', resto = '';
  const come = (t, fim) => { const l = (resto + t).split(/\r?\n/); resto = fim ? '' : l.pop(); for (const x of l) if (x.startsWith('data:')) { let j; try { j = JSON.parse(x.slice(5)); } catch { continue; } const n = (j.candidates?.[0]?.content?.parts || []).filter(q => !q.thought).map(q => q.text || '').join(''); if (n) { txt += n; aoTexto(txt); } } };
  try {
    if (!r.body?.getReader) come(await r.text(), true);
    else for (const leitor = r.body.getReader(), dec = new TextDecoder();;) { const {done, value} = await leitor.read(); come(value ? dec.decode(value, {stream: true}) : '', done); if (done) break; }
  } catch (e) { throw falha(e.name === 'AbortError' ? 'parou' : 'rede'); }
  if (!txt) throw falha('erro');
  return txt;
}
/* se o primeiro ficar calado, entra o próximo em paralelo, e vale quem começar a responder antes */
function chamaIA(corpo, forma, {signal, aoTexto = () => {}, calado = 3000, prazo = 40000} = {}) {
  const acordados = MODELOS.filter(m => !(dormindo[m] > Date.now())), fila = acordados.length ? acordados : [...MODELOS];
  return new Promise((ok, no) => {
    const vivos = new Set(); let fim = false, dono = null, ultimo = falha('erro'), t1;
    const acaba = (f, v) => { if (fim) return; fim = true; clearTimeout(t1); clearTimeout(t2); signal?.removeEventListener('abort', para); vivos.forEach(c => c.abort()); f(v); };
    const para = () => acaba(no, falha('parou')), t2 = setTimeout(() => acaba(no, falha('demorou')), prazo);
    const larga = () => {
      clearTimeout(t1); if (fim || dono) return;
      const m = fila.shift(), c = new AbortController(); if (!m) { if (!vivos.size) acaba(no, ultimo); return; }
      vivos.add(c); if (fila.length) t1 = setTimeout(larga, calado);
      umModelo(m, corpo, forma, {signal: c.signal, aoTexto: t => { if (fim || dono && dono !== c) return; if (!dono) { dono = c; clearTimeout(t1); vivos.forEach(o => o !== c && o.abort()); } aoTexto(t); }}).then(t => acaba(ok, t), e => {
        vivos.delete(c); if (dono === c) dono = null;
        if (/^(chave|rede|selo)$/.test(e.code)) return acaba(no, e);
        if (e.code === 'cheio' || e.code !== 'parou' && ultimo.code !== 'cheio') ultimo = e;
        if (!dono) larga();
      });
    };
    if (signal?.aborted) return para();
    signal?.addEventListener('abort', para); larga();
  });
}
/* a resposta vem dentro de um JSON: mostra a fala enquanto ela ainda está sendo escrita */
function falaParcial(t) {
  const m = /"fala"\s*:\s*"/.exec(t); if (!m) return /^\s*[[{`]/.test(t) ? '' : t; let s = '';
  for (let i = m.index + m[0].length; i < t.length; i++) { const c = t[i]; if (c === '"') return s; if (c !== '\\') { s += c; continue; } const n = t[++i]; if (n === undefined) break; if (n === 'u') { const h = t.slice(i + 1, i + 5); if (h.length < 4) break; s += String.fromCharCode(parseInt(h, 16)); i += 4; } else s += {n: '\n', t: ' ', r: '', b: '', f: ''}[n] ?? n; }
  return s;
}
function leJson(t) { const s = t.replace(/^\s*```(?:json)?|```\s*$/g, ''); try { return JSON.parse(s); } catch {} const m = /\{[\s\S]*\}/.exec(s); try { return JSON.parse(m[0]); } catch {} const f = falaParcial(t); return f ? {fala: f, ordens: []} : null; }
/* o que ela escreve passa a limpo: sem marcação, sem travessão, sem emoji */
const passaLimpo = t => String(t || '').replace(/\*\*|__|`|^#+ /gm, '').replace(/\s*[—–]\s*/g, ', ').replace(/^\s*[-*•] /gm, '').replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/ {2,}/g, ' ').replace(/ ,/g, ',').replace(/\n{3,}/g, '\n\n').trim();

/* ---------- o que ela recebe ---------- */
const DS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'], datad = d => `${d} (${DS[dsem(d)]})`;
const passoIA = p => p.x ? `${p.x}x(${p.de.map(passoIA).join(' + ')})` : `${p.nome} ${quanto(p)}${p.z && p.z !== 'livre' ? ` [${p.z}]` : ''}`;
function linhaIA(d) {
  const x = pl.dias[d], f = E.feitos[d], fora = (E.cfg.fora || []).find(q => d >= q.de && d <= q.ate), base = x ? `${titulo(x)}${x.onde ? `, ${LUGAR_T[x.onde]}` : ''}: ${x.passos.map(passoIA).join(', ')}; ${num(x.km)} km, uns ${Math.round(tempoT(x.passos, pl.r) / 60)} min${x.orig ? `; no plano original era ${titulo(x.orig)}` : ''}` : 'folga';
  const fez = f ? f.nao ? 'NÃO FEZ' : `CORREU ${num(f.km)} km${f.seg ? ` em ${relogioDe(f.seg)} (${pace(f.seg / f.km)}/km)` : ''}${f.sente ? `, achou ${{facil: 'fácil', medida: 'na medida', sofrido: 'sofrido'}[f.sente]}` : ''}${f.nota ? `, anotou "${f.nota}"` : ''}` : d < hoje && x ? 'sem registro' : '';
  return `${datad(d)}: ${x?.foi ? `(o treino passou pra ${x.foi})` : x?.perdeu ? '(o treino não coube na semana)' : base}${fora ? ` [${fora.motivo}${fora.corre ? ', só leve' : ', sem correr'}]` : ''}${fez ? ` | ${fez}` : ''}`;
}
function retratoIA() {
  const c = E.cfg, r = pl.r, i = Math.max(0, dentro(hoje)), a = pl.alvo, sem = pl.semanas.map((w, k) => ({k, w})).filter(({k}) => k >= i - 4 && k <= i + 6), g = c.gosto || {}, notas = E.notas || [];
  const feitoNa = w => Object.entries(E.feitos).filter(([d, f]) => d >= w.seg && d <= w.dom && f.km).reduce((t, [, f]) => t + f.km, 0);
  return [
    `HOJE: ${datad(hoje)}, ${new Date().getHours()}h${p2(new Date().getMinutes())}. Dia aberto na tela: ${vista === 'hoje' ? datad(dia) : datad(hoje)}.`,
    `PROVA PRINCIPAL: ${a.nome}, ${datad(a.data)}, ${num(a.km)} km, faltam ${entre(hoje, a.data)} dias. ${pl.provas.filter(p => p.id !== a.id).map(p => `Antes: ${p.nome}, ${datad(p.data)}, ${num(p.km)} km${modoDa(p, a) === 'treino' ? ', como treino' : ''}.`).join(' ')} ${prazo(pl)}`,
    `DIAS DE CORRIDA: ${c.dias.map(d => DS[d]).join(', ')}; longão no ${DS[c.longo]}. Preferências: ${[g.fortes != null && `${g.fortes} treino(s) forte(s) por semana`, g.tipo && `gosta de ${g.tipo}`, g.teto && `longão até ${g.teto} km`, g.medida === 'min' && 'leve em minutos', c.ajuste && `volume ${c.ajuste > 0 ? 'acima' : 'abaixo'} do normal`].filter(Boolean).join(', ') || 'nenhuma'}.`,
    r ? `RITMOS por km: leve ${pace(r.leve[0])} a ${pace(r.leve[1])}, firme ${pace(r.limiar)}, tiro ${pace(r.tiro)}, maratona ${pace(r.p42)}, meia ${pace(r.p21)}, 10 km ${pace(r.p10)}, 5 km ${pace(r.p5)}. Saem de ${num(c.marca.km)} km em ${relogioDe(c.marca.seg)}. Se a prova fosse hoje: 5 km ${relogioDe(r.t5)}, 10 km ${relogioDe(r.t10)}, 21 km ${relogioDe(r.t21)}, 42 km ${relogioDe(r.t42)}.` : 'RITMOS: ainda não tem tempo medido; o plano vai pelo esforço até o teste de 5 km ou a pessoa contar um tempo.',
    `SEMANAS (número, começo, fase, km do plano, maior corrida, km feitos):\n${sem.map(({k, w}) => `${k + 1}. ${w.seg}, ${FASE_TXT[w.fase] || w.fase}, ${Math.round(w.km)} km, maior ${num(w.longo)} km${w.seg <= hoje ? `, feitos ${num(feitoNa(w))} km` : ''}${k === i ? ' <- esta' : ''}`).join('\n')}`,
    `ÚLTIMOS 14 DIAS:\n${Array.from({length: 14}, (_, k) => mais(hoje, k - 14)).filter(d => d >= c.inicio && (pl.dias[d] || E.feitos[d])).map(linhaIA).join('\n') || 'nada ainda, o plano começou agora'}`,
    `HOJE E OS PRÓXIMOS 14 DIAS:\n${Array.from({length: 15}, (_, k) => mais(hoje, k)).filter(d => d <= ultimaProva().data).map(linhaIA).join('\n')}`,
    (c.fora || []).some(f => f.ate >= hoje) && `PAUSAS MARCADAS: ${c.fora.filter(f => f.ate >= hoje).map(f => `${f.de} a ${f.ate}, ${f.motivo}${f.corre ? ', só leve' : ''}`).join('; ')}.`,
    notas.length && `O QUE A PESSOA PEDIU PRA LEMBRAR: ${notas.map(n => n.t).join('; ')}.`
  ].filter(Boolean).join('\n\n');
}
const QUEM = `Você é o treinador de corrida dentro do app Linha 42, conversando com um corredor amador brasileiro pelo celular. O plano dele vem junto, com datas e números de verdade.

COMO FALA
- Português do Brasil falado, direto, caloroso sem bajular. Trate por você. De 1 a 4 frases curtas; só passe disso se pedirem explicação.
- Comece pela resposta. Use os números do plano dele (ritmo, km, dia) quando ajudarem. Nunca invente número, estudo, dado da pessoa, clima ou resultado. Se faltar dado, diga o que falta e pergunte uma coisa só.
- Texto corrido, sem lista, sem título, sem markdown, sem emoji, sem travessão, sem exclamação. Ritmo é "5:40 por km". Diga "quinta" ou "hoje", nunca a data no formato AAAA-MM-DD.
- Se a pessoa estiver errada, diga com jeito e proponha o que faria no lugar.

O QUE DEFENDE
- A maior parte leve, no máximo dois treinos fortes por semana, nunca em dias seguidos. O longão cresce no máximo uns 10% por vez. Perto da prova, descanso.
- Dor que muda a passada, dor no peito, falta de ar fora do normal, tontura, desmaio ou febre: mandar parar e procurar médico, sem tentar encaixar treino. Você não é médico: não diagnostica, não indica remédio, não faz dieta pra emagrecer nem conta calorias.
- Assunto fora de corrida, treino, prova, sono e comida de corredor: uma frase simpática e volta pro treino.

COMO MEXE NO PLANO
- Quando a pessoa pede uma mudança, ou conta algo que muda o plano, você devolve ordens. Quem executa é o app, e ele mostra o resultado embaixo da sua fala. Então na fala diga o porquê ou o que importa, sem recontar cada detalhe e sem dizer "vou fazer" ou "confirma?".
- "pediu" é true só quando ela pediu ou contou algo que muda o plano. Se a ideia é sua, mande as ordens com "pediu": false, que o app pergunta antes.
- Pergunta pura não leva ordem. Na dúvida entre duas leituras muito diferentes, pergunte e não mande ordem.
- Não prometa o que não está em ordens. Use sempre data AAAA-MM-DD nas ordens, tirada da lista de dias.
- "sugere" são até 3 frases curtas que a pessoa poderia mandar em seguida, na voz dela ("Troca o de sábado também"). Nada óbvio, nada repetido.

AS ORDENS (campo "faz" e o que ele usa)
- ajustar: muda o treino de um dia. dia, e o que mudar: tipo, minutos, km, esforco (menos ou mais), vezes, metros, cada_min, cada_seg, descanso_min, onde. Serve também pra criar treino num dia de folga.
- montar: treino do zero, em partes, quando ela pede algo específico ou diferente (pirâmide, fartlek, blocos no ritmo de prova). dia, nome curto (até 28 letras), porque (uma frase sobre pra que serve) e partes. Sempre com aquecimento leve no começo e solta no fim. Cada parte: nome, UMA medida (km, metros, minutos ou segundos), ritmo, e se repete: vezes, descanso_min, descanso_como. Respeite o tempo pedido somando tudo, e o tamanho das semanas dela: parte forte até uns 20% do volume da semana.
- passar: leva o treino de um dia pra outro. dia, para. Se o outro dia tem treino, os dois trocam.
- folga: sem correr naquele dia só. dia.
- pausar: vários dias. dia, ate, corre (true se dá pra correr leve), motivo (viagem, dor, doença ou folga).
- voltar: a pausa acabou antes.
- dias: dias fixos da semana em que ela corre. dias. longao: dia fixo do longão. dia_semana.
- volume: mais ou menos km no plano inteiro. esforco.
- gosto: fortes (0, 1 ou 2 por semana), tipo preferido, km (teto do longão).
- prova: põe prova no caminho. dia, km, nome, principal (true se passa a ser a prova principal). tirar_prova: dia.
- correu: registra corrida feita. dia, km, segundos se ela disse o tempo. nao_correu: dia.
- tempo: resultado de prova ou treino forte, que acerta os ritmos. km, segundos.
- lembrar: guarda algo que vale pra frente (horário, dor antiga, gosto, com quem corre). nota. esquecer: nota.
- desfazer: volta a última mudança.`;
const TXT = {type: 'STRING'}, INT = {type: 'INTEGER'}, NUM = {type: 'NUMBER'}, SIM = {type: 'BOOLEAN'}, UM = (...l) => ({type: 'STRING', enum: l});
const RITMO_IA = ['leve', 'solto', 'maratona', 'meia', 'firme', '10k', '5k', 'tiro', 'livre'], TIPO_IA = ['leve', 'firme', 'tiro', 'subida', 'variado', 'progressivo', 'ritmo'];
const FORMA = {type: 'OBJECT', required: ['fala', 'pediu', 'ordens'], propertyOrdering: ['fala', 'pediu', 'ordens', 'sugere'], properties: {fala: TXT, pediu: SIM, sugere: {type: 'ARRAY', items: TXT}, ordens: {type: 'ARRAY', items: {type: 'OBJECT', required: ['faz'], properties: {
  faz: UM('ajustar', 'montar', 'passar', 'folga', 'pausar', 'voltar', 'dias', 'longao', 'volume', 'gosto', 'prova', 'tirar_prova', 'correu', 'nao_correu', 'tempo', 'lembrar', 'esquecer', 'desfazer'),
  dia: TXT, para: TXT, ate: TXT, tipo: UM(...TIPO_IA), esforco: UM('menos', 'mais'), minutos: INT, km: NUM, vezes: INT, metros: INT, cada_min: NUM, cada_seg: INT, descanso_min: NUM, onde: UM('rua', 'esteira', 'pista', 'trilha'), nome: TXT, porque: TXT, corre: SIM, motivo: UM('viagem', 'dor', 'doença', 'folga'), dias: {type: 'ARRAY', items: UM(...DS)}, dia_semana: UM(...DS), fortes: INT, principal: SIM, segundos: INT, nota: TXT,
  partes: {type: 'ARRAY', items: {type: 'OBJECT', required: ['nome', 'ritmo'], properties: {nome: TXT, vezes: INT, km: NUM, metros: INT, minutos: NUM, segundos: INT, ritmo: UM(...RITMO_IA), descanso_min: NUM, descanso_como: UM('trote', 'andando', 'parado')}}}
}}}}};

/* ---------- as ordens dela viram ordens do motor. o que não faz sentido cai aqui ---------- */
const n1 = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b ? v : null;
const ZONA_IA = {leve: 'leve', solto: 'solto', maratona: 'p42', meia: 'p21', firme: 'limiar', '10k': 'p10', '5k': 'p5', tiro: 'tiro', livre: 'livre'};
const curtinho = (t, n) => passaLimpo(t).replace(/[<>]/g, '').replace(/\s+/g, ' ').replace(/\.$/, '').slice(0, n).trim();
function parteDaIA(p) {
  if (!p || typeof p !== 'object') return null;
  const km = n1(p.km, .1, 40) || n1(p.metros, 50, 20000) / 1000 || null, min = n1(p.minutos, .25, 240), seg = n1(p.segundos, 8, 900), q = km ? {km: Math.round(km * 100) / 100} : min ? {min: Math.round(min * 4) / 4} : seg ? {seg: Math.round(seg)} : null; if (!q) return null;
  const nome = maiuscula(curtinho(p.nome, 22) || 'Corre'), z = ZONA_IA[p.ritmo] || 'leve', x = n1(p.vezes, 2, 40);
  if (!x) return {nome, q, z};
  const desc = n1(p.descanso_min, .15, 10) || (z === 'tiro' || z === 'livre' ? 1 : 2), andando = p.descanso_como === 'andando' || p.descanso_como === 'parado';
  return {x: Math.round(x), nome, q, z, d: {nome: andando ? 'Anda' : 'Trote', q: desc < 1 ? {seg: Math.round(desc * 60)} : {min: Math.round(desc * 4) / 4}}};
}
/* treino montado por ela cabe no corpo de quem vai correr: a dose sai do volume das últimas semanas */
function livreDaIA(o, d) {
  const partes = (Array.isArray(o.partes) ? o.partes : []).map(parteDaIA).filter(Boolean).slice(0, 8); if (!partes.length) return null;
  const i = Math.max(0, pl.semanas.findIndex(w => d >= w.seg && d <= w.dom)), vol = Math.max(...pl.semanas.slice(Math.max(0, i - 3), i + 1).map(w => w.km), 10), maior = Math.max(6, ...pl.semanas.slice(Math.max(0, i - 3), i + 1).map(w => w.longo)), teto = Math.max(4, vol * .25), l = {nome: maiuscula(curtinho(o.nome, 32) || 'Treino montado'), porque: o.porque ? maiuscula(curtinho(o.porque, 180)) + '.' : '', partes};
  const m = encolhe(l, y => forteKm(y, pl.r) <= teto && montaLivre(y, pl.r).km <= maior * 1.15);
  return {livre: m, cortou: JSON.stringify(m) !== JSON.stringify(l)};
}
/* devolve {ordens, lembra, esquece, nota} */
function ordensDaIA(l) {
  const r = {ordens: [], lembra: [], esquece: [], notas: []}, fim = ultimaProva().data, bom = (d, de = hoje) => ehData(d) && d >= de && d <= fim ? d : null;
  for (const o of (Array.isArray(l) ? l : []).slice(0, 8)) {
    if (!o || typeof o !== 'object') continue; const d = bom(o.dia), p = t => r.ordens.push(t);
    if (o.faz === 'ajustar' && d) {
      const a = {}, tp = TIPO_IA.includes(o.tipo) && o.tipo, x = pl.dias[d], agoraJ = x && !x.foi && !x.perdeu ? pecas(x).jeito : null; if (tp && tp !== agoraJ) a.jeito = tp;
      const min = n1(o.minutos, 8, 300), km = n1(o.km, 1, 42), n = n1(o.vezes, 1, 40), me = n1(o.metros, 100, 5000), cm = n1(o.cada_min, .5, 30), cs = n1(o.cada_seg, 10, 180), de = n1(o.descanso_min, .25, 8);
      if (min) a.min = Math.round(min); if (km && !min) a.km = Math.round(km * 2) / 2 || km; if (n) a.n = Math.round(n); if (me) a.dist = me / 1000; if (cm) a.cada = cm; if (cs) a.seg = Math.round(cs); if (de) a.desc = Math.round(de * 2) / 2 || .5;
      if (o.esforco) a.forca = o.esforco === 'mais' ? 1 : -1; if (/^(rua|esteira|pista|trilha)$/.test(o.onde || '')) a.onde = o.onde;
      if (Object.keys(a).length) p({t: 'aj', d, a});
    } else if (o.faz === 'montar' && d) { const v = livreDaIA(o, d); if (v) { p({t: 'aj', d, a: {livre: v.livre}}); if (v.cortou) r.notas.push('Encurtei o que ela montou pra caber no seu volume de hoje.'); } }
    else if (o.faz === 'passar' && d && bom(o.para) && o.para !== d) p({t: 'move', de: d, para: o.para});
    else if (o.faz === 'folga' && d) p({t: 'folga', l: [d]});
    else if (o.faz === 'pausar' && d) { const ate = bom(o.ate, d) || d; p({t: 'viagem', de: d, ate, corre: !!o.corre, viagem: o.motivo === 'viagem'}); }
    else if (o.faz === 'voltar') p({t: 'voltei'});
    else if (o.faz === 'dias') { const ds = [...new Set((o.dias || []).map(x => DS.indexOf(x)).filter(x => x >= 0))].sort(); if (ds.length > 2) p({t: 'dias', l: ds}); }
    else if (o.faz === 'longao' && DS.includes(o.dia_semana)) p({t: 'longo', d: DS.indexOf(o.dia_semana)});
    else if (o.faz === 'volume' && o.esforco) p({t: 'ajuste', n: o.esforco === 'mais' ? 1 : -1});
    else if (o.faz === 'gosto') { const g = {}; if (n1(o.fortes, 0, 2) != null) g.fortes = Math.round(o.fortes); if (/^(tiro|firme|subida|variado)$/.test(o.tipo || '')) g.tipo = o.tipo; if (n1(o.km, 8, 36)) g.teto = Math.round(o.km); if (Object.keys(g).length) p({t: 'gosto', ...g}); }
    else if (o.faz === 'prova' && ehData(o.dia) && o.dia > hoje && entre(hoje, o.dia) < 800) { const km = n1(o.km, 1, 100); p({t: o.principal ? 'troca' : 'prova', l: [o.dia], km: km && (Math.abs(km - 42) < .5 ? 42.195 : Math.abs(km - 21) < .5 ? 21.0975 : km), ...(o.nome && {nome: curtinho(o.nome, 40)})}); }
    else if (o.faz === 'tirar_prova' && ehData(o.dia)) p({t: 'tira', l: [o.dia]});
    else if (o.faz === 'correu' && ehData(o.dia) && o.dia <= hoje && entre(o.dia, hoje) < 15) p({t: 'feito', l: [o.dia], ...(n1(o.km, .5, 100) && {km: o.km}), ...(n1(o.segundos, 120, 60000) && {seg: Math.round(o.segundos)})});
    else if (o.faz === 'nao_correu' && ehData(o.dia) && o.dia <= hoje && entre(o.dia, hoje) < 15) p({t: 'furo', l: [o.dia]});
    else if (o.faz === 'tempo' && n1(o.km, 1.5, 100) && n1(o.segundos, 200, 60000)) { const v = vdot(o.km, o.segundos); if (v > 15 && v < 86) p({t: 'marca', km: o.km, seg: Math.round(o.segundos)}); }
    else if (o.faz === 'lembrar' && o.nota) r.lembra.push(curtinho(o.nota, 120));
    else if (o.faz === 'esquecer' && o.nota) r.esquece.push(curtinho(o.nota, 120));
    else if (o.faz === 'desfazer') p({t: 'desfaz'});
  }
  return r;
}
/* o que ela guarda sobre a pessoa fica só no aparelho, à vista e com botão de tirar */
function anotaIA({lembra, esquece}) {
  const l = E.notas || [], ch = t => semAc(t).replace(/[^a-z0-9 ]/g, ''); let n = l.filter(x => !esquece.some(e => ch(x.t).includes(ch(e)) || ch(e).includes(ch(x.t))));
  for (const t of lembra) if (t && !n.some(x => ch(x.t) === ch(t))) n = [...n, {t, em: hoje}].slice(-14);
  if (JSON.stringify(n) !== JSON.stringify(l)) { E.notas = n; salva(); }
}

/* ---------- os três jeitos de usar ---------- */
const corpoIA = (sistema, contents, o = {}) => ({systemInstruction: {parts: [{text: sistema}]}, contents, generationConfig: {temperature: .55, maxOutputTokens: 1400, ...o}});
/* 1. a conversa. devolve {fala, pediu, ordens, sugere, ...} */
async function treinador(txt, papo, {signal, aoTexto} = {}) {
  const antes = papo.slice(-8).map(m => ({role: m.q === 'eu' ? 'user' : 'model', parts: [{text: m.q === 'eu' ? m.t : JSON.stringify({fala: m.t, pediu: false, ordens: []})}]}));
  while (antes.length && antes[0].role !== 'user') antes.shift();
  const t = await chamaIA(corpoIA(QUEM, [...antes, {role: 'user', parts: [{text: `${retratoIA()}\n\n---\nMENSAGEM DA PESSOA: ${txt}`}]}]), FORMA, {signal, aoTexto: x => aoTexto?.(passaLimpo(falaParcial(x)))}), j = leJson(t); if (!j) throw falha('erro');
  const o = ordensDaIA(j.ordens); return {fala: passaLimpo(j.fala), pediu: j.pediu !== false, sugere: (Array.isArray(j.sugere) ? j.sugere : []).map(x => curtinho(x, 60)).filter(Boolean).slice(0, 3), ...o};
}
/* 2. um recado curto: o de hoje, e o que ela achou da corrida que acabou de entrar */
async function recadoIA(pedido, {signal} = {}) {
  const t = await chamaIA(corpoIA(QUEM + '\n\nAGORA NÃO É CONVERSA: escreva só o recado pedido, como texto puro, sem JSON, sem aspas.', [{role: 'user', parts: [{text: `${retratoIA()}\n\n---\n${pedido}`}]}], {maxOutputTokens: 260}), null, {signal, prazo: 20000});
  const s = passaLimpo(/^\s*\{/.test(t) ? falaParcial(t) : t).replace(/^["“]|["”]$/g, ''); if (!s || s.length > 420) throw falha('erro'); return s;
}
/* 3. o começo: a pessoa conta a corrida dela do jeito que quiser, e ela separa o que serve pro plano */
const FORMA_C = {type: 'OBJECT', properties: {prova_km: NUM, prova_data: TXT, prova_nome: TXT, prova_cidade: TXT, km_por_semana: NUM, maior_corrida_km: NUM, dias: {type: 'ARRAY', items: UM(...DS)}, vezes_por_semana: INT, longao: UM(...DS), tempo_km: NUM, tempo_segundos: INT, nao_corre: SIM, outras: {type: 'ARRAY', items: {type: 'OBJECT', properties: {km: NUM, data: TXT, nome: TXT}}}, viagens: {type: 'ARRAY', items: {type: 'OBJECT', properties: {de: TXT, ate: TXT, corre: SIM}}}, notas: {type: 'ARRAY', items: TXT}}};
async function comecoIA(txt, {signal} = {}) {
  const lista = PROVAS.filter(p => p.data > mais(hoje, 6)).map(p => `${p.nome}, ${p.cidade}, ${p.data}, ${p.kms.map(num).join(' ou ')} km`).join('\n');
  const t = await chamaIA(corpoIA(`Você separa, do texto de um corredor, os dados pra montar o plano dele. Hoje é ${datad(hoje)}. Preencha só o que a pessoa disse ou o que sai direto do que ela disse; o que ela não disse, deixe fora. Nunca chute. Datas em AAAA-MM-DD, sempre no futuro para provas e viagens. dias usa seg, ter, qua, qui, sex, sab, dom, e só os dias em que ela corre. Se ela disse quantas vezes e não quais dias, use vezes_por_semana. nao_corre é true se ela ainda não corre. tempo_km e tempo_segundos são um resultado recente (55 minutos nos 10 km: 10 e 3300). notas guarda o que mais importa pro treinador (lesão, horário, gosto), em frases curtas. Provas conhecidas:\n${lista}`, [{role: 'user', parts: [{text: txt}]}], {temperature: .1, maxOutputTokens: 700}), FORMA_C, {signal, prazo: 15000});
  return leJson(t);
}
/* o que dizer quando não dá */
const FALHA_IA = {rede: 'Sem internet agora. O que é simples eu continuo resolvendo aqui mesmo.', cheio: 'A IA gratuita bateu no limite deste minuto. Tenta de novo daqui a pouco.', chave: 'O Google não aceitou a sua chave. Confere em Plano, Treinador.', selo: 'O Google não liberou a IA neste aparelho agora. Tenta de novo daqui a pouco.', demorou: 'Ela demorou demais. Tenta de novo.', erro: 'A IA não respondeu agora. Tenta de novo.'};
