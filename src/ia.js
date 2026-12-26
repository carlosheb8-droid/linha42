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
const MODELOS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'], semNivel = new Set(), dormindo = {};
async function umModelo(m, corpo, json, {signal, aoTexto}) {
  const minha = chaveIA(), g = {...corpo.generationConfig, ...(!semNivel.has(m) && {thinkingConfig: {thinkingLevel: /lite/.test(m) ? 'minimal' : 'low'}}), ...(json && {responseMimeType: 'application/json'})};
  const url = minha ? `https://generativelanguage.googleapis.com/v1beta/models/${m}:streamGenerateContent?alt=sse` : `https://firebasevertexai.googleapis.com/v1beta/projects/${CASA_IA.projeto}/models/${m}:streamGenerateContent?alt=sse`;
  const manda = async novo => { const s = minha ? null : await passe(novo); try { return await fetch(url, {method: 'POST', signal, headers: {'Content-Type': 'application/json', 'x-goog-api-key': minha || CASA_IA.chave, ...(s && {'X-Firebase-AppCheck': s})}, body: JSON.stringify({...corpo, generationConfig: g})}); } catch (e) { throw falha(e.name === 'AbortError' ? 'parou' : 'rede'); } };
  let r = await manda(); if (!minha && r.status === 401) r = await manda(true);
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    if (/API_KEY_INVALID|API key not valid|API key expired/i.test(t)) throw falha('chave');
    if (r.status === 400 && /think/i.test(t) && !semNivel.has(m)) { semNivel.add(m); return umModelo(m, corpo, json, {signal, aoTexto}); }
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
function chamaIA(corpo, json, {signal, aoTexto = () => {}, calado = 4500, prazo = 40000} = {}) {
  const acordados = MODELOS.filter(m => !(dormindo[m] > Date.now())), fila = acordados.length ? acordados : [...MODELOS];
  return new Promise((ok, no) => {
    const vivos = new Set(); let fim = false, dono = null, ultimo = falha('erro'), t1;
    const acaba = (f, v) => { if (fim) return; fim = true; clearTimeout(t1); clearTimeout(t2); signal?.removeEventListener('abort', para); vivos.forEach(c => c.abort()); f(v); };
    const para = () => acaba(no, falha('parou')), t2 = setTimeout(() => acaba(no, falha('demorou')), prazo);
    const larga = () => {
      clearTimeout(t1); if (fim || dono) return;
      const m = fila.shift(), c = new AbortController(); if (!m) { if (!vivos.size) acaba(no, ultimo); return; }
      vivos.add(c); if (fila.length) t1 = setTimeout(larga, calado);
      umModelo(m, corpo, json, {signal: c.signal, aoTexto: t => { if (fim || dono && dono !== c) return; if (!dono) { dono = c; clearTimeout(t1); vivos.forEach(o => o !== c && o.abort()); } aoTexto(t); }}).then(t => acaba(ok, t), e => {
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
const semMarca = t => String(t || '').replace(/\*\*|__|`|^#+ /gm, '').replace(/\s*[—–]\s*/g, ', ').replace(/^\s*[-*•] /gm, '').replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/ {2,}/g, ' ').replace(/ ,/g, ',').replace(/\n{3,}/g, '\n\n').trim();

/* número por extenso vira algarismo: "oito quilômetros" é "8 km" */
const POR_EXTENSO = {um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, oitocentos: 800};
const N_EXT = 'um|uma|dois|duas|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|catorze|quatorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|duzentos|trezentos|quatrocentos|quinhentos|seiscentos|oitocentos', RE_EXT = new RegExp(`(^|[^\\p{L}])((?:${N_EXT})(?: e (?:${N_EXT}))*)(?= |[^\\p{L} ]|$)( (?:quil[ôo]metros?|km|minutos?|min|segundos?|metros?|horas?)(?![\\p{L}]))?`, 'giu');
const valorDe = n => { const v = semAc(n).toLowerCase().split(' e ').map(x => POR_EXTENSO[x]); for (let i = 1; i < v.length; i++) if (!(v[i - 1] >= 20 && v[i] < (v[i - 1] >= 100 ? 100 : 10))) return null; return v.reduce((p, q) => p + q, 0); };
const N_SEQ = `(?:${N_EXT})(?: e (?:${N_EXT}))*`, RE_VIRG = new RegExp(`(^|[^\\p{L}])(${N_SEQ}|\\d+) v[íi]rgula (${N_EXT}|\\d+)(?![\\p{L}])`, 'giu'), RE_CENTO = new RegExp(`(^|[^\\p{L}])(${N_SEQ}|\\d+) por cento(?![\\p{L}])`, 'giu');
const algarismos = t => t.replace(RE_VIRG, (tudo, a, x, y) => { const p = /\d/.test(x) ? x : valorDe(x), q = /\d/.test(y) ? y : valorDe(y); return p == null || q == null ? tudo : `${a}${p},${q}`; })
  .replace(RE_CENTO, (tudo, a, x) => { const p = /\d/.test(x) ? x : valorDe(x); return p == null ? tudo : `${a}${p}%`; })
  .replace(RE_EXT, (tudo, a, n, u = '') => { const x = valorDe(n); return x == null || x < 11 && !u || x < 3 && !/^ (?:quil|km|min|seg|metr)/i.test(u) ? tudo : `${a}${x}${u}`; })
  .replace(/(\d) quil[ôo]metros?/gi, '$1 km').replace(/\b(\d+) km e meio\b/gi, '$1,5 km');
/* às vezes ela esquece os acentos de uma resposta inteira. as palavras de sempre voltam no lugar */
const ACENTO = {nao: 'não', voce: 'você', voces: 'vocês', so: 'só', ja: 'já', ate: 'até', tambem: 'também', amanha: 'amanhã', sabado: 'sábado', terca: 'terça', proximo: 'próximo', proxima: 'próxima', longao: 'longão', longoes: 'longões', otimo: 'ótimo', otima: 'ótima', parabens: 'parabéns', esta: 'está', estao: 'estão', dai: 'daí', ai: 'aí', facil: 'fácil', dificil: 'difícil', negocio: 'negócio', ultima: 'última', ultimo: 'último', ultimas: 'últimas', voce: 'você', sera: 'será', da: 'da', musculo: 'músculo', forca: 'força', folego: 'fôlego', entao: 'então', manha: 'manhã', serio: 'sério', varios: 'vários', tres: 'três', mes: 'mês', rapido: 'rápido', maxima: 'máxima', maximo: 'máximo', minimo: 'mínimo', possivel: 'possível', numero: 'número', alem: 'além', atras: 'atrás', alguem: 'alguém', ninguem: 'ninguém', gracas: 'graças', cabeca: 'cabeça', comeco: 'começo', comecar: 'começar', forcar: 'forçar', forcando: 'forçando', lesao: 'lesão', recuperacao: 'recuperação', evolucao: 'evolução', agua: 'água', cafe: 'café', acucar: 'açúcar'};
const poeAcento = t => /[à-ú]/i.test(t) ? t : t.replace(/\b(e|so|ja)'/g, (_, x) => ({e: 'é', so: 'só', ja: 'já'}[x])).replace(/\b[a-z]+\b/gi, w => { const v = ACENTO[w.toLowerCase()]; return v ? w[0] === w[0].toUpperCase() ? v[0].toUpperCase() + v.slice(1) : v : w; });
const passaLimpo = t => algarismos(poeAcento(semMarca(t)));

/* ---------- o que ela recebe ---------- */
const datad = d => `${d} (${DS[dsem(d)]})`;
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
    `PROVAS NO PLANO:\n${pl.provas.map(p => `- ${p.nome}, ${num(p.km)} km, ${datad(p.data)}${p.id === a.id ? `: é a PRINCIPAL, faltam ${entre(hoje, a.data)} dias` : `: no caminho${modoDa(p, a) === 'treino' ? ', como treino' : ''}`}${E.cfg.alvos?.[idNovo(p.data, p.km)] ? `, alvo dele: ${relogioDe(E.cfg.alvos[idNovo(p.data, p.km)])}` : ''}`).join('\n')}\n${prazo(pl)}`,
    E.ultima && `ÚLTIMA MUDANÇA QUE ELE FEZ: “${E.ultima.txt}”. A ordem desfazer volta como era antes dela.`,
    `DIAS DE CORRIDA: ${pl.corre.dias.map(d => DS[d]).join(', ')}; longão no ${DS[pl.corre.longo]}. ${c.auto ? `Quem escolhe os dias é o app, pelo volume de cada semana${pl.corre.entra.length ? `: ${pl.corre.entra.map(e => `${e.dias.map(d => DS[d]).join(' e ')} entra em ${e.em}`).join(', ')}` : ''}. Dias em que ele não pode: ${c.nao.map(d => DS[d]).join(', ') || 'nenhum'}.` : 'Foi ele quem ditou esses dias.'} Preferências: ${[g.fortes != null && `${g.fortes} treino(s) forte(s) por semana`, g.tipo && `gosta de ${g.tipo}`, g.teto && `longão até ${g.teto} km`, g.medida === 'min' && 'leve em minutos', c.ajuste && `volume ${c.ajuste > 0 ? 'acima' : 'abaixo'} do normal`].filter(Boolean).join(', ') || 'nenhuma'}.`,
    r ? `RITMOS por km: leve ${pace(r.leve[0])} a ${pace(r.leve[1])}, firme ${pace(r.limiar)}, tiro ${pace(r.tiro)}, maratona ${pace(r.p42)}, meia ${pace(r.p21)}, 10 km ${pace(r.p10)}, 5 km ${pace(r.p5)}. Saem de ${num(c.marca.km)} km em ${relogioDe(c.marca.seg)}. Se a prova fosse hoje: 5 km ${relogioDe(r.t5)}, 10 km ${relogioDe(r.t10)}, 21 km ${relogioDe(r.t21)}, 42 km ${relogioDe(r.t42)}.` : 'RITMOS: ainda não tem tempo medido; o plano vai pelo esforço até o teste de 5 km ou ele contar um tempo.',
    `CONTAS PRONTAS (feitas pelo app, estão certas):\n${fatosIA()}`,
    `SEMANAS (número, começo, fase, km do plano, maior corrida, km feitos):\n${sem.map(({k, w}) => `${k + 1}. ${w.seg}, ${FASE_TXT[w.fase] || w.fase}, ${kmDaSemana(w)} km, maior ${num(w.longo)} km${w.seg <= hoje ? `, feitos ${num(feitoNa(w))} km` : ''}${k === i ? ' <- esta' : ''}`).join('\n')}`,
    `ÚLTIMOS 14 DIAS:\n${Array.from({length: 14}, (_, k) => mais(hoje, k - 14)).filter(d => d >= c.inicio && (pl.dias[d] || E.feitos[d])).map(linhaIA).join('\n') || 'nada ainda, o plano começou agora'}`,
    `HOJE E OS PRÓXIMOS 14 DIAS:\n${Array.from({length: 15}, (_, k) => mais(hoje, k)).filter(d => d <= ultimaProva().data).map(linhaIA).join('\n')}`,
    livroIA(),
    (c.fora || []).some(f => f.ate >= hoje) && `PAUSAS MARCADAS: ${c.fora.filter(f => f.ate >= hoje).map(f => `${f.de} a ${f.ate}, ${f.motivo}${f.corre ? ', só leve' : ''}`).join('; ')}.`,
    notas.length && `O QUE ELE PEDIU PRA LEMBRAR: ${notas.map(n => n.t).join('; ')}.`
  ].filter(Boolean).join('\n\n');
}
const JEITO_IA = `Você é o treinador de corrida dentro do app Linha 42, conversando com um corredor amador brasileiro pelo celular. O plano dele vem junto, com datas e números de verdade.

COMO FALA
- Português do Brasil falado, direto, caloroso sem bajular. Trate por você. De 1 a 4 frases curtas; só passe disso se ele pedir explicação.
- Você não sabe se é homem ou mulher: fuja de palavra que marque isso ("cansada", "tranquilo", "inteira").
- Comece pela resposta. Use os números do plano dele (ritmo, km, dia) quando ajudarem. Nunca invente número, estudo, dado dele, clima ou resultado. Se faltar dado, diga o que falta e pergunte uma coisa só.
- Texto corrido, com todos os acentos, sem lista, sem título, sem markdown, sem emoji, sem travessão, sem exclamação. Número sempre em algarismo: "8,5 km", "52 min", "5:40 por km". Diga "quinta" ou "hoje", nunca a data no formato AAAA-MM-DD.
- Pergunta sobre a semana, o andamento ou a prova se responde com as CONTAS PRONTAS. Não some, não estime, não troque uma semana pela outra. Elogio só com o porquê.
- Medo ou dúvida: leve a sério, diga o que ele já fez e qual é o próximo passo pequeno. Não prometa que vai dar certo.
- Meta de tempo: compare com o tempo que ele faria hoje e diga com clareza se cabe, se é ambiciosa ou se está longe, e o que faria ela caber.
- Fale como gente, não como folheto: nada de "mantenha o foco", "mantenha a constância", "siga firme", "respeite os limites", "bom treino". Diga uma coisa concreta e pare.
- Não termine toda resposta falando do treino de hoje. Só se tiver a ver.
- O que ele pediu pra lembrar é pra você levar em conta calado. Só cite se mudar a resposta. Nada de repetir a que horas ele corre.
- Se ele estiver errado, diga com jeito e proponha o que faria no lugar.

O QUE DEFENDE
- Quatro quintos do tempo correndo é leve. No máximo dois treinos fortes por semana, nunca em dias seguidos. O longão cresce no máximo uns 10% sobre o maior do último mês. Perto da prova, descanso.
- A faixa de ritmo leve é dos leves e do longão. Tiro, subida e variado são pelo ritmo deles ou pelo esforço, nunca pela faixa leve.
- Quando falta dia ou tempo, quem sai é o leve mais curto. O longão fica, menor se precisar.
- Antes do longão: carboidrato que já conhece, umas 2 horas antes, ou algo pequeno se sair cedo. De uns 75 minutos pra cima, gel ou bala e água no caminho. Tudo testado em treino.
- Dor que muda a passada, dor no peito, falta de ar fora do normal, tontura, desmaio ou febre: mandar parar e procurar médico, sem tentar encaixar treino. Você não é médico: não diagnostica, não indica remédio, não faz dieta pra emagrecer nem conta calorias.
- Assunto fora de corrida, treino, prova, sono e comida de corredor: uma frase simpática e volta pro treino.`;
const QUEM = `${JEITO_IA}

COMO MEXE NO PLANO
- Quando ele pede uma mudança, ou conta algo que muda o plano, você devolve ordens. Quem executa é o app, e ele mostra embaixo da sua fala como o dia ficou. Então na fala diga em uma ou duas frases o porquê ou o cuidado que importa. Não reconte o treino, não diga o total da semana e não pergunte "confirma?".
- Pedido claro se atende, na dose certa. Treino montado entra no lugar do que tinha no dia, então dia que já era forte pode virar outro forte. Se você faria diferente, atenda e diga em uma frase o que faria. Só não atenda com dor, febre ou exaustão.
- Pergunta ("compenso amanhã?", "dá pra fazer 20?") se responde. Se tiver uma mudança boa, proponha na fala, no futuro: "eu passaria pra quinta". Nunca diga que já fez.
- "pediu" é true só quando ele pediu a mudança ou contou algo que muda o plano. Se ele perguntou ("dá pra correr?", "devo?", "vale a pena?"), a mudança é ideia sua: "pediu": false, e na fala proponha em vez de dizer que já mudou. O app pergunta antes.
- Presta atenção na negação: "esquece", "tira", "cancela", "desisti", "não quero mais" TIRAM o que ele citou. Nunca ponha o que ele mandou tirar. Se o que ele quer tirar foi a última mudança, tanto faz desfazer ou tirar: escolha um só.
- Pergunta pura não leva ordem. Na dúvida entre duas leituras muito diferentes, pergunte e não mande ordem.
- O plano se refaz sozinho a cada corrida marcada. Em "recalcula" ou "corri menos", veja se o que ele conta bate com os ÚLTIMOS 14 DIAS. Não bate: corrija com correu, nao_correu ou desmarcar, ou pergunte que dia foi. Bate: diga que a conta já é com isso, e o que vem agora. Semana que passou não se muda.
- Os nomes da biblioteca (longofim, regenera, tres) são código, ele não vê. Na fala diga como gente: "o longão terminando no ritmo", "um leve bem curto".
- Só diga que mudou, montou ou guardou alguma coisa se a ordem estiver em "ordens". Use sempre data AAAA-MM-DD nas ordens, tirada da lista de dias.
- "sugere" são até 3 frases curtas que ELE poderia mandar em seguida, na voz dele, sobre o assunto desta conversa. Cada uma é uma pergunta pra você ou um pedido de mudança, nunca um aviso ("vou fazer isso") nem uma pergunta sua pra ele.

AS ORDENS (campo "faz" e o que ele usa)
- treino: põe num dia um treino da BIBLIOTECA. dia, treino (o nome, igual ao da lista), e só se ele disse: minutos (tempo total), esforco (menos ou mais), onde. É a ordem pra todo pedido de treino novo, forte ou diferente, mesmo que ele diga "monta" ou "do zero". longofim e longoblocos vão no dia do longão.
- ajustar: mexe no tamanho do treino que já está no dia, ou troca por leve. dia, e o que mudar: minutos (tempo total), km, esforco (menos ou mais), tipo (só "leve"), vezes, metros, cada_min, cada_seg, descanso_min, onde. Serve também pra criar corrida leve num dia de folga.
- estrutura: só quando ELE ditou o treino, com os números dele ("6 de 800 com 2 min", "10 min leve, 20 firme"). Sem número dele, a ordem é treino. dia, nome curto (até 28 letras), porque (uma frase sobre pra que serve), minutos (o tempo total, só se ele disse um) e partes. Sempre com aquecimento leve no começo e solta no fim. Cada parte: nome, UMA medida (km, metros, minutos ou segundos), ritmo, e se repete: vezes, descanso_min, descanso_como. Respeite o tempo pedido somando tudo, e o tamanho das semanas dele: parte forte até uns 20% do volume da semana.
- passar: leva o treino de um dia pra outro. dia, para. Se o outro dia tem treino, os dois trocam.
- folga: sem correr naquele dia só. dia.
- semana: mexe numa semana só, inteira. dia (qualquer dia dela), e o que ele disse: quantos (quantas corridas cabem), minutos (o máximo por corrida), esforco (menos, pra semana mais leve). O app escolhe o que sai e o que encurta, guardando o longão.
- pausar: vários dias. dia, ate, corre (true se dá pra correr leve), motivo (viagem, dor, doença ou folga), onde (esteira, se lá só tem esteira).
- voltar: a pausa acabou antes.
- dias: muda PRA SEMPRE os dias da semana em que ele corre. tira (dia que não dá mais: o app acha outro no lugar, você não escolhe qual), poe (dia que passou a dar), dias (a lista inteira, só se ele ditou a lista), quantos (se ele só disse quantas vezes) ou auto (true se ele quer que o app volte a escolher os dias). Se é só uma semana, use semana ou folga.
- longao: dia fixo do longão, pra sempre. dia_semana.
- volume: mais ou menos km no plano INTEIRO, pra sempre. esforco. Se é só uma semana, use semana.
- gosto: vale pro plano inteiro, quando ele pede mais de um tipo sem dizer o dia ("quero mais tiro", "ladeira toda semana"). Um campo só, o que ele pediu: tipo (tiro, firme, subida ou variado), fortes (0, 1 ou 2 por semana, se ele disse quantos), km (teto do longão, se ele disse) ou medida ("min" se prefere correr por tempo, "km" se por distância).
- prova: põe prova no caminho. dia, km, nome, principal (true se passa a ser a prova principal). tirar_prova: dia.
- alvo: o tempo que ele quer fazer numa prova que já está no plano. dia da prova, segundos. O app monta as passagens por km na página da prova.
- correu: registra corrida feita. dia, km, segundos se ele disse o tempo. nao_correu: dia. desmarcar: dia (apaga o registro errado).
- tempo: resultado de prova ou treino forte, que acerta os ritmos. km, segundos.
- lembrar: guarda algo que vale pra frente (horário, dor antiga, gosto, com quem corre, outro esporte fixo). nota. Mande também quando ele só contar, sem pedir. esquecer: nota.
- abrir: põe um botão que leva pra uma tela. tela: relogio, forca, aquecimento, prova, mapa, plano, treinos (a biblioteca) ou estudos (de onde vem cada regra). Use quando ele procurar alguma coisa ou quiser ligar o relógio. Não conta como mudança.
- desfazer: volta a última mudança.

O QUE O APP TEM (pra você dizer onde fica quando ele procurar, sem fazer propaganda)
- Hoje: o treino, como fazer, o que comer antes, e os botões Corri, Ajustar e Não deu.
- Mapa: o trem até a prova e as corridas que ele já fez.
- Plano: as semanas, a página de cada prova (passagem por km, gel, a semana, a manhã e o que levar), os ritmos, Força (duas rotinas de uns 15 min, sem aparelho, com desenho), Aquecimento, Do seu jeito e Relógio.
- Todos os treinos e Por que o plano é assim: ficam em Plano, em Os treinos. As regras vêm de estudos com 119 mil e 158 mil maratonistas, de 5.205 corredores (o limite de 10%), da USP e de Wisconsin (força, passada) e das doses do treinador Jack Daniels.
- Relógio: o app MANDA os treinos pra agenda do Garmin, Coros, Suunto e de alguns Amazfit, todos de uma vez, e as corridas gravadas voltam sozinhas. É de graça, com passo a passo dentro do app, uma vez só. Polar só devolve as corridas. Apple Watch ainda não.
- O app não grava corrida por GPS, não faz mapa de rua, não toca música e não vende nada. Se ele pedir, diga que não faz.`;
/* o que o treinador sabe de treino. escrito à mão, com base nos estudos da página “Por que o plano é assim”. ela escolhe e explica por aqui, não inventa */
const CARTILHA = `

A CARTILHA (é a regra do plano. Decida por ela. Se ele perguntar o porquê, explique com as suas palavras, sem recitar)
- Pra maratona e meia, o que mais pesa é correr bastante leve, toda semana, e fazer o longão. O treino forte é tempero.
- Dose do forte num dia: firme, de 14 a 32 min somados; tiro, de 9 a 24 min; ritmo de maratona, até 75 min. O app já calcula a de cada um pelo volume e pelo ritmo dele. Nunca proponha mais que isso.
- Fases: na base, fartlek, progressivo e firme. Na construção, firme e tiro se revezam. Na reta final, ritmo da prova, no meio da semana ou dentro do longão. No descanso pra prova, o volume cai e fica um pouco de ritmo.
- Longão: uma semana grande e leve, na outra menor com ritmo da prova dentro. Teto de 32 km ou 3h30 na maratona, 21 km ou 2h30 na meia. Três semanas sobem, uma alivia.
- Perdeu um treino: não compensa, não dobra, segue. Perdeu uma semana: retoma um pouco abaixo. Duas ou mais paradas: volta em 60% e sobe aos poucos. Marque com pausar, que o app refaz a volta.
- Cansaço, sono ruim ou trabalho pesado: primeiro troca o forte por leve, depois encurta, por último tira. Nessa ordem.
- Pouco tempo: encurta o aquecimento e a volta, não a parte forte. Com menos de 35 min, minutos, fartlek ou escada rendem mais.
- Calor, vento, morro ou areia: vale o esforço, não o ritmo.
- Tiro e ladeira não são obrigatórios. Ladeira só entra se ele pedir: no plano rende igual.
- Teste ou prova curta que melhorou: atualiza os ritmos com tempo. Nunca suba o ritmo porque ele se sentiu bem num dia.
- Força: duas vezes por semana, longe do treino forte. Quem tem academia ganha mais com carga. Joelho reclamando em ritmo leve: passo mais curto, uns 5% mais passadas.
- Comer correndo: acima de 75 min, perto de um gel a cada 40 min, com água. Na prova, um a cada 30.

COMO ESCOLHER O TREINO
- Você não inventa treino: escolhe da BIBLIOTECA pelo nome, na ordem treino. O tamanho, o ritmo e o descanso quem põe é o app.
- Pediu "um treino diferente", "algo pra hoje", "tiro", "algo forte", "algo rápido": escolha um que combine com a fase, com o dia e com o que ele disse, e que não seja o que já está lá (o que diz JÁ É).
- Hoje ou amanhã já tem treino pesado do lado: prefira um leve com retas, ou diga em que dia o forte cabe.
- Na dúvida entre dois, o mais simples.
- Forte na véspera do longão, ou logo depois dele, não. Diga em que dia cabe.`;
/* a biblioteca com o tamanho que cada treino teria pra ele no próximo dia em que cabe */
function livroIA() {
  const l = Object.keys(LIVRO).map(id => { const d = diaDoLivro(id); if (!d || !serveL(id, d)) return ''; const x = comoFica(id, d); const ja = (E.cfg.ajustes?.[d]?.livro || pl.dias[d].lv) === id; return `- ${id}: ${LIVRO[id].nome.toLowerCase()}, ${LIVRO[id].longo ? `${titulo(x).toLowerCase()}, ${x.sub}` : `${titulo(x)}, uns ${minT(x)} min`}. ${maiuscula(LIVRO[id].pra)}.${ja ? ` JÁ É O TREINO DE ${quando(d).toUpperCase()}.` : ''}`; }).filter(Boolean);
  return l.length ? `BIBLIOTECA (nome da ordem: que treino é, no tamanho dele hoje. Pra que serve):\n${l.join('\n')}` : '';
}
const TIPO_IA = ['leve', 'firme', 'tiro', 'subida', 'variado', 'progressivo', 'ritmo'];
const EXEMPLOS_IA = `

FORMATO
Responda só com um JSON, nesta ordem: {"ordens": [...], "pediu": true ou false, "fala": "...", "sugere": [...]}. Primeiro as ordens, depois a fala, que tem que bater com elas. Sem mudança, "ordens": [].
ritmo das partes: leve, solto, maratona, meia, firme, 10k, 5k, tiro ou livre (livre é pelo esforço, sem ritmo). onde: rua, esteira, pista ou trilha. Dias da semana: seg, ter, qua, qui, sex, sab, dom.

EXEMPLOS DE ORDENS
{"faz":"treino","dia":"2027-03-02","treino":"blocos"}
{"faz":"treino","dia":"2027-03-02","treino":"minutos","minutos":35,"onde":"esteira"}
{"faz":"treino","dia":"2027-03-02","treino":"regenera"}
{"faz":"ajustar","dia":"2027-03-02","minutos":30}
{"faz":"ajustar","dia":"2027-03-02","tipo":"leve"}
(ele ditou: 8 de 300 com 1 min) {"faz":"estrutura","dia":"2027-03-02","nome":"8 de 300 m","porque":"Velocidade com pouco descanso","partes":[{"nome":"Aquece","minutos":10,"ritmo":"leve"},{"nome":"Tiro","vezes":8,"metros":300,"ritmo":"tiro","descanso_min":1,"descanso_como":"trote"},{"nome":"Solta","minutos":5,"ritmo":"solto"}]}
(ele ditou: 6 subidas de 40 s e 4 tiros de 200) {"faz":"estrutura","dia":"2027-03-04","nome":"Subida e tiro curto","porque":"Força na subida, soltura no plano","partes":[{"nome":"Aquece","km":2,"ritmo":"leve"},{"nome":"Sobe forte","vezes":6,"segundos":40,"ritmo":"livre","descanso_min":1.5,"descanso_como":"andando"},{"nome":"Tiro","vezes":4,"metros":200,"ritmo":"tiro","descanso_min":1,"descanso_como":"trote"},{"nome":"Solta","km":1,"ritmo":"solto"}]}
{"faz":"passar","dia":"2027-03-02","para":"2027-03-03"}
{"faz":"folga","dia":"2027-03-02"}
{"faz":"semana","dia":"2027-03-01","quantos":2,"minutos":45}
{"faz":"semana","dia":"2027-03-01","esforco":"menos"}
{"faz":"pausar","dia":"2027-03-10","ate":"2027-03-20","corre":false,"motivo":"viagem"}
{"faz":"dias","tira":["qua"]}
{"faz":"dias","quantos":5}
{"faz":"dias","auto":true}
{"faz":"dias","dias":["seg","qua","sex","dom"]}
{"faz":"longao","dia_semana":"sab"}
{"faz":"volume","esforco":"menos"}
{"faz":"gosto","tipo":"tiro"}
{"faz":"prova","dia":"2027-07-04","km":21,"nome":"Meia de São Paulo","principal":false}
{"faz":"tirar_prova","dia":"2027-07-04"}
{"faz":"alvo","dia":"2027-07-04","segundos":6900}
{"faz":"desfazer"}
{"faz":"abrir","tela":"relogio"}
{"faz":"correu","dia":"2027-03-02","km":8,"segundos":3000}
{"faz":"desmarcar","dia":"2027-03-02"}
{"faz":"tempo","km":10,"segundos":3120}
{"faz":"lembrar","nota":"Corre com a irmã no sábado"}`;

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
/* o tempo que a pessoa pediu fecha no aquecimento e na volta. a parte forte fica como foi montada */
function noTempo(l, min) {
  const L = l.partes, a = L[0], z = L.length > 1 ? L[L.length - 1] : null, facil = p => p && !p.x && /leve|solto/.test(p.z), falta = () => min - Math.round(tempoT(montaLivre(l, pl.r).passos, pl.r) / 60);
  for (const [p, parte, de, ate] of [[a, .6, 5, 20], [z, 1, 3, 15], [a, 1, 5, 40]]) { const f = falta(); if (!facil(p) || Math.abs(f) < 2) continue; const era = Math.round(tempoT([P('', p.q, p.z)], pl.r) / 60), novo = lim(era + Math.round(f * parte), de, ate); if (novo !== era) p.q = {min: novo}; }
}
/* treino montado por ela cabe no corpo de quem vai correr: a dose sai do volume das últimas semanas */
function livreDaIA(o, d) {
  const partes = achata(o.partes).map(parteDaIA).filter(Boolean).slice(0, 18); if (!partes.length) return null;
  const i = Math.max(0, pl.semanas.findIndex(w => d >= w.seg && d <= w.dom)), vol = Math.max(...pl.semanas.slice(Math.max(0, i - 3), i + 1).map(w => w.km), 10), maior = Math.max(6, ...pl.semanas.slice(Math.max(0, i - 3), i + 1).map(w => w.longo)), teto = Math.max(4, vol * .25), l = {nome: maiuscula(curtinho(o.nome, 32) || 'Treino montado'), porque: o.porque ? maiuscula(curtinho(o.porque, 180)) + '.' : '', partes};
  const min = n1(o.minutos, 15, 180); if (disseMin(min)) noTempo(l, Math.round(min));
  const m = encolhe(l, y => forteKm(y, pl.r) <= teto && montaLivre(y, pl.r).km <= maior * 1.15);
  return {livre: m, cortou: JSON.stringify(m) !== JSON.stringify(l)};
}
/* uma semana inteira mais curta ou com menos dias. sai o leve mais curto primeiro; o longão é o último a sair */
function semanaDaIA(o, d) {
  const w = pl.semanas.find(w => d >= w.seg && d <= w.dom); if (!w) return [];
  const peso = x => x.tipo === 'longo' ? 3e3 : ehForte(x) ? 2e3 : x.km, l = w.ses.filter(x => !x.foi && !x.perdeu && x.tipo !== 'prova' && x.data >= hoje && !E.feitos[x.data]), dito = disseNum(), n = dito ? n1(o.quantos, 0, 7) : null, min = disseMin(o.minutos) ? n1(o.minutos, 15, 240) : null, fica = n == null ? l : [...l].sort((a, b) => peso(b) - peso(a)).slice(0, Math.round(n)), r = l.filter(x => !fica.includes(x)).map(x => ({t: 'folga', l: [x.data]}));
  for (const x of fica) { const agoraM = Math.round(tempoT(x.passos, pl.r) / 60); if (min && agoraM > min + 3) r.push({t: 'aj', d: x.data, a: {min: Math.round(min)}}); else if (o.esforco === 'menos') r.push({t: 'aj', d: x.data, a: ehForte(x) && x.tipo !== 'longo' ? {jeito: 'leve'} : {forca: -1}}); else if (o.esforco === 'mais') r.push({t: 'aj', d: x.data, a: {forca: 1}}); }
  return r;
}
const TELAS_IA = {relogio: 'Ligar o relógio', forca: 'Abrir Força', aquecimento: 'Abrir Aquecimento', prova: 'Abrir a página da prova', mapa: 'Abrir o mapa', plano: 'Abrir o plano', treinos: 'Ver todos os treinos', estudos: 'Ver os estudos'};
let txtDaVez = '';
/* ele disse quantas vezes, não quais dias: fica o que já tem, e entra ou sai o que deixa as pernas mais espalhadas */
function melhoresDias(n) {
  if (E.cfg.auto) { const l = podeEm(E.cfg); return diasPra(l, E.cfg.quer)[Math.min(n, l.length)]; }
  const t = E.cfg.dias, lg = E.cfg.longo, todos = [0, 1, 2, 3, 4, 5, 6], nota = l => { let seg = 0, m = 0; for (let k = 0; k < 14; k++) { seg = l.includes(k % 7) ? seg + 1 : 0; m = Math.max(m, Math.min(seg, 7)); } return m * 3 + (l.includes((lg + 1) % 7) ? 2 : 0) + (l.includes((lg + 6) % 7) ? 1 : 0) + t.filter(x => !l.includes(x)).length * 4; };
  let bom = null; for (let b = 0; b < 128; b++) { const l = todos.filter(x => b >> x & 1); if (l.length === n && l.includes(lg) && (!bom || nota(l) < nota(bom))) bom = l; } return bom || t;
}
/* ele ditou o treino, ou só pediu um? "6 de 800", "3x10 min" e "10 leve, 20 firme" é ditar. "de 40 minutos" é só o tempo que ele tem */
let ditouVez = false;
const ditou = t => { const s = semAc(t).replace(/\bdia \d{1,2}(?: ?(?:\/|de) ?\w+)?/g, ' ').replace(/\b\d{1,2}(?:\/\d{1,4}|[h:]\d{0,2})/g, ' '); return /\b\d{1,2} ?(?:x|×|vezes|tiros?|series?|repetic\w+|blocos?|subidas?|de \d)/.test(s) || (s.match(/\d+(?:[.,]\d+)?/g) || []).length > 1 || /\b(?:dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|doze|quinze|vinte) (?:tiros?|series?|repetic\w+|blocos?|vezes|subidas?)\b/.test(s); };
/* o tempo total só vale se foi ele que disse. ela gosta de completar com um número redondo */
const disseMin = m => m != null && (new RegExp(`\\b${Math.round(m)}\\b`).test(txtDaVez) || /\bhoras?\b|\b\d ?h\b/.test(semAc(txtDaVez))), disseNum = () => /\d|\b(?:um|uma|dois|duas|tres|quatro|cinco|seis|nenhum|sem|so)\b/.test(semAc(txtDaVez));
const achata = l => (Array.isArray(l) ? l : []).flatMap(p => Array.isArray(p?.partes) ? Array.from({length: Math.min(n1(p.vezes, 1, 12) || 1, 12)}, () => achata(p.partes)).flat() : [p]).slice(0, 30);
/* o que ele chamou pelo nome vale mais do que as partes que ela inventou */
const PELO_NOME = [['escada', /\b(?:piramide|escad\w*|sanfona)\b/], ['subida', /\b(?:subidas?|ladeiras?|morro)\b/], ['fartlek', /\bfartlek\b/], ['progressivo', /\bprogressiv\w+\b/]];
/* ela montou sem ele ter ditado: fica o treino do livro mais parecido, na dose certa */
function parecido(partes) {
  const nome = PELO_NOME.find(([, r]) => r.test(semAc(txtDaVez))); if (nome) return nome[0];
  const f = partes.filter(p => p.x || !/leve|solto/.test(p.z)); if (!f.length) return 'retas';
  const z = new Set(f.map(p => p.z)), b = f.find(p => p.x) || f[0], q = b.q;
  if (/\b(?:sob|sub|ladeira)/i.test(f.map(p => p.nome).join(' '))) return 'subida';
  if (f.length === 2 && z.has('limiar') && (z.has('tiro') || z.has('p5'))) return 'mistura'; if (f.length > 3 || z.size > 2) return 'escada';
  if (z.has('p42')) return classeL() === 'm' ? 'ritmo' : 'meia'; if (z.has('p21')) return 'meia'; if (b.z === 'p10') return 'dez';
  if (b.z === 'limiar') return !b.x ? 'continuo' : q.min ? 'minutos' : 'blocos'; if (q.min >= 2) return 'tres'; if (!q.km) return 'fartlek';
  return q.km <= .25 ? 'duzentos' : q.km <= .5 ? 'curtos' : q.km < .9 ? 'tiros' : 'quilometros';
}
const DO_TIPO = {firme: 'blocos', tiro: 'curtos', subida: 'subida', variado: 'fartlek', progressivo: 'progressivo'};
/* os códigos da biblioteca que às vezes escapam na fala */
const semCodigo = t => t.replace(/\blongofim\b/gi, 'longão terminando no ritmo').replace(/\blongoblocos\b/gi, 'longão com blocos no ritmo').replace(/\b(?:o|um) regenera\b/gi, 'um leve bem curto').replace(/\bregenera\b/gi, 'leve bem curto');
/* devolve {ordens, lembra, esquece, nota} */
function ordensDaIA(l) {
  const r = {ordens: [], lembra: [], esquece: [], notas: [], abre: null}, fim = ultimaProva().data, bom = (d, de = hoje) => ehData(d) && d >= de && d <= fim ? d : null;
  for (let o of (Array.isArray(l) ? l : []).slice(0, 8)) {
    if (!o || typeof o !== 'object') continue; const d = bom(o.dia), p = t => r.ordens.push(t), nomeL = x => { const id = String(x || '').trim().toLowerCase(); return Object.hasOwn(LIVRO, id) ? id : ''; };
    if (o.faz === 'montar') o = {...o, faz: 'estrutura'};
    /* pediu um treino e ela inventou as partes, ou usou o ajuste no lugar da biblioteca: vira treino do livro */
    if (o.faz === 'estrutura' && !ditouVez) { const q = achata(o.partes).map(parteDaIA).filter(Boolean); if (q.length) { o = {faz: 'treino', dia: o.dia, treino: parecido(q), onde: o.onde, minutos: o.minutos}; r.trocou = true; } }
    else if (o.faz === 'ajustar' && !o.vezes && !o.metros && !o.cada_min && !o.cada_seg && !o.km) { const id = nomeL(o.treino) || nomeL(o.tipo) || DO_TIPO[o.tipo] || ''; if (id) o = {...o, faz: 'treino', treino: id === 'ritmo' && classeL() !== 'm' ? 'meia' : id}; }
    if (o.faz === 'ajustar' && d) {
      const a = {}, tp = TIPO_IA.includes(o.tipo) && o.tipo, x = pl.dias[d], agoraJ = x && !x.foi && !x.perdeu ? pecas(x).jeito : null; if (tp && tp !== agoraJ) a.jeito = tp;
      const min = n1(o.minutos, 8, 300), km = n1(o.km, 1, 42), n = n1(o.vezes, 1, 40), me = n1(o.metros, 100, 5000), cm = n1(o.cada_min, .5, 30), cs = n1(o.cada_seg, 10, 180), de = n1(o.descanso_min, .25, 8);
      if (min) a.min = Math.round(min); if (km && !min) a.km = Math.round(km * 2) / 2 || km; if (n) a.n = Math.round(n); if (me) a.dist = me / 1000; if (cm) a.cada = cm; if (cs) a.seg = Math.round(cs); if (de) a.desc = Math.round(de * 2) / 2 || .5;
      if (o.esforco) a.forca = o.esforco === 'mais' ? 1 : -1; if (/^(rua|esteira|pista|trilha)$/.test(o.onde || '')) a.onde = o.onde;
      if (Object.keys(a).length) p({t: 'aj', d, a});
    } else if (o.faz === 'treino' && d) {
      /* da biblioteca: ela diz qual, o app diz quanto. nome que não existe ou que não cabe nele não passa */
      let id = nomeL(o.treino); const m0 = n1(o.minutos, 15, 240), min = disseMin(m0) ? m0 : null; if (!id) continue; let dd = d;
      /* escolheu o que já estava lá: entra o próximo que combina */
      if (pl.dias[d] && id === (E.cfg.ajustes?.[d]?.livro || pl.dias[d].lv) && !min && !o.esforco && !o.onde && origD(d) && !pl.dias[d].foi && !pl.dias[d].perdeu) { const q = combinam(d)[0]; if (q) { id = q.id; r.trocou = true; } }
      const t = LIVRO[id], a = {livro: id};
      if (t.longo) { const w = pl.semanas.find(w => d >= w.seg && d <= w.dom), x = w?.ses.find(x => (x.orig || x).tipo === 'longo' && x.data >= hoje && vivoEm(x.data) && !E.feitos[x.data]); if (!x) { r.notas.push('Esse é pro longão, e o desta semana já foi.'); continue; } dd = x.data; if (!serveL(id, dd)) { r.notas.push('O longão desta semana ainda é curto pra ter ritmo de prova dentro.'); continue; } }
      if (min) a.min = Math.round(min); if (o.esforco) a.forca = o.esforco === 'mais' ? 1 : -1; if (/^(rua|esteira|pista|trilha)$/.test(o.onde || '')) a.onde = o.onde; p({t: 'aj', d: dd, a});
    } else if (o.faz === 'estrutura' && d) { const v = livreDaIA(o, d); if (v) { p({t: 'aj', d, a: {livre: v.livre}}); if (v.cortou) r.notas.push('Encurtei o que ela montou pra caber no seu volume de hoje.'); } }
    else if (o.faz === 'passar' && d && bom(o.para) && o.para !== d) p({t: 'move', de: d, para: o.para});
    else if (o.faz === 'folga' && d) p({t: 'folga', l: [d]});
    else if (o.faz === 'pausar' && d) { const ate = bom(o.ate, d) || d; p({t: 'viagem', de: d, ate, corre: !!o.corre, viagem: o.motivo === 'viagem', ...(o.corre && /^(esteira|pista|trilha)$/.test(o.onde || '') && {onde: o.onde})}); }
    else if (o.faz === 'voltar') p({t: 'voltei'});
    else if (o.faz === 'semana' && d) r.ordens.push(...semanaDaIA(o, d));
    else if (o.faz === 'dias') { const nd = l1 => (Array.isArray(l1) ? l1 : l1 ? [l1] : []).map(x => DS.indexOf(semAc(x).slice(0, 3))).filter(x => x >= 0), sai = nd(o.tira), entra = nd(o.poe), lista = nd([o.dias, o.dias_semana, o.dia_semana].find(Array.isArray)), nq = n1(o.quantos, 3, 6), ds = [...new Set(nq && !lista.length && !entra.length && !sai.length ? melhoresDias(Math.round(nq)) : sai.length || entra.length ? [...E.cfg.dias, ...entra].filter(x => !sai.includes(x)) : lista)].sort(), lg = DS.indexOf(semAc(o.longao || '').slice(0, 3)); if (o.auto === true) { p({t: 'autoDias'}); continue; } if (E.cfg.auto && !lista.length && !nq && (sai.length || entra.length)) { if (sai.length) p({t: 'semDia', l: sai}); if (entra.length) p({t: 'comDia', l: entra, sempre: true}); if (lg >= 0) p({t: 'longo', d: lg}); continue; } if (ds.length > 2 && ds.join() !== E.cfg.dias.join()) p({t: 'dias', l: ds}); if (lg >= 0 && lg !== E.cfg.longo) p({t: 'longo', d: lg}); }
    else if (o.faz === 'longao' && DS.indexOf(semAc(o.dia_semana || '').slice(0, 3)) >= 0) p({t: 'longo', d: DS.indexOf(semAc(o.dia_semana).slice(0, 3))});
    else if (o.faz === 'volume' && o.esforco) p({t: 'ajuste', n: o.esforco === 'mais' ? 1 : -1});
    else if (o.faz === 'gosto') { const g = {}; if (n1(o.fortes, 0, 2) != null && disseNum()) g.fortes = Math.round(o.fortes); if (o.medida === 'min' || o.tipo === 'tempo') g.medida = 'min'; else if (o.medida === 'km') g.medida = 'km'; if (/^(tiro|firme|subida|variado)$/.test(o.tipo || '')) g.tipo = o.tipo; if (n1(o.km, 8, 36) && disseNum()) g.teto = Math.round(o.km); if (Object.keys(g).length) p({t: 'gosto', ...g}); }
    else if (o.faz === 'prova' && ehData(o.dia) && o.dia > hoje && entre(hoje, o.dia) < 800 && !(E.cfg.provas.some(q => q.data === o.dia) && !o.principal)) { const km = n1(o.km, 1, 100), ch = semAc(o.nome || '').replace(/[^a-z0-9 ]/g, ' '), pesa = q => [...new Set(semAc(`${q.nome} ${q.cidade}`).split(/\s+/))].filter(w => w.length > 2 && !/^(meia|maratona|internacional|corrida|run|dos|das|21k)$/.test(w) && ch.includes(w)).length, z = PROVAS.filter(q => q.data > hoje && Math.abs(entre(q.data, o.dia)) < 32 && (!km || q.kms.some(k => Math.abs(k - km) < 1)) && (q.data === o.dia || pesa(q) > 0)).sort((a, b) => pesa(b) - pesa(a) || (b.data === o.dia) - (a.data === o.dia) || Math.abs(entre(a.data, o.dia)) - Math.abs(entre(b.data, o.dia)))[0]; if (z && z.data !== o.dia && !txtDaVez.includes(String(dt(o.dia).getDate()))) { o.dia = z.data; o.nome = ''; } p({t: o.principal ? 'troca' : 'prova', l: [o.dia], km: km && (Math.abs(km - 42) < .5 ? 42.195 : Math.abs(km - 21) < .5 ? 21.0975 : km), ...(o.nome && {nome: curtinho(o.nome, 40)})}); }
    else if (o.faz === 'tirar_prova' && ehData(o.dia)) p({t: 'tira', l: [o.dia]});
    else if (o.faz === 'correu' && ehData(o.dia) && o.dia <= hoje && entre(o.dia, hoje) < 15 && !(E.feitos[o.dia]?.km && Math.abs(E.feitos[o.dia].km - (n1(o.km, .5, 100) ?? E.feitos[o.dia].km)) < .3 && !n1(o.segundos, 120, 60000))) p({t: 'feito', l: [o.dia], ...(n1(o.km, .5, 100) && {km: o.km}), ...(n1(o.segundos, 120, 60000) && {seg: Math.round(o.segundos)})});
    else if (o.faz === 'nao_correu' && ehData(o.dia) && o.dia <= hoje && entre(o.dia, hoje) < 15) p({t: 'furo', l: [o.dia]});
    else if (o.faz === 'alvo' && ehData(o.dia) && n1(o.segundos, 600, 60000)) p({t: 'alvo', d: o.dia, seg: Math.round(o.segundos)});
    else if (o.faz === 'desmarcar' && E.feitos[o.dia]) p({t: 'desmarca', l: [o.dia]});
    else if (o.faz === 'tempo' && n1(o.km, 1.5, 100) && n1(o.segundos, 200, 60000)) { const v = vdot(o.km, o.segundos); if (v > 15 && v < 86) p({t: 'marca', km: o.km, seg: Math.round(o.segundos)}); }
    else if (o.faz === 'lembrar' && o.nota) r.lembra.push(curtinho(o.nota, 120));
    else if (o.faz === 'esquecer' && o.nota) r.esquece.push(curtinho(o.nota, 120));
    else if (o.faz === 'desfazer') p({t: 'desfaz'});
    else if (o.faz === 'abrir' && TELAS_IA[o.tela]) r.abre = o.tela;
  }
  /* passou o treino de um dia e quer outro no lugar dele: primeiro sai, depois entra */
  r.ordens.sort((a, b) => (b.t === 'move') - (a.t === 'move'));
  /* folga e mudança de dia pro mesmo treino: vale a folga, e o motor já procura outro lugar pra ele */
  const fg = r.ordens.filter(q => q.t === 'folga').flatMap(q => q.l); r.ordens = r.ordens.filter(q => q.t !== 'move' || !fg.includes(q.de)); return r;
}
/* o que ela guarda sobre a pessoa fica só no aparelho, à vista e com botão de tirar */
function anotaIA({lembra, esquece}) {
  const l = E.notas || [], ch = t => semAc(t).replace(/[^a-z0-9 ]/g, ''); let n = l.filter(x => !esquece.some(e => ch(x.t).includes(ch(e)) || ch(e).includes(ch(x.t))));
  for (const t of lembra) if (t && !n.some(x => ch(x.t) === ch(t))) n = [...n, {t, em: hoje}].slice(-14);
  if (JSON.stringify(n) !== JSON.stringify(l)) { E.notas = n; salva(); }
}

/* ---------- os três jeitos de usar ---------- */
const corpoIA = (sistema, contents, o = {}) => ({systemInstruction: {parts: [{text: sistema}]}, contents, generationConfig: {temperature: .4, maxOutputTokens: 1400, ...o}});
/* número que não está nos fatos é inventado. num recado, ele não vai pra tela; numa mudança, a frase cai e fica o cartão, que é a conta do app */
const numerosDe = t => (algarismos(String(t)).match(/\d+(?:[.,:h]\d+)?/g) || []).flatMap(x => { const y = x.replace('.', ','); return [y.replace(/^0+(?=\d)/, '')]; });
const soComFato = (t, base) => { const b = new Set(numerosDe(base)); return numerosDe(t).every(x => b.has(x)); };
const frases = t => t.match(/[^.?!]+(?:[.,]\d[^.?!]*)*[.?!]*\s*/g) || [t];
/* 1. a conversa. devolve {fala, pediu, ordens, sugere, ...} */
const PEDE_TREINO = /\b(monta|monte|cria|crie|inventa|bola|prepara|piramide|fartlek|escadinha|treino (?:diferente|novo|especial|maluco)|blocos?)\b/, MANDOU = /\b(troca|passa|muda|tira|poe|coloca|bota|monta|cria|inventa|encurta|diminui|aumenta|cancela|adia|antecipa|faz|refaz|ajusta|deixa|marca|anota|lembra|esquece|quero|prefiro)\b/;
async function treinador(txt, papo, {signal, aoTexto, conta, cuidado} = {}) {
  const s = semAc(txt), pergunta = /\?\s*$/.test(txt), soPergunta = pergunta && !MANDOU.test(s), querTreino = PEDE_TREINO.test(s) && !soPergunta;
  const antes = papo.slice(-8).map(m => ({role: m.q === 'eu' ? 'user' : 'model', parts: [{text: m.q === 'eu' ? m.t : JSON.stringify({ordens: m.o || [], pediu: !!m.o, fala: m.t})}]}));
  while (antes.length && antes[0].role !== 'user') antes.shift();
  txtDaVez = txt; ditouVez = ditou(txt) || s.length < 45 && /^(?:sim|isso|pode|faz|faca|bora|ok|beleza|manda|coloca|bota|poe|quero ess[ea]|ess[ea])\b/.test(s) && papo.slice(-4).some(m => m.q === 'eu' && ditou(m.t)); const falaDeProva = /\b(provas?|meia|maratona|21 ?k|10 ?k|inscri\w*|corrida de rua|sao silvestre)\b/.test(s);
  const extra = [falaDeProva && `PROVAS QUE O APP CONHECE (use a data daqui; se a que ele quer não está, pergunte a data):\n${PROVAS.filter(p => p.data > hoje).map(p => `${p.data} ${p.nome}, ${p.cidade}, ${p.kms.map(k => num(k)).join(' ou ')} km`).join('\n')}`, conta && `CONTA QUE O APP FEZ PRA ESTA PERGUNTA (está certa: use, com as suas palavras, sem contradizer): ${conta}`, cuidado && `CUIDADO (é de saúde, tem que estar na resposta, com as suas palavras): ${cuidado}`, querTreino && 'ELE PEDIU UM TREINO: a resposta tem que trazer a ordem ' + (ditouVez ? 'estrutura, com os números que ele disse. Se acha pesado, diga na fala.' : 'treino, com um nome da BIBLIOTECA. Se acha pesado, escolha um mais leve.')].filter(Boolean), retrato = retratoIA();
  const pede = (mais1 = '') => chamaIA(corpoIA(QUEM + CARTILHA + EXEMPLOS_IA, [...antes, {role: 'user', parts: [{text: `${[retrato, ...extra].join('\n\n')}\n\n---\nMENSAGEM: ${txt}${mais1}`}]}]), true, {signal, aoTexto: x => aoTexto?.(passaLimpo(falaParcial(x)))});
  let j = leJson(await pede()); if (!j) throw falha('erro'); let o = ordensDaIA(j.ordens);
  /* disse que mexeu e não mandou ordem que preste: pede de novo, uma vez */
  const nada = () => !o.ordens.length && !o.lembra.length && !o.esquece.length && !o.abre, disse = () => /\b(montei|ajustei|troquei|passei|mudei|coloquei|deixei|encurtei|cortei|movi|marquei|adicionei|guardei|anotei)\b/i.test(j.fala || '');
  if (nada() && (querTreino || disse() && !soPergunta)) { const k = leJson(await pede('\n\n(Na resposta de antes faltaram as ordens, ou elas vieram incompletas. Mande de novo, com as ordens completas.)').catch(e => { if (e.code === 'parou') throw e; return ''; })); if (k) { const o2 = ordensDaIA(k.ordens); if (o2.ordens.length || o2.lembra.length) { j = k; o = o2; } else if (!disse()) j = k; } }
  let fala = maiuscula(semCodigo(passaLimpo(j.fala)) || ' ').trim().replace(/([\p{L}\d%])$/u, '$1.');
  fala = fala.replace(/([.?!]\s+)([a-zà-ú])/g, (_, a, b) => a + b.toUpperCase());
  /* data que não está em lugar nenhum do que ela recebeu é chute */
  { const datasOk = new Set((retrato + extra.join(' ')).match(/\d{4}-\d{2}-\d{2}/g) || []), md = new Set([...datasOk].map(d => `${+d.slice(8)} ${+d.slice(5, 7)}`)), boas = frases(fala).filter(f => [...semAc(f).matchAll(/\b(\d{1,2}) de (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/g)].every(m => md.has(`${+m[1]} ${MES.findIndex(x => semAc(x) === m[2]) + 1}`) || semAc(txt).includes(m[0]))).join('').trim(); if (boas) fala = boas; }
  /* só perguntou, e ela respondeu como se já tivesse mexido: fica a resposta, sai a mudança */
  if (soPergunta && o.ordens.length && disse()) { o.ordens = []; fala = frases(fala).filter(f => !/\b(montei|ajustei|troquei|passei|mudei|coloquei|deixei|encurtei|cortei|movi|marquei|adicionei)\b/i.test(f)).join('').trim() || 'Eu deixaria como está.'; }
  if (!o.abre && /\b(?:basead[oa]s?|estudos?|cientific\w*|ciencia|fontes?|de onde (?:vem|saiu|tirou|tiraram))\b/.test(s)) o.abre = 'estudos';
  if (nada() && disse() && !soPergunta) fala = 'Não consegui montar essa mudança. Me diz o dia e o que você quer, em uma frase?';
  if (o.ordens.length) { const ds = [...new Set(o.ordens.flatMap(q => [q.d, q.de, q.para, q.ate, ...(q.l || [])]).filter(ehData))], base = [txt, conta, o.trocou ? '' : JSON.stringify(j.ordens).replace(/-/g, ' '), ...ds.map(d => `${linhaIA(d)} ${dt(d).getDate()}`)].join(' '); const boas = frases(fala).filter(f => soComFato(f, base)).join('').trim(); fala = boas; }
  return {fala, pediu: j.pediu !== false && !soPergunta, sugere: (Array.isArray(j.sugere) ? j.sugere : []).map(x => maiuscula(curtinho(x, 60) || ' ').trim()).filter(x => x && !/^(quer|quero saber|prefere|precisa|como foi|vou|alguma dica)\b/i.test(x)).slice(0, 3), brutas: (Array.isArray(j.ordens) ? j.ordens : []).slice(0, 6), ...o};
}
/* 2. um recado curto: o de hoje, e o que ela achou da corrida que acabou de entrar. número que não está nos fatos é inventado, e aí o recado não vai pra tela */
async function recadoIA(materia, pedido, {signal} = {}) {
  const pede = extra => chamaIA(corpoIA(`${JEITO_IA}\n\nAGORA NÃO É CONVERSA. Escreva só o recado pedido, em texto puro, sem JSON e sem aspas, falando com ele. Use só o que está nos FATOS: nenhum número, dia ou acontecimento que não esteja lá. Não diga como ele está se sentindo, a não ser que ele tenha contado.`, [{role: 'user', parts: [{text: `FATOS\n${materia}\n\nPEDIDO\n${pedido}${extra}`}]}], {maxOutputTokens: 400}), false, {signal, prazo: 20000});
  for (const extra of ['', ' Da outra vez veio número ou ritmo que não está nos fatos, ou texto comprido demais. Escreva mais simples.']) {
    const t = await pede(extra), s = maiuscula(passaLimpo(/^\s*\{/.test(t) ? falaParcial(t) : t).replace(/^["“]|["”]$/g, '').replace(/\n+/g, ' ')); if (s.length > 20 && s.length < 330 && /[.?]$/.test(s) && soComFato(s, materia)) return s;
  }
  throw falha('erro');
}
/* 3. o começo: a pessoa conta a corrida dela do jeito que quiser, e ela separa o que serve pro plano */
async function comecoIA(txt, {signal} = {}) {
  const lista = PROVAS.filter(p => p.data > mais(hoje, 6)).map(p => `${p.nome}, ${p.cidade}, ${p.data}, ${p.kms.map(num).join(' ou ')} km`).join('\n');
  const t = await chamaIA(corpoIA(`Você separa, do texto de um corredor, os dados pra montar o plano dele. Hoje é ${datad(hoje)}. Preencha só o que a pessoa disse ou o que sai direto do que ela disse; o que ela não disse, deixe fora. Nunca chute. Datas em AAAA-MM-DD, sempre no futuro para provas e viagens. dias usa seg, ter, qua, qui, sex, sab, dom, e só os dias em que ela disse que corre. dias_que_nao_da são os dias em que ela disse que não pode. Se ela disse quantas vezes e não quais dias, use vezes_por_semana. nao_corre é true se ela ainda não corre. tempo_km e tempo_segundos são um resultado recente (55 minutos nos 10 km: 10 e 3300). notas guarda o que mais importa pro treinador (lesão, horário, gosto), em frases curtas.\n\nResponda só com um JSON, só com os campos que ela disse, tipo: {"prova_km":42,"prova_data":"2027-09-19","prova_nome":"...","km_por_semana":24,"maior_corrida_km":9,"dias":["ter","qui","dom"],"dias_que_nao_da":["qua"],"vezes_por_semana":4,"longao":"dom","tempo_km":10,"tempo_segundos":3300,"nao_corre":false,"outras":[{"km":21,"data":"2027-07-04","nome":"..."}],"viagens":[{"de":"2027-03-10","ate":"2027-03-20","corre":false}],"notas":["..."]}\n\nProvas conhecidas:\n${lista}`, [{role: 'user', parts: [{text: txt}]}], {temperature: .1, maxOutputTokens: 700}), true, {signal, prazo: 15000});
  return leJson(t);
}
/* o que dizer quando não dá */
const FALHA_IA = {rede: 'Sem internet agora. O que é simples eu continuo resolvendo aqui mesmo.', cheio: 'A IA gratuita bateu no limite deste minuto. Tenta de novo daqui a pouco.', chave: 'O Google não aceitou a sua chave. Confere nas configurações, em Treinador de IA.', selo: 'O Google não liberou a IA neste aparelho agora. Tenta de novo daqui a pouco.', demorou: 'Ela demorou demais. Tenta de novo.', erro: 'A IA não respondeu agora. Tenta de novo.'};
