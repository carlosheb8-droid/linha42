/* relogio.js: o plano escreve no calendário do Intervals.icu, e o Intervals passa pro relógio.
   A chave fica só neste aparelho e só vai pro próprio Intervals */
const API = 'https://intervals.icu/api/v1/athlete/0', CHAVE = 'linha42-chave', LA = 'linha42-la';
const le = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } }, grava = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const guardaR = () => grava('linha42-relogio', R), falha = code => Object.assign(new Error(code), {code}), ligado = () => !!le(CHAVE, null);
const R = {em: 0, erro: '', mandou: 0, recusou: '', ...le('linha42-relogio', {})};
async function inter(cam, {metodo = 'GET', corpo, chave = le(CHAVE, null), prazo = 25000} = {}) {
  if (!chave) throw falha('sem');
  let r;
  try { r = await fetch(API + cam, {method: metodo, headers: {Authorization: 'Basic ' + btoa('API_KEY:' + chave), ...(corpo && {'Content-Type': 'application/json'})}, body: corpo && JSON.stringify(corpo), signal: AbortSignal.timeout?.(prazo)}); } catch { throw falha('rede'); }
  if (r.status === 401 || r.status === 403) throw falha('chave');
  if (r.status === 429) throw falha('cheio');
  if (!r.ok) throw falha('erro');
  const t = await r.text();
  try { return t ? JSON.parse(t) : null; } catch { return null; }
}
/* ---------- o treino no texto que o Intervals entende ---------- */
const FASE = {aquece: 'warmup', forte: 'interval', descansa: 'recovery', solta: 'cooldown'}, kmI = x => String(Math.round(x * 100) / 100);
const duraI = p => { if (p.km) return kmI(p.km) + 'km'; const s = Math.round(p.seg || p.min * 60); return `${s >= 60 ? Math.floor(s / 60) + 'm' : ''}${s % 60 ? s % 60 + 's' : ''}`; };
function miraI(p, r) {
  if (!r || p.z === 'livre' || p.z === 'solto') return '';
  if (p.z === 'leve') return ` ${pace(r.leve[0])}-9:30/km Pace`;
  const v = r[p.z]; return v ? ` ${pace(v - 8)}-${pace(v + 8)}/km Pace` : '';
}
const linhaI = (p, r) => `- ${p.nome} ${duraI(p)}${miraI(p, r)}${p.fase ? ` intensity=${FASE[p.fase]}` : ''}`;
function treinoI(x, rr) {
  const r = /esteira|trilha/.test(x.onde) ? null : rr;
  const l = []; for (const p of x.passos) p.x ? l.push('', `${p.x}x`, ...p.de.map(q => linhaI(q, r)), '') : l.push(linhaI(p, r));
  const nome = x.tipo === 'leve' || x.tipo === 'longo' ? `${x.nome} ${x.tempo ? comHora(x.tempo) : num(x.km) + ' km'}` : x.nome.replace(/ × /g, 'x') + (x.sub && x.tipo !== 'teste' ? ` ${x.sub}` : '');
  return {nome, texto: x.porque + '\n\n' + l.join('\n').replace(/\n{3,}/g, '\n\n').trim()};
}
const liso = t => String(t || '').replace(/\r/g, '').replace(/[ \t]+$/gm, '').trim();
/* ---------- a agenda ----------
   perto: os próximos 14 dias, conferidos toda vez que o app abre. longe: todo o resto até a prova, de uma vez, só quando o plano muda.
   o relógio recebe 7 dias por vez, sozinho: quem cuida disso é o Intervals. aqui só se mexe no que este app criou */
