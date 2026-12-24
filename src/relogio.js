/* relogio.js: o plano escreve no calendário do Intervals.icu, e o Intervals passa pro relógio.
   A chave fica só neste aparelho e só vai pro próprio Intervals */
const API = 'https://intervals.icu/api/v1/athlete/0', CHAVE = 'linha42-chave', LA = 'linha42-la';
const le = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } }, grava = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const guardaR = () => grava('linha42-relogio', R), falha = code => Object.assign(new Error(code), {code}), ligado = () => !!le(CHAVE, null);
const R = {em: 0, erro: '', mandou: 0, recusou: '', ...le('linha42-relogio', {})};
async function inter(cam, {metodo = 'GET', corpo, chave = le(CHAVE, null)} = {}) {
  if (!chave) throw falha('sem');
  let r;
  try { r = await fetch(API + cam, {method: metodo, headers: {Authorization: 'Basic ' + btoa('API_KEY:' + chave), ...(corpo && {'Content-Type': 'application/json'})}, body: corpo && JSON.stringify(corpo), signal: AbortSignal.timeout?.(25000)}); } catch { throw falha('rede'); }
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
/* deixa os próximos 14 dias do calendário iguais ao plano. só mexe no que este app criou */
async function mandaTreinos() {
  const la = le(LA, {}), fim = mais(hoje, 13), l = (await inter(`/events?oldest=${hoje}&newest=${fim}&category=WORKOUT`) || []).filter(e => /^linha42-/.test(e.external_id || '')), por = {};
  for (const e of l) (por[String(e.start_date_local).slice(0, 10)] ??= []).push(e);
  let mandou = 0;
  for (let d = hoje; d <= fim; d = mais(d, 1)) {
    const f = E.feitos[d], x = pl.dias[d], [e, ...sobra] = por[d] || [];
    if (f && !f.nao) continue;
    const q = x && x.tipo !== 'prova' && !f?.nao && !x.foi ? treinoI(x, pl.r) : null;
    for (const s of q ? sobra : por[d] || []) { await inter(`/events/${s.id}`, {metodo: 'DELETE'}); mandou++; }
    if (!q) continue;
    if (e && e.name === q.nome && (liso(e.description) === liso(q.texto) || la[d]?.[0] === liso(q.texto) && la[d][1] === liso(e.description))) continue;
    const n = await inter(e ? `/events/${e.id}` : '/events?upsertOnUid=false', {metodo: e ? 'PUT' : 'POST', corpo: {category: 'WORKOUT', type: 'Run', start_date_local: d + 'T00:00:00', name: q.nome, description: q.texto, external_id: 'linha42-' + d}});
    la[d] = [liso(q.texto), liso(n?.description ?? q.texto)]; mandou++;
  }
  for (const d in la) if (d < hoje) delete la[d];
  grava(LA, la);
  R.recusou = l.find(e => e.push_errors?.length)?.start_date_local?.slice(0, 10) || '';
  return mandou;
}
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
  for (const d in por) { const f = E.feitos[d]; if (!f || f.nao || f.km !== por[d].km) { anota(E, pl, d, {km: por[d].km, seg: por[d].seg, rel: true}, hoje); novo = true; }
    /* prova ou teste corrido: o tempo dele passa a valer pros ritmos */
    const x = E.passado[d] || pl.dias[d], v = x && (x.tipo === 'prova' && x.km >= 4.5 ? x.km : x.tipo === 'teste' ? 5 : 0); if (v && por[d].tempo && Math.abs(por[d].maior - v) / v < .05 && E.cfg.marca?.em !== d) { E.cfg.marca = {km: v, seg: Math.round(por[d].tempo * v / por[d].maior), em: d}; novo = true; } }
  if (R.desde && !R.cego && Object.keys(por).length) for (let d = [R.desde, E.cfg.inicio, mais(hoje, -13)].sort()[2]; d < hoje; d = mais(d, 1)) if (!E.feitos[d] && (d in E.passado ? E.passado[d] : pl.dias[d])) { anota(E, pl, d, {nao: true, rel: true}, hoje); novo = true; }
  return novo;
}
let indo = null, depois = 0;
/* lê, refaz o plano se precisar e manda o que mudou */
function sincroniza() {
  if (!ligado() || !E.cfg) return Promise.resolve();
  return indo ??= (async () => {
    const antes = viagem().pos, ja = naViagem();
    try { if (await lerRelogio()) { calcula(); salva(); pinta(); const n = naViagem().filter(d => E.feitos[d].rel && !ja.includes(d)).pop(); if (n && vista === 'hoje' && !$('dialog[open]')) abreChegada(n, antes); } const n = await mandaTreinos(); Object.assign(R, {em: Date.now(), erro: '', mandou: n}); }
    catch (e) { R.erro = e.code || 'erro'; }
    guardaR(); indo = null; pintaRelogio();
  })();
}
const marcaEnvio = () => { clearTimeout(depois); if (ligado()) depois = setTimeout(sincroniza, 1800); };
/* o que dá pra aprender com o último mês e meio de corridas */
async function retrato() {
  const por = await lerCorridas(mais(hoje, -60)), l = Object.entries(por), mes = l.filter(([d]) => d >= mais(hoje, -28));
  if (mes.length < 3) return null;
  const vol = Math.round(mes.reduce((a, [, x]) => a + x.km, 0) / 4), maior = Math.floor(Math.max(...l.filter(([d]) => d >= mais(hoje, -30)).map(([, x]) => x.maior)));
  let marca = null; for (const [d, x] of l) for (const km of [5, 10, 21.0975]) if (x.maior >= km * .985 && x.maior <= km * 1.06 && x.tempo) { const seg = Math.round(x.tempo * km / x.maior), v = vdot(km, seg); if (v > 18 && v < 80 && (!marca || v > marca.v)) marca = {km, seg, em: d, v}; }
  return {vol, maior, marca: marca && {km: marca.km, seg: marca.seg, em: marca.em}};
}
