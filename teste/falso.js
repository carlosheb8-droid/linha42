/* um Intervals de mentira, na memória */
module.exports = async (p, {corridas = [], eu = {name: 'Teste', icu_garmin_upload_workouts: true}, chave = 'abc123def456ghi789jkl', toco = false, semLote = false, lento = 0} = {}) => {
  const S = {ev: [], ac: corridas, log: [], id: 1, chave, fora: 0};
  await p.route('https://intervals.icu/api/**', async r => {
    const q = r.request(), u = new URL(q.url()), m = q.method(), h = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*'};
    if (m === 'OPTIONS') return r.fulfill({status: 200, headers: h});
    S.log.push(m + ' ' + u.pathname.replace('/api/v1/athlete/0', '') + u.search);
    if (S.fora) return r.fulfill({status: S.fora, headers: h, body: ''});
    if (q.headers().authorization !== 'Basic ' + Buffer.from('API_KEY:' + S.chave).toString('base64')) return r.fulfill({status: 403, headers: h, body: '{}'});
    const c = u.pathname.replace('/api/v1/athlete/0', ''), j = (o, s = 200) => r.fulfill({status: s, headers: h, contentType: 'application/json', body: JSON.stringify(o)}), de = u.searchParams.get('oldest'), ate = (u.searchParams.get('newest') || '').slice(0, 10);
    if (c === '') return j(eu);
    if (c === '/activities') return j(S.ac.filter(a => a.start_date_local.slice(0, 10) >= de && a.start_date_local.slice(0, 10) <= ate).map(a => toco ? {id: a.id, start_date_local: a.start_date_local, source: 'GARMIN_CONNECT'} : a));
    if (c === '/events' && m === 'GET') { const cp = u.searchParams.get('fields')?.split(','); return j(S.ev.filter(e => e.start_date_local.slice(0, 10) >= de && e.start_date_local.slice(0, 10) <= ate).map(e => cp ? Object.fromEntries(cp.filter(k => e[k] != null).map(k => [k, e[k]])) : e)); }
    if (c === '/events' && m === 'POST') { const e = {id: S.id++, ...q.postDataJSON()}; S.ev.push(e); return j(e); }
    if (/^\/events\/bulk/.test(c)) {
      if (semLote) return j({status: 500}, 500);
      if (lento) await new Promise(r => setTimeout(r, lento));
      if (c === '/events/bulk' && m === 'POST') { const l = q.postDataJSON().map(e => ({id: S.id++, ...e, description: e.description + ' '})); S.ev.push(...l); return j(l); }
      if (c === '/events/bulk-delete' && m === 'PUT') { const ids = new Set(q.postDataJSON().map(e => e.id)); S.ev = S.ev.filter(e => !ids.has(e.id)); return j({eventsDeleted: ids.size}); }
    }
    const id = +c.split('/')[2], i = S.ev.findIndex(e => e.id === id);
    if (m === 'PUT') { S.ev[i] = {...S.ev[i], ...q.postDataJSON()}; return j(S.ev[i]); }
    if (m === 'DELETE') { S.ev.splice(i, 1); return j({}); }
    j({}, 404);
  });
  return S;
};
