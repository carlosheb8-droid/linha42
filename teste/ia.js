/* o treinador: o que ele manda vira plano do jeito certo, o que não presta cai, e sem ele o app continua de pé */
const {serve, abre, monta} = require('./base'), falsa = require('./falsaia');
const espera = async (x, n = 4) => { for (let i = 0; i < n; i++) { await x.passa(300); await x.p.waitForTimeout(35); } };
let ruim = 0, tot = 0; const ok = (n, c, d) => { tot++; if (!c) ruim++; if (!c || process.env.TUDO) console.log(c ? 'ok   ' : 'FALHA', n, c ? '' : JSON.stringify(d ?? '').slice(0, 700)); };
const novo = async (o = {}, S = {}) => { const x = await abre({instalado: true, motor: process.env.MOTOR || 'chromium', ...o}); x.S = await falsa(x.p, S); if (o.semPlano) return x; await monta(x); await x.p.click('[data-a=primeiro]').catch(() => {}); await espera(x); return x; };
const E = x => x.p.evaluate(() => JSON.parse(localStorage.getItem('linha42')));
const abreP = async x => { if (!await x.p.locator('#folha[open] #papo').count()) { await x.p.click('#barra [data-a=mudar]'); await espera(x, 2); } };
const diz = async (x, t, n) => { await abreP(x); await x.p.fill('#f-t', t); await x.p.press('#f-t', 'Enter'); await espera(x, n); };
const ultimo = async x => (await x.p.locator('#papo .dele').last().innerText()).replace(/\s+/g, ' ');
const so = o => ({fala: 'Feito.', pediu: true, ordens: [].concat(o)});
const H = '2026-12-24';
(async () => { const s = await serve(); let x, p;
  /* 1. cada ordem dele, com frase que não passa pelas regras */
  x = await novo(); p = x.p; const base = await E(x);
  const casos = [
    ['ajustar minutos', {faz: 'ajustar', dia: H, minutos: 25}, e => e.cfg.ajustes[H]?.min === 25, 1],
    ['ajustar tipo', {faz: 'ajustar', dia: '2026-12-26', tipo: 'subida'}, e => e.cfg.ajustes['2026-12-26']?.jeito === 'subida', 1],
    ['ajustar tiros', {faz: 'ajustar', dia: H, tipo: 'tiro', vezes: 6, metros: 400}, e => e.cfg.ajustes[H]?.n === 6 && e.cfg.ajustes[H]?.dist === .4, 1],
    ['esteira', {faz: 'ajustar', dia: H, onde: 'esteira'}, e => e.cfg.ajustes[H]?.onde === 'esteira', 1],
    ['mais leve', {faz: 'ajustar', dia: H, esforco: 'menos'}, e => e.cfg.ajustes[H]?.forca === -1, 1],
    ['montar', {faz: 'montar', dia: H, nome: 'Escada', porque: 'Pra variar', partes: [{nome: 'Aquece', minutos: 8, ritmo: 'leve'}, {nome: 'Forte', vezes: 4, metros: 300, ritmo: '5k', descanso_min: 1, descanso_como: 'andando'}, {nome: 'Solta', minutos: 5, ritmo: 'solto'}]}, e => e.cfg.ajustes[H]?.livre?.partes.length === 3 && e.cfg.ajustes[H].livre.partes[1].x === 4 && e.cfg.ajustes[H].livre.partes[1].q.km === .3, 1],
    ['passar pra dia livre', {faz: 'passar', dia: H, para: '2026-12-25'}, e => e.cfg.trocas.length === 1, 1],
    ['folga hoje', {faz: 'folga', dia: H}, e => e.feitos[H]?.nao === true, 1],
    ['folga outro dia', {faz: 'folga', dia: '2026-12-29'}, e => e.cfg.fora.some(f => f.de === '2026-12-29' && f.ate === '2026-12-29'), 0],
    ['pausar', {faz: 'pausar', dia: '2027-01-10', ate: '2027-01-20', corre: false, motivo: 'viagem'}, e => e.cfg.fora.some(f => f.ate === '2027-01-20' && !f.corre), 0],
    ['pausar correndo leve', {faz: 'pausar', dia: '2027-01-10', ate: '2027-01-20', corre: true, motivo: 'viagem'}, e => e.cfg.fora.some(f => f.corre), 0],
    ['dias', {faz: 'dias', dias: ['seg', 'qua', 'sab']}, e => e.cfg.dias.join() === '0,2,5', 0],
    ['longao', {faz: 'longao', dia_semana: 'sab'}, e => e.cfg.longo === 5, 0],
    ['volume', {faz: 'volume', esforco: 'menos'}, e => e.cfg.ajuste === -1, 0],
    ['gosto', {faz: 'gosto', fortes: 1, tipo: 'subida'}, e => e.cfg.gosto?.fortes === 1 && e.cfg.gosto.tipo === 'subida', 0],
    ['prova conhecida', {faz: 'prova', dia: '2027-07-04', km: 21}, e => e.cfg.provas.length === 2, 0],
    ['tempo', {faz: 'tempo', km: 10, segundos: 3000}, e => e.cfg.marca.seg === 3000, 0]
  ];
  for (const [n, o, prova, ja] of casos) {
    x.S.responde = () => so(o); await diz(x, 'uma coisa bem comprida que as regras do aplicativo não entendem: ' + n);
    const pend = await p.locator('#papo [data-a=vale]').count(); ok(n + (ja ? ': vale na hora' : ': mostra antes'), ja ? !pend : pend === 1, await ultimo(x));
    if (pend) { ok(n + ': nada muda antes do sim', JSON.stringify((await E(x)).cfg) === JSON.stringify(base.cfg)); await p.locator('#papo [data-a=vale]').last().click(); await espera(x); }
    ok(n + ': entrou no plano', prova(await E(x)), (await E(x)).cfg);
    if (await p.locator('#papo [data-a=desfaz]').count()) await p.locator('#papo [data-a=desfaz]').last().click(); else await p.locator('#aviso button').click(); await espera(x);
    const d = await E(x); ok(n + ': desfaz volta igual', JSON.stringify(d.cfg) === JSON.stringify(base.cfg) && JSON.stringify(d.feitos) === JSON.stringify(base.feitos), [d.cfg, d.feitos]);
  }
  /* corrida contada: abre a chegada */
  x.S.responde = () => so({faz: 'correu', dia: H, km: 6, segundos: 2200}); await diz(x, 'uma coisa bem comprida que as regras do aplicativo não entendem mesmo'); await espera(x);
  if (await p.locator('#papo [data-a=esc]').count()) { await p.locator('#papo [data-a=esc]').last().click(); await espera(x); if (await p.locator('#papo [data-a=vale]').count()) await p.locator('#papo [data-a=vale]').last().click(); await espera(x, 8); }
  ok('corrida contada entra', (await E(x)).feitos[H]?.km === 6, (await E(x)).feitos); ok('chegada abre', await p.locator('#chegada[open]').count() === 1);
  await espera(x, 8); ok('e ele comenta a corrida', /Feito|Tudo certo/.test(await p.locator('#achou').innerText().catch(() => '')) || await p.locator('#achou').isHidden()); await p.click('[data-a=chfecha]'); await espera(x);
  ok('sem erro na página', !x.erros.length, x.erros); await x.b.close();

  /* 2. lixo não passa */
  x = await novo(); p = x.p; const b2 = await E(x);
  const lixo = [{faz: 'explodir'}, {faz: 'ajustar', dia: '2026-12-01', minutos: 30}, {faz: 'ajustar', dia: '2026-13-45', minutos: 30}, {faz: 'ajustar', dia: H, minutos: 9999}, {faz: 'ajustar', dia: H}, {faz: 'montar', dia: H, partes: []}, {faz: 'montar', dia: H, partes: [{nome: 'x'}]}, {faz: 'passar', dia: H, para: '2031-01-01'}, {faz: 'dias', dias: ['seg']}, {faz: 'dias', dias: 'todos'}, {faz: 'prova', dia: 'amanhã', km: 21}, {faz: 'tempo', km: 10, segundos: 20}, {faz: 'correu', dia: '2027-05-05', km: 10}, {faz: 'gosto', fortes: 9}, null, 'oi', 7];
  x.S.responde = () => so(lixo); await diz(x, 'uma coisa bem comprida que as regras do aplicativo não entendem mesmo'); ok('ordem ruim cai toda', JSON.stringify((await E(x)).cfg) === JSON.stringify(b2.cfg) && !await p.locator('#papo [data-a=vale]').count(), await ultimo(x));
  x.S.responde = () => so({faz: 'montar', dia: H, nome: 'Loucura', partes: [{nome: 'Aquece', km: 5, ritmo: 'leve'}, {nome: 'Forte', vezes: 20, km: 1, ritmo: 'tiro', descanso_min: 1}, {nome: 'Solta', km: 5, ritmo: 'solto'}]}); await diz(x, 'monta um treino absurdo de vinte tiros de um quilômetro pra hoje');
  const lv = (await E(x)).cfg.ajustes[H]?.livre; ok('dose exagerada encolhe', lv && lv.partes.find(q => q.x).x <= 6 && /Encurtei/.test(await ultimo(x)), [lv, await ultimo(x)]); await p.locator('#papo [data-a=desfaz]').last().click(); await espera(x);
  x.S.responde = () => ({fala: '<img src=x onerror=alert(1)> **negrito** — teste 🏃', pediu: false, ordens: [], sugere: ['<b>oi</b>']}); await diz(x, 'me fala alguma coisa sobre corrida?'); const tx = await ultimo(x); ok('texto passa a limpo e escapado', !await p.locator('#papo img').count() && !/\*\*|—|🏃/.test(tx) && /<img/.test(tx), tx);
  /* ideia dele, sem a pessoa pedir: pergunta antes */
  x.S.responde = () => ({fala: 'Eu trocaria por um leve.', pediu: false, ordens: [{faz: 'ajustar', dia: H, tipo: 'leve'}]}); await diz(x, 'dormi mal, você acha que vale correr hoje?'); ok('ideia dele espera o sim', await p.locator('#papo [data-a=vale]').count() === 1 && !(await E(x)).cfg.ajustes?.[H], await ultimo(x));
  await p.locator('#papo [data-a=naovale]').click(); await espera(x); ok('deixar mantém tudo', !(await E(x)).cfg.ajustes?.[H] && /Ficou como estava/.test(await ultimo(x)), await ultimo(x));
  await diz(x, 'dormi mal, você acha que vale correr hoje mesmo?'); await diz(x, 'e amanhã, o que eu faço?'); ok('seguir a conversa solta a ideia antiga', await p.locator('#papo [data-a=vale]').count() === 1); await p.locator('#papo [data-a=vale]').click(); await espera(x); ok('aceitar vale', (await E(x)).cfg.ajustes[H]?.jeito === 'leve');
  /* muitos dias de uma vez: mostra antes */
  x.S.responde = () => so(['2026-12-26', '2026-12-27', '2026-12-29', '2026-12-31', '2027-01-02'].map(dia => ({faz: 'ajustar', dia, esforco: 'menos'}))); await diz(x, 'essas duas semanas vão ser corridas no trabalho, alivia todos os treinos'); ok('cinco dias de uma vez mostra antes', await p.locator('#papo [data-a=vale]').count() === 1, await ultimo(x));
  /* guarda e esquece */
  x.S.responde = () => ({fala: 'Combinado.', pediu: true, ordens: [{faz: 'lembrar', nota: 'Corre às 6h, antes do trabalho'}]}); await diz(x, 'lembra que eu corro às seis da manhã antes do trabalho, tá?'); ok('guarda o que a pessoa pediu', (await E(x)).notas?.length === 1 && /Guardei/.test(await ultimo(x)), await ultimo(x));
  x.S.responde = () => ({fala: 'Oi.', pediu: false, ordens: []}); await diz(x, 'qual foi o último treino que eu fiz, você lembra?'); const pd = x.S.pedidos[x.S.pedidos.length - 1]; ok('e leva na próxima', /Corre às 6h/.test(pd.retrato)); ok('com a conversa de antes', pd.b.contents.length > 3 && pd.b.contents[0].role === 'user', pd.b.contents.length);
  ok('conta da casa: passe e sem chave de ninguém', pd.h['x-firebase-appcheck'] === 'passe' && /firebasevertexai/.test(pd.url) && x.S.passes === 1, [pd.h, x.S.passes]);
  await p.click('#folha [data-a=fecha]'); await espera(x); await p.click('#barra [data-v=caminho]'); await espera(x); await p.click('[data-a=treinador]'); await espera(x); ok('aparece nos ajustes', /Corre às 6h/.test(await p.innerText('#tr-c'))); await x.foto('tr', {}); await p.click('[data-a=tiranota]'); await espera(x); ok('dá pra tirar', !(await E(x)).notas.length);
  /* recarrega: a conversa continua lá, e dá pra apagar */
  await p.click('#folha [data-a=fecha]'); await p.reload(); await espera(x); await abreP(x); ok('a conversa fica no aparelho', await p.locator('#papo .meu').count() > 3); await p.click('#folha [data-a=fecha]'); await p.click('#barra [data-v=caminho]'); await espera(x); await p.click('[data-a=treinador]'); await espera(x); await p.click('[data-a=apagapapo]'); await espera(x); await p.click('#folha [data-a=fecha]'); await abreP(x); ok('apagou', await p.locator('#papo .meu').count() === 0);
  ok('sem erro na página', !x.erros.length, x.erros); await x.b.close();

  /* 2b. o texto tem que bater com o que mudou, e ordem que falta é pedida de novo */
  x = await novo(); p = x.p; let vez = 0;
  x.S.responde = () => vez++ ? so({faz: 'ajustar', dia: H, minutos: 25}) : ({fala: 'Ajustei o treino de hoje.', pediu: true, ordens: []}); await diz(x, 'uma coisa bem comprida que as regras do aplicativo não entendem mesmo', 8); ok('disse que mexeu sem ordem: pede de novo', vez === 2 && (await E(x)).cfg.ajustes[H]?.min === 25, [vez, await ultimo(x)]); await p.locator('#papo [data-a=desfaz]').last().click(); await espera(x);
  vez = 0; x.S.responde = () => { vez++; return {fala: 'Montei uma pirâmide pra hoje.', pediu: true, ordens: [{faz: 'montar', dia: H, tipo: 'variado', vezes: 10}]}; }; await diz(x, 'me monta uma pirâmide pra hoje', 8); ok('duas vezes sem partes: diz que não deu', vez === 2 && /Não consegui/.test(await ultimo(x)) && !/Montei/.test(await ultimo(x)) && !(await E(x)).cfg.ajustes?.[H], [vez, await ultimo(x)]); ok('treino montado vai com o aviso', /tem que trazer a ordem montar/.test(x.S.pedidos[x.S.pedidos.length - 1].retrato));
  x.S.responde = () => ({ordens: [{faz: 'ajustar', dia: H, minutos: 25}], pediu: true, fala: 'Mais curto hoje, pra sobrar perna. A sua semana fica com 71 km.', sugere: ['Quer tirar o de sábado?', 'E o longão?']}); await diz(x, 'uma coisa bem comprida que as regras do aplicativo não entendem mesmo', 6); const tn = await ultimo(x); ok('número inventado cai, o resto fica', /sobrar perna/.test(tn) && !/71/.test(tn), tn); ok('sugestão é na voz de quem corre', !/Quer tirar/.test(tn) && /E o longão/.test(tn), tn); await p.locator('#papo [data-a=desfaz]').last().click(); await espera(x);
  x.S.responde = () => ({ordens: [{faz: 'ajustar', dia: H, minutos: 25}], pediu: true, fala: 'Ficou com 71 km.'}); await diz(x, 'uma coisa bem comprida que as regras do aplicativo não entendem mesmo', 6); const tv = await ultimo(x); ok('se sobrar nada, fala o app', !/71/.test(tv) && /De uns|Ficam/.test(tv), tv); await p.locator('#papo [data-a=desfaz]').last().click(); await espera(x);
  x.S.responde = () => 'Nao, voce ja fez oito quilometros em cinquenta e dois minutos'; await diz(x, 'e aí, como eu tô indo nessa história toda?', 6); ok('acento e algarismo no lugar', /Não, você já fez 8 km em 52 minutos/.test(await ultimo(x)), await ultimo(x));
  x.S.responde = () => ({ordens: [{faz: 'dias', longao: 'sábado', dias_semana: ['qui', 'sab', 'dom']}], pediu: true, fala: 'Feito.'}); await diz(x, 'troca meu longão pra ser sempre no sábado e tira a corrida de terça', 6); await p.locator('#papo [data-a=vale]').last().click(); await espera(x); const dz = await E(x); ok('dias e longão na mesma ordem', dz.cfg.dias.join() === '3,5,6' && dz.cfg.longo === 5, dz.cfg); await p.locator('#aviso button').click(); await espera(x);
  x.S.responde = () => so({faz: 'pausar', dia: '2027-01-10', ate: '2027-01-20', corre: true, motivo: 'viagem', onde: 'esteira'}); await diz(x, 'viajo dia 10 de janeiro e volto dia 20, no hotel só tem esteira', 6); await p.locator('#papo [data-a=vale]').last().click(); await espera(x); const ve = await E(x); ok('viagem com esteira', ve.cfg.fora.some(f => f.corre) && Object.entries(ve.cfg.ajustes).filter(([d, a]) => d >= '2027-01-10' && d <= '2027-01-20' && a.onde === 'esteira').length > 2, ve.cfg.ajustes); await p.locator('#aviso button').click(); await espera(x); ok('e desfaz', !Object.keys((await E(x)).cfg.ajustes || {}).length, (await E(x)).cfg.ajustes);
  x.S.responde = () => ({ordens: [{faz: 'lembrar', nota: 'Não gosta de pista'}], pediu: true, fala: 'Anotado.'}); await diz(x, 'lembra que eu não gosto de correr em pista', 5); ok('lembrar não mexe no treino', !(await E(x)).cfg.ajustes?.[H] && (await E(x)).notas?.length === 1, await E(x)); await diz(x, 'odeio correr em pista', 5); ok('odiar pista não põe na pista', !(await E(x)).cfg.ajustes?.[H]?.onde);
  await x.c.setOffline(true); await espera(x); await diz(x, 'anota que eu corro com a Bia na quinta', 4); ok('sem internet, guarda mesmo assim', (await E(x)).notas?.length === 2, (await E(x)).notas); await x.c.setOffline(false); ok('sem erro na página', !x.erros.filter(e => !/net::|Failed to load/.test(e)).length, x.erros); await x.b.close();

  /* 3. quando ela não responde */
  for (const [n, r, S2] of [['limite', {status: 429}], ['erro', {status: 500}], ['sem rede', {}, {rede: true}], ['captcha bloqueado', {}, {semCaptcha: true}], ['passe negado', {}, {semPasse: true}], ['resposta sem pé nem cabeça', 'blablabla sem json'], ['json cortado', '{"fala": "Sai leve hoje, e guar']]) {
    x = await novo({}, {responde: () => r, ...S2}); p = x.p; await diz(x, 'me explica por que o meu longão cresce tão devagar nesse plano?', 14); const t = await ultimo(x);
    if (n === 'resposta sem pé nem cabeça') ok(n, /blablabla/i.test(t), t); else if (n === 'json cortado') ok(n, /Sai leve hoje, e guar/.test(t), t); else ok(n + ': responde pelas regras, e avisa', /regras do app/.test(t) && t.length > 80, t);
    await diz(x, 'me conta uma história de corredor famoso por favor', 14); const u = await ultimo(x); if (!/cabeça|cortado/.test(n)) ok(n + ': sem regra, explica e deixa tentar', await p.locator('[data-a=denovo]').count() === 1, u);
    if (n === 'limite') { x.S.responde = () => ({fala: 'Agora foi.', pediu: false, ordens: []}); await p.click('[data-a=denovo]'); await espera(x, 6); ok('tentar de novo funciona', /Agora foi/.test(await ultimo(x)), await ultimo(x)); }
    await diz(x, 'só tenho 30 min hoje'); ok(n + ': o simples continua na hora', (await E(x)).cfg.ajustes[H]?.min === 30); const er = x.erros.filter(e => !/Failed to load|status of|ERR_FAILED|net::/.test(e)); ok(n + ': sem erro na página', !er.length, er); await x.b.close();
  }
  /* o primeiro modelo calado: o segundo entra */
  x = await novo({}, {responde: (t, {m, recado}) => recado ? {status: 500} : m === 'gemini-3.1-flash-lite' ? {mudo: true} : {fala: 'Respondi eu.', pediu: false, ordens: []}}); p = x.p; await diz(x, 'me explica por que o meu longão cresce tão devagar nesse plano?', 20); ok('modelo calado não trava', /Respondi eu/.test(await ultimo(x)), [await ultimo(x), x.S.pedidos.map(q => q.m)]);
  /* parar, e fechar no meio */
  x.S.responde = () => ({mudo: true}); await abreP(x); await p.fill('#f-t', 'me explica de novo com outras palavras bem devagar?'); await p.press('#f-t', 'Enter'); await espera(x, 1); ok('dá pra parar', await p.locator('.manda-b[aria-label=Parar]').count() === 1); await p.click('.manda-b'); await espera(x, 2); ok('parou', /Parei/.test(await ultimo(x)), await ultimo(x)); await p.fill('#f-t', 'e agora me explica mais uma vez por favor?'); await p.press('#f-t', 'Enter'); await espera(x, 1); await p.click('#folha [data-a=fecha]'); await espera(x, 3); await abreP(x); ok('fechar no meio não deixa resposta pendurada', !await p.locator('#papo .pensa').count()); await x.b.close();

  /* 4. o que é simples ou de saúde não espera ninguém */
  x = await novo({}, {responde: (t, {recado}) => recado ? 'Segura no leve.' : {mudo: true}}); p = x.p; const antes = x.S.pedidos.length;
  for (const [f, re] of [['tô morto hoje', /leve/i], ['hoje vou de esteira', /esteira/], ['quero 6 tiros de 400', /400/], ['tô com dor no peito', /médico/], ['tô com febre', /febre/i], ['dor no joelho', /passada|ortopedista/], ['quero uma meia em julho', /Confirmar/], ['passa pra amanhã', /passou|Confirmar/]]) { await diz(x, f, 2); const t = await ultimo(x); ok('na hora: ' + f, re.test(t), t); }
  ok('sem gastar IA', x.S.pedidos.length === antes, x.S.pedidos.slice(antes).map(q => q.txt.slice(0, 60))); ok('sem erro na página', !x.erros.length, x.erros); await x.b.close();

  /* 5. o recado do dia */
  let nR = 0; x = await novo({}, {responde: (t, {recado}) => recado ? `Recado ${'ABCDEFGH'[nR++]} — olha o longão de domingo.` : so({faz: 'ajustar', dia: H, minutos: 20})}); p = x.p; await espera(x, 4); ok('recado aparece', /Recado A, olha/.test(await p.innerText('#recado')), await p.innerText('#recado').catch(() => 'nada'));
  await p.click('#barra [data-v=viagem]'); await espera(x, 2); await p.click('#barra [data-v=hoje]'); await espera(x, 3); ok('um por dia', nR === 1, nR); await p.reload(); await espera(x); ok('fica guardado', nR === 1 && /Recado A/.test(await p.innerText('#recado')), nR);
  await diz(x, 'só tenho 20 min hoje'); await p.click('#folha [data-a=fecha]'); await espera(x, 5); ok('treino mudou, recado novo', nR === 2 && /Recado B/.test(await p.innerText('#recado')), [nR, await p.innerText('#recado').catch(() => 'nada')]);
  await p.click('#tela [data-a=corri]'); await espera(x, 12); ok('comenta a corrida marcada', /Recado C/.test(await p.innerText('#achou')), await p.innerText('#achou').catch(() => 'nada')); await x.foto('achou'); await x.b.close();
  let nI = 0; x = await novo({}, {responde: (t, {recado}) => { if (recado) nI++; return recado ? 'Você já correu 37 km nesta semana, segura hoje.' : so({}); }}); p = x.p; await espera(x, 8); ok('recado com número inventado não aparece', nI === 2 && !await p.locator('#recado').count(), [nI, await p.innerText('#recado').catch(() => '')]); await x.b.close();
  x = await novo({}, {responde: () => ({status: 500})}); p = x.p; await espera(x, 6); ok('sem recado, sem buraco', !await p.locator('#recado').count()); await x.b.close();

  /* 6. chave própria */
  x = await novo({}, {responde: (t, {recado}) => recado ? 'Vai leve.' : {fala: 'Pela sua chave.', pediu: false, ordens: []}}); p = x.p; await p.click('#barra [data-v=caminho]'); await espera(x); await p.click('[data-a=treinador]'); await espera(x); await p.click('.abre-mais summary'); await p.fill('#ia-k', 'curta'); await p.click('#ia-form .cheio'); await espera(x); ok('chave torta avisa', /não parece/.test(await p.innerText('#ia-e')), await p.innerText('#ia-e'));
  x.S.chaveRuim = true; await p.fill('#ia-k', 'AIzaTeste1234567890abcdefghijk'); await p.click('#ia-form .cheio'); await espera(x); ok('chave recusada avisa', /não aceitou/.test(await p.innerText('#ia-e')), await p.innerText('#ia-e')); x.S.chaveRuim = false; await p.fill('#ia-k', 'AIzaTeste1234567890abcdefghijk'); await p.click('#ia-form .cheio'); await espera(x); ok('ligou', await p.locator('[data-a=tirachave]').count() === 1);
  await p.click('#folha [data-a=fecha]'); await diz(x, 'me explica por que o meu longão cresce tão devagar nesse plano?', 6); const pk = x.S.pedidos[x.S.pedidos.length - 1]; ok('usa a chave e a porta certa', pk.h['x-goog-api-key'] === 'AIzaTeste1234567890abcdefghijk' && /generativelanguage/.test(pk.url) && !pk.h['x-firebase-appcheck'], pk.url); ok('a chave não vai no texto nem no endereço', !JSON.stringify(pk.b).includes('AIzaTeste') && !(await p.evaluate(() => location.href)).includes('AIzaTeste')); await x.b.close();

  /* 7. o começo contado de um jeito que as regras não pegam */
  x = await novo({semPlano: true}, {responde: () => ({prova_km: 42, prova_data: '2027-09-19', km_por_semana: 24, maior_corrida_km: 9, dias: ['seg', 'qua', 'sex', 'dom'], longao: 'dom', tempo_km: 10, tempo_segundos: 3240, notas: ['Canela já doeu ano passado'], viagens: [{de: '2027-02-05', ate: '2027-02-12'}]})}); p = x.p; await p.click('[data-v=quiz]'); await p.fill('#c-t', 'cara, eu sonho em fazer aquela prova grande lá da Argentina, dou umas voltas no parque umas quatro vezes, coisa pouca'); await p.press('#c-t', 'Enter'); await espera(x, 5);
  if (await p.locator('.pe [data-a=qfeito]').count()) { await p.click('.pe [data-a=qfeito]'); await espera(x, 1); } ok('a IA preencheu a ficha', await p.locator('.pe [data-a=qmonta]').count() === 1, await p.innerText('.pe')); await x.foto('comeco'); await p.click('.pe [data-a=qmonta]'); await espera(x, 6); const ec = await E(x); ok('plano saiu com o que ela leu', ec.cfg.dias.length >= 3 && ec.cfg.provas.some(q => q.data === '2027-09-19') && ec.notas.length === 1 && ec.cfg.fora.length === 1, [ec.cfg, ec.notas]); ok('sem erro na página', !x.erros.length, x.erros); await x.b.close();
  x = await novo({semPlano: true}, {responde: () => ({status: 500})}); p = x.p; await p.click('[data-v=quiz]'); await p.fill('#c-t', 'quero correr uma maratona'); await p.press('#c-t', 'Enter'); await espera(x, 10); ok('sem IA o começo segue pelas regras', await p.locator('.ficha').count() === 1 && await p.locator('.conta-q .trilho, .ficha .on').count() > 0, await p.innerText('#tela')); await x.b.close();
  console.log(`treinador: ${tot - ruim} de ${tot}, falhas ${ruim}`); s.close(); process.exit(ruim ? 1 : 0);
})().catch(e => { console.log('PAROU', e.message.slice(0, 900), (e.stack || '').split('\n').filter(l => /ia\.js/.test(l)).slice(0, 3).join(' ')); process.exit(1); });