const PERTO = 13, meuEv = e => /^linha42-/.test(e?.external_id || ''), diaEv = e => String(e.start_date_local).slice(0, 10);
const marcaT = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = Math.imul(h, 33) ^ s.charCodeAt(i); return (h >>> 0).toString(36); };
/* o que vai pra agenda num dia: nada na prova, no que já foi feito e no que mudou de dia */
function vaiPraLa(d) { const x = pl.dias[d], q = x && x.tipo !== 'prova' && !x.foi && !E.feitos[d] ? treinoI(x, pl.r) : null; return q && {d, t: marcaT(q.nome + '|' + liso(q.texto)), c: {category: 'WORKOUT', type: 'Run', start_date_local: d + 'T00:00:00', name: q.nome, description: q.texto, external_id: 'linha42-' + d}}; }
/* la guarda, por dia, a marca do que foi mandado e a do que o Intervals guardou: se ele escreve o texto do jeito dele, o app não regrava à toa */
function difere(l, de, ate, la) {
  const por = {}, r = {cria: [], muda: [], tira: []};
  for (const e of l) if (meuEv(e)) (por[diaEv(e)] ??= []).push(e);
  for (const d of new Set([...Object.keys(por), ...Object.keys(pl.dias)])) {
    if (d < de || d > ate || E.feitos[d] && !E.feitos[d].nao) continue;
    const q = vaiPraLa(d), [e, ...sobra] = q ? por[d] || [] : [null, ...por[d] || []];
    r.tira.push(...sobra.map(s => s.id));
    if (!q) { delete la[d]; continue; }
    if (!e) { r.cria.push(q); continue; }
    const v = la[d], g = marcaT(liso(e.description));
    if (e.name === q.c.name && (liso(e.description) === liso(q.c.description) || v?.[0] === q.t && (v[1] == null || v[1] === g))) la[d] = [q.t, g]; else r.muda.push({...q, id: e.id});
  }
  return r;
}
/* em lote. se o Intervals não aceitar o lote, vai um por um */
async function tiraVarios(ids, o = {}) {
  if (ids.length > 2) try { return await inter('/events/bulk-delete', {metodo: 'PUT', corpo: ids.map(id => ({id})), prazo: 90000, ...o}); } catch (e) { if (e.code !== 'erro') throw e; }
  for (const id of ids) await inter(`/events/${id}`, {metodo: 'DELETE', ...o});
}
async function criaVarios(l, la, segue = () => true) {
  const foi = (q, e) => { la[q.d] = [q.t, e?.description == null ? null : marcaT(liso(e.description))]; };
  for (let i = 0; i < l.length && segue(); i += 50) {
    const p = l.slice(i, i + 50); let n = null;
    if (p.length > 2) try { n = await inter('/events/bulk?upsert=false&upsertOnUid=false&updatePlanApplied=false', {metodo: 'POST', corpo: p.map(q => q.c), prazo: 90000}); for (const q of p) foi(q, Array.isArray(n) && n.find(e => e?.external_id === q.c.external_id)); n = true; } catch (e) { if (e.code !== 'erro') throw e; }
    if (!n) for (const q of p) foi(q, await inter('/events?upsertOnUid=false', {metodo: 'POST', corpo: q.c}));
    grava(LA, la);
  }
}
async function mandaPerto(la) {
  const fim = mais(hoje, PERTO), l = await inter(`/events?oldest=${hoje}&newest=${fim}&category=WORKOUT`) || [], x = difere(l, hoje, fim, la);
  await tiraVarios(x.tira);
  for (const q of x.muda) { const e = await inter(`/events/${q.id}`, {metodo: 'PUT', corpo: q.c}); la[q.d] = [q.t, marcaT(liso(e?.description ?? q.c.description))]; }
  await criaVarios(x.cria, la);
  R.recusou = l.find(e => meuEv(e) && e.push_errors?.length)?.start_date_local?.slice(0, 10) || '';
  return x.tira.length + x.muda.length + x.cria.length;
}
/* quantos treinos lá da frente ainda não estão na agenda do jeito que o plano quer */
function faltaLonge(la) { const de = mais(hoje, PERTO + 1), l = Object.keys(pl.dias).filter(d => d >= de && vaiPraLa(d)); return l.filter(d => la[d]?.[0] !== vaiPraLa(d).t).length + Object.keys(la).filter(d => d >= de && !l.includes(d)).length; }
async function mandaLonge(la, tudo) {
  if (!tudo && !faltaLonge(la)) return 0;
  const de = mais(hoje, PERTO + 1), ate = [mais(hoje, PERTO + 1), ...Object.keys(pl.dias), ...Object.keys(la)].sort().at(-1), l = await inter(`/events?oldest=${de}&newest=${ate}&category=WORKOUT&fields=id,start_date_local,name,description,external_id`, {prazo: 60000}) || [], x = difere(l, de, ate, la);
  for (const d in la) if (d >= de && !vaiPraLa(d)) delete la[d];
  /* o que mudou sai e entra de novo: duas chamadas, em vez de uma por treino */
  await tiraVarios([...x.tira, ...x.muda.map(q => q.id)]);
  /* mudou alguma coisa enquanto mandava: para aqui, manda a mudança primeiro e o resto vai em seguida */
  await criaVarios([...x.cria, ...x.muda], la, () => !outra);
  return x.tira.length + x.muda.length + x.cria.length;
}
/* tira da agenda o que este app pôs de hoje em diante */
async function limpaAgenda(chave) { const l = await inter(`/events?oldest=${hoje}&newest=${mais(hoje, 800)}&category=WORKOUT&fields=id,start_date_local,external_id`, {chave}) || []; await tiraVarios(l.filter(meuEv).map(e => e.id), {chave}); }
/* ---------- o que o relógio gravou ---------- */
const CORRE = /^(Run|TrailRun|VirtualRun)$/;
/* algumas marcas não deixam o Intervals mostrar o que gravaram: aí vem só a data, e quem marca é a pessoa */
async function lerCorridas(de, ate = hoje) {
  const l = await inter(`/activities?oldest=${de}&newest=${ate}T23:59:59&fields=type,start_date_local,distance,moving_time,device_name,source`), por = {};
  R.cego = (l || []).some(a => !a.type);
  const disp = (l || []).find(a => a.device_name)?.device_name; if (disp) R.disp = String(disp).slice(0, 40);
  for (const a of l || []) if (CORRE.test(a.type) && a.distance > 400) { const d = String(a.start_date_local).slice(0, 10), x = por[d] ??= {km: 0, seg: 0, maior: 0, tempo: 0}; x.km += a.distance / 1000; x.seg += a.moving_time || 0; if (a.distance / 1000 > x.maior) { x.maior = a.distance / 1000; x.tempo = a.moving_time || 0; } }
  for (const d in por) { por[d].km = Math.round(por[d].km * 10) / 10; }
  return por;
}
/* junta as corridas do relógio com o que a pessoa marcou. dia que passou sem corrida vira "não deu", e a tela avisa */
async function lerRelogio() {
  const de = [E.cfg.inicio, mais(hoje, -35)].sort()[1], por = await lerCorridas(de < hoje ? de : hoje);
  let novo = false;
  for (const d in por) { const f = E.feitos[d]; if (!f || f.nao || f.km !== por[d].km) { anota(E, pl, d, {...(f?.sente && {sente: f.sente}), ...(f?.nota && {nota: f.nota}), km: por[d].km, seg: por[d].seg, rel: true}, hoje); novo = true; }
    /* prova ou teste corrido: o tempo dele passa a valer pros ritmos */
    const x = E.passado[d] || pl.dias[d], v = x && (x.tipo === 'prova' && x.km >= 4.5 ? x.km : x.tipo === 'teste' ? 5 : 0); if (v && por[d].tempo && Math.abs(por[d].maior - v) / v < .05 && E.cfg.marca?.em !== d) { E.cfg.marca = {km: v, seg: Math.round(por[d].tempo * v / por[d].maior), em: d}; novo = true; } }
  if (R.desde && !R.cego && Object.keys(por).length) for (let d = [R.desde, E.cfg.inicio, mais(hoje, -13)].sort()[2]; d < hoje; d = mais(d, 1)) if (!E.feitos[d] && (d in E.passado ? E.passado[d] : pl.dias[d])) { anota(E, pl, d, {nao: true, rel: true}, hoje); novo = true; }
  return novo;
}
let indo = null, outra = false, depois = 0;
/* lê, refaz o plano se precisar e manda o que mudou. tudo: confere até o fim, mesmo sem mudança */
function sincroniza(tudo = false) {
  if (!ligado() || !E.cfg) return Promise.resolve();
  if (indo) { outra = true; return indo; }
  return indo = (async () => {
    const antes = viagem().pos, ja = naViagem(), la = le(LA, {});
    try {
      if (await lerRelogio()) { calcula(); salva(); pinta(); const n = naViagem().filter(d => E.feitos[d].rel && !ja.includes(d)).pop(); if (n && vista === 'hoje' && !$('dialog[open]')) abreChegada(n, antes); }
      for (const d in la) if (d < hoje) delete la[d];
      const n = await mandaPerto(la); grava(LA, la); Object.assign(R, {em: Date.now(), erro: '', mandou: n, resto: faltaLonge(la) ? 'indo' : ''}); if (R.resto) pintaRelogio();
      try { R.mandou += await mandaLonge(la, tudo); R.resto = faltaLonge(la) ? 'indo' : ''; } catch (e) { R.resto = e.code || 'erro'; }
    } catch (e) { R.erro = e.code || 'erro'; }
    if (ligado()) grava(LA, la);
    guardaR(); indo = null; pintaRelogio();
    if (outra) { outra = false; marcaEnvio(); }
  })();
}
const marcaEnvio = () => { clearTimeout(depois); if (ligado()) depois = setTimeout(() => sincroniza(), 1800); };
/* o que dá pra aprender com o último mês e meio de corridas */
async function retrato() {
  const por = await lerCorridas(mais(hoje, -60)), l = Object.entries(por), mes = l.filter(([d]) => d >= mais(hoje, -28));
  if (mes.length < 3) return null;
  const vol = Math.round(mes.reduce((a, [, x]) => a + x.km, 0) / 4), maior = Math.floor(Math.max(...l.filter(([d]) => d >= mais(hoje, -30)).map(([, x]) => x.maior)));
  let marca = null; for (const [d, x] of l) for (const km of [5, 10, 21.0975]) if (x.maior >= km * .985 && x.maior <= km * 1.06 && x.tempo) { const seg = Math.round(x.tempo * km / x.maior), v = vdot(km, seg); if (v > 18 && v < 80 && (!marca || v > marca.v)) marca = {km, seg, em: d, v}; }
  return {vol, maior, marca: marca && {km: marca.km, seg: marca.seg, em: marca.em}};
}
