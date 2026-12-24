/* o app inteiro, do primeiro toque ao relógio. MOTOR=webkit|chromium node tudo.js */
const {serve, abre, PORTA} = require('./base.js'), falso = require('./falso.js');
let ok = 0; const ruins = [], certo = (n, c, x = '') => { if (c) ok++; else { ruins.push(n); console.log('  X', n, x); } };
const est = p => p.evaluate(() => JSON.parse(localStorage.getItem('linha42') || 'null')), txt = (p, s = '#tela') => p.locator(s).innerText();
async function comeca(o = {}) {
  const x = await abre(o), {p} = x; if (o.falso) x.S = await falso(p, o.falso);
  await p.click('[data-v=quiz]'); if (o.prova) await p.click(`[data-q=op][data-x=${o.prova}]`);
  await p.click('[data-a=qsegue]'); if (o.vol != null) { await p.evaluate(v => { const r = document.querySelector('#q-vol'); r.value = v; r.dispatchEvent(new Event('input', {bubbles: true})); }, o.vol); }
  await p.click('[data-a=qsegue]'); await p.click('[data-a=qsegue]');
  if (o.tempo) { await p.click(`[data-q=mk][data-x="${o.tempo[0]}"]`); await p.fill('#q-m', String(o.tempo[1])); await p.fill('#q-s', String(o.tempo[2])); } else await p.click('[data-q=mk][data-x="0"]');
  await p.click('[data-a=qsegue]'); await x.passa(2500); return x;
}
const liga = async x => {
  const {p} = x; await p.evaluate(() => document.addEventListener('click', e => { if (e.target.closest('[data-sai]')) e.preventDefault(); }, true));
  await p.click('#barra [data-v=caminho]'); await p.click('.linhas [data-v=relogio]'); await p.click('[data-x=garmin]'); if (await p.locator('[data-a=aqui]').count()) await p.click('[data-a=aqui]');
  await p.click('[data-a=rsegue]'); await p.click('[data-a=rsegue]'); await p.click('.pe [data-sai]'); await x.passa(700);
  await p.evaluate(k => { Object.defineProperty(navigator, 'clipboard', {value: {readText: async () => k}, configurable: true}); }, x.S.chave); await p.click('[data-a=cola]'); await x.passa(300); await p.waitForFunction(() => /mandados?,|Ligado/.test(document.querySelector('.bom')?.textContent || ''), null, {timeout: 8000}); await x.passa(300); await p.waitForTimeout(150);
};
/* nada sai pela lateral, nada cortado, tudo grande o bastante pro dedo */
const mede = p => p.evaluate(() => { const r = [], W = document.documentElement.clientWidth; if (document.documentElement.scrollWidth > W) r.push('página larga ' + document.documentElement.scrollWidth); const raiz = document.querySelector('dialog[open]') || document.body; for (const e of raiz.querySelectorAll('button,a,input,textarea,h1,h2,p,li,b,small,span')) { const b = e.getBoundingClientRect(), s = getComputedStyle(e); if (!b.width || !b.height || s.visibility === 'hidden') continue; if (b.right > W + 1 || b.left < -1) r.push('sai da tela: ' + e.textContent.slice(0, 30)); if (/^(BUTTON|A|INPUT)$/.test(e.tagName) && !e.closest('p') && (b.height < 43 || b.width < (e.closest('.sete') ? 36 : 43)) && e.type !== 'range' && !e.closest('.quando,.semana')) r.push('dedo: ' + (e.textContent || e.id).slice(0, 24) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); if (/^(H1|H2|B|BUTTON)$/.test(e.tagName) && e.scrollWidth > e.clientWidth + 2 && s.display !== 'inline') r.push('cortado: ' + e.textContent.slice(0, 30)); } return r; });

(async () => {
  const s = await serve(); let x, p, e, g;
  /* 1. perguntas */
  x = await abre(); p = x.p; await p.click('[data-v=quiz]');
  certo('Buenos Aires vem escolhida', await p.locator('[data-q=op][data-x=m]').getAttribute('aria-checked') === 'true');
  await p.click('[data-q=op][data-x=o]'); certo('outra prova sem escolher não segue', await p.locator('[data-a=qsegue]').isDisabled());
  await p.click('[data-q=data][data-x="2027-07-25"]'); certo('com prova escolhida segue', !(await p.locator('[data-a=qsegue]').isDisabled()));
  await p.click('[data-q=km][data-x="5"]'); certo('trocar a distância limpa a prova', await p.locator('[data-a=qsegue]').isDisabled());
  await p.click('[data-q=solta]'); await p.fill('#q-data', '2027-03-14'); await p.fill('#q-nome', '<b>Corrida</b> do bairro'); certo('data própria segue', !(await p.locator('[data-a=qsegue]').isDisabled()));
  await p.click('[data-a=qsegue]'); await p.click('[data-a=qsegue]');
  for (const d of [1, 3]) await p.click(`[data-q=dia][data-x="${d}"]`); certo('dois dias não segue', await p.locator('[data-a=qsegue]').isDisabled());
  await p.click('[data-q=dia][data-x="2"]'); await p.click('[data-q=longo][data-x="5"]'); await p.click('[data-a=qsegue]');
  await p.click('[data-q=mk][data-x="10"]'); await p.fill('#q-m', '10'); await p.fill('#q-s', '00'); certo('10 km em 10 min não passa', await p.locator('[data-a=qsegue]').isDisabled() && /não bate/.test(await txt(p)));
  await p.fill('#q-m', '49'); await p.fill('#q-s', '30'); await p.click('[data-a=qsegue]'); await x.passa(2500); e = await est(p);
  certo('guardou as respostas', e.cfg.provas[0].km === 5 && e.cfg.provas[0].nome === '<b>Corrida</b> do bairro' && e.cfg.dias.join() === '2,5,6' && e.cfg.longo === 5 && e.cfg.marca.seg === 2970, JSON.stringify(e.cfg));
  certo('nome com código vira texto', !(await p.locator('#tela b b').count()) && /<b>Corrida<\/b>/.test(await txt(p)));
  certo('sem erro nas perguntas', !x.erros.length, x.erros); await x.b.close();

  /* 2. dia a dia */
  x = await comeca({tempo: [10, 55, 10]}); p = x.p; await p.click('[data-a=primeiro]'); const t0 = await txt(p, 'h1');
  await p.click('[data-a=corri]'); await x.passa(3000); let ch = await txt(p, '#chegada'); certo('corri mostra até onde levou', /\+5\s*km/.test(ch) && /A primeira do plano/.test(ch) && /km pra/.test(ch) && /Faltam 1\.\d+ km até Buenos Aires/.test(ch), ch); e = await est(p); certo('o trem andou o que ela correu', Math.abs(e.feitos['2026-12-24'].m - 5) < .02 && e.linha.fim === 1870, JSON.stringify(e.linha));
  await p.click('[data-a=chkm][data-n=".5"]'); certo('acerta os km na chegada', /\+5,5\s*km/.test(await txt(p, '#chegada')) && Math.abs((await est(p)).feitos['2026-12-24'].m - 5.5) < .02); await p.click('[data-a=chkm][data-n="-.5"]'); await p.click('[data-a=chfecha]'); certo('corri marca', /Feito/.test(await txt(p)) && await txt(p, 'h1') === t0);
  await p.click('#barra [data-v=viagem]'); certo('o mapa conta', /Faltam 1\.\d+ km/.test(await txt(p, 'h1')) && /já correu 5/.test(await txt(p)) && await p.locator('.mapa').count() === 1, await txt(p)); await p.click('[data-a=todas]'); certo('todas as paradas até o fim', /Colonia del Sacramento[\s\S]*Buenos Aires/.test(await txt(p))); await p.click('#barra [data-v=hoje]'); await p.click('[data-a=km][data-n=".5"]'); e = await est(p); certo('mais meio km', e.feitos['2026-12-24'].km === 5.5, JSON.stringify(e.feitos));
  await p.click('[data-a=limpa]'); certo('desmarca', !(await est(p)).feitos['2026-12-24']);
  await p.click('[data-a=nao]'); e = await est(p); certo('não deu diz o destino do treino', /não cabe mais nesta semana/.test(await txt(p)) && e.passado['2026-12-24']?.perdeu, await txt(p));
  await p.click('#aviso button'); certo('desfazer volta', await txt(p, 'h1') === t0);
  await p.reload(); await x.passa(300); certo('recarrega em Hoje', await txt(p, 'h1') === t0);
  await p.click('[data-dia="2026-12-27"]'); certo('outro dia abre', /Longão/.test(await txt(p, 'h1')) && !(await p.locator('[data-a=corri]').count())); await p.click('[data-a=agora]');
  /* 3. mudar */
  const muda = async (f, vale = true) => { await p.click('#barra [data-a=mudar]'); await p.fill('#f-t', f); await p.press('#f-t', 'Enter'); await x.passa(1500); const t = await txt(p, '#folha'); if (vale) { await p.click('[data-a=vale]'); await x.passa(1200); } else await p.click('.fecha'); return t; };
  let t = await muda('hoje não dá', false); certo('hoje não dá explica o que acontece', /Hoje vira folga\. 8 × 1 min não cabe mais/.test(t), t);
  t = await muda('quero fazer uma meia em julho', false); certo('oferece as meias de julho', /SP City/.test(t) && /Golden Run Rio/.test(t) && /8 semanas antes/.test(t), t); certo('sem confirmar não muda', (await est(p)).cfg.provas.length === 1);
  await p.click('#barra [data-a=mudar]'); await p.fill('#f-t', 'quero fazer uma meia em julho'); await p.press('#f-t', 'Enter'); await x.passa(1500); await p.click('[data-a=esc][data-x="0"]'); await x.passa(1200); certo('trocar a opção refaz', /Golden Run Rio, 21 km entra/.test(await txt(p, '#folha'))); await p.click('[data-a=vale]'); await x.passa(1200);
  e = await est(p); certo('meia entrou', e.cfg.provas.length === 2 && e.cfg.provas.some(q => q.data === '2027-07-11')); certo('vai pro caminho', /semanas até/.test(await txt(p, 'h1')));
  await p.click('#aviso button'); await x.passa(1200); certo('desfazer tira', (await est(p)).cfg.provas.length === 1);
  t = await muda('viajo de 10 a 20 de março'); e = await est(p); certo('viagem entrou', e.cfg.fora.some(f => f.de === '2027-03-10' && f.ate === '2027-03-20'), t); certo('nenhum treino na viagem', await p.evaluate(() => true) && !Object.keys(e.frente).some(d => d >= '2027-03-10' && d <= '2027-03-20' && e.frente[d]));
  t = await muda('não consigo mais na quinta'); certo('tirou a quinta', !(await est(p)).cfg.dias.includes(3) && /Outro dia no lugar/.test(t) && /Toda quinta/.test(t), t);
  t = await muda('longão sempre no sábado'); certo('longão no sábado', (await est(p)).cfg.longo === 5, t);
  await p.click('#barra [data-a=mudar]'); await p.fill('#f-t', 'qual o sentido da vida'); await p.press('#f-t', 'Enter'); certo('diz que não entendeu', /não entendi/.test(await txt(p, '#folha')) && !(await p.locator('[data-a=vale]').count())); await p.click('.fecha');
  await p.click('#barra [data-a=mudar]'); certo('mostra a última mudança', /longão sempre no sábado/.test(await txt(p, '#folha'))); await p.click('[data-a=desfaz]'); await x.passa(500); certo('desfaz a última', (await est(p)).cfg.longo === 6);
  certo('sem erro no dia a dia', !x.erros.length, x.erros); g = await p.evaluate(() => location.hash); await x.b.close();

  /* 4. do Safari pro ícone */
  x = await comeca({tempo: [5, 27, 0]}); p = x.p; await p.click('#barra [data-v=caminho]'); await p.click('.linhas [data-v=relogio]'); await p.click('[data-x=garmin]'); certo('no Safari pede o ícone primeiro', /tela de início/i.test(await txt(p, 'h1')) || process.env.ANDROID); g = await p.evaluate(() => location.hash); await x.b.close();
  x = await abre({hash: g, instalado: true}); p = x.p; await x.passa(300); certo('o ícone abre no passo da conta', /Cria a sua conta/.test(await txt(p, 'h1')) && (await est(p)).cfg.marca.seg === 1620, await txt(p, 'h1')); certo('endereço volta ao normal', !/ir=garmin/.test(await p.evaluate(() => { document.querySelector('[data-a=rvolta]').click(); document.querySelector('[data-a=rvolta]').click(); return location.hash; }))); certo('sem erro no ícone', !x.erros.length, x.erros); await x.b.close();
  x = await abre({hash: g.replace(/&ir=.*/, '')}); p = x.p; await x.passa(300); certo('link com plano no navegador pergunta de quem é', /já traz um plano/.test(await txt(p)) && !(await est(p)), await txt(p)); await p.click('[data-a=meu]'); certo('é o meu: continua', (await est(p)).cfg.marca.seg === 1620 && await p.locator('.semana').count() === 1); await x.b.close();
  x = await abre({hash: g.replace(/&ir=.*/, '')}); await x.passa(300); await x.p.click('[data-v=abre]'); certo('não é o meu: começa do zero', /Do primeiro km/.test(await txt(x.p)) && !(await est(x.p)) && !x.erros.length, x.erros); await x.b.close();
  /* endereço mexido */
  const mau = '#c=' + Buffer.from(JSON.stringify({c: {inicio: '2026-12-24', dias: [1, 3, 5], longo: 5, vol: 20, maior: 8, marca: {km: 5, seg: 1500, em: '"><img src=x onerror=window.pego=1>'}, provas: [{id: '"><script>window.pego=1</script>', nome: '<img src=x onerror=window.pego=1>', data: '2027-09-19', km: 42.195, alvo: true}], fora: [{de: '2027-01-10', ate: '2027-01-12', motivo: '<img src=x onerror=window.pego=1>'}]}, f: {'2026-12-20': {km: '<b>'}, x: 1}})).toString('base64url');
  x = await abre({hash: mau, instalado: true}); p = x.p; await x.passa(500); for (const v of ['caminho', 'hoje']) { await p.click(`#barra [data-v=${v}]`); await x.passa(300); } certo('endereço com código não roda nada', !(await p.evaluate(() => window.pego)) && !x.erros.length, x.erros); await x.b.close();
  for (const h of ['#c=lixo', '#c=eyJjIjp7fX0', '#c=']) { x = await abre({hash: h}); await x.passa(200); certo('endereço quebrado abre do começo ' + h, /Do primeiro km/.test(await txt(x.p)) && !x.erros.length, x.erros); await x.b.close(); }

  /* 5. relógio */
  const alheio = {id: 900, category: 'WORKOUT', type: 'Ride', start_date_local: '2026-12-26T00:00:00', name: 'Pedal de outra pessoa', description: 'x'};
  x = await comeca({tempo: [10, 55, 10], falso: {}}); x.S.ev.push(alheio); p = x.p; await liga(x);
  let ev = x.S.ev.filter(v => /^linha42-/.test(v.external_id || '')); certo('treinos foram pra agenda', ev.length >= 7 && ev.every(v => v.type === 'Run' && /^- /m.test(v.description)), ev.length); certo('ninguém mexeu no treino alheio', x.S.ev.includes(alheio)); certo('diz quantos foram', new RegExp(`${ev.length} treinos mandados`).test(await txt(p)), await txt(p, '.bom'));
  x.S.log.length = 0; await p.click('[data-a=confere]'); await x.passa(300); await p.waitForTimeout(200); certo('conferir de novo não reescreve nada', !x.S.log.some(l => /^(POST|PUT|DELETE)/.test(l)), x.S.log);
  await p.click('.papel [data-v=hoje]'); await muda('longão sempre no sábado'); await x.passa(2500); await p.waitForTimeout(300); await x.passa(500);
  ev = x.S.ev.filter(v => /^linha42-/.test(v.external_id || '')); const dom = ev.find(v => v.start_date_local.startsWith('2027-01-03')), sab = ev.find(v => v.start_date_local.startsWith('2027-01-02')); certo('mudou aqui, mudou na agenda', /Longão/.test(sab?.name) && !/Longão/.test(dom?.name || ''), JSON.stringify([sab?.name, dom?.name])); certo('um treino por dia na agenda', new Set(ev.map(v => v.start_date_local)).size === ev.length); certo('treino alheio continua', x.S.ev.includes(alheio));
  g = await x.c.storageState(); const evs = x.S.ev; certo('sem erro no relógio', !x.erros.length, x.erros); await x.b.close();
  /* o que o relógio gravou volta */
  const corre = (d, km, seg, id) => ({id, type: 'Run', start_date_local: d + 'T07:10:00', distance: km * 1000, moving_time: seg, device_name: 'Garmin Forerunner 265', source: 'GARMIN_CONNECT'});
  const volta = async (dia, corridas, o = {}) => { const y = await abre({guarda: g, quando: dia + 'T09:00:00', instalado: true, hash: '#x'}); y.S = await falso(y.p, {corridas, ...o}); y.S.ev.push(...evs); if (o.fora) y.S.fora = o.fora; await y.p.reload(); await y.passa(300); await y.p.waitForTimeout(400); await y.passa(400); y.ch = await y.p.locator('#chegada[open]').count() ? await txt(y.p, '#chegada') : ''; if (y.ch) await y.p.click('[data-a=chfecha]'); return y; };
  x = await volta('2026-12-26', [corre('2026-12-24', 5.2, 1980, 1)]); e = await est(x.p); certo('a corrida do relógio move o trem sozinha', /\+5,2\s*km/.test(x.ch) && /Garmin Forerunner 265/.test(x.ch), x.ch); certo('corrida do relógio marca o dia', e.feitos['2026-12-24']?.km === 5.2 && e.feitos['2026-12-24'].rel, JSON.stringify(e.feitos)); await x.p.click('[data-dia="2026-12-24"]'); certo('diz de que relógio veio', /Garmin Forerunner 265, 33 min/.test(await txt(x.p)), await txt(x.p)); certo('sem erro na volta', !x.erros.length, x.erros); await x.b.close();
  x = await volta('2026-12-29', [corre('2026-12-24', 5.2, 1980, 1), corre('2026-12-26', 8.4, 3300, 2)]); e = await est(x.p); certo('sem corrida no domingo vira falta', e.feitos['2026-12-27']?.nao === true, JSON.stringify(e.feitos)); await x.b.close();
  x = await volta('2026-12-29', [corre('2026-12-24', 5.2, 1980, 1), corre('2026-12-27', 8.4, 3300, 2)], {toco: true}); e = await est(x.p); certo('quando a marca esconde, não inventa falta', !Object.values(e.feitos).some(f => f.nao), JSON.stringify(e.feitos)); await x.p.click('#barra [data-v=caminho]'); await x.p.click('.linhas [data-v=relogio]'); certo('e explica', /parou de mostrar/.test(await txt(x.p)), await txt(x.p)); certo('treinos seguem indo', x.S.log.some(l => /events/.test(l))); await x.b.close();
  x = await volta('2026-12-26', [], {fora: 401}); await x.p.click('#barra [data-v=caminho]'); certo('chave vencida aparece', /Parado/.test(await txt(x.p))); await x.p.click('.linhas [data-v=relogio]'); certo('e diz o que fazer', /cola uma nova/.test(await txt(x.p))); await x.p.click('[data-a=desliga]'); certo('desliga', await x.p.evaluate(() => !localStorage.getItem('linha42-chave'))); await x.b.close();

  /* esqueceu de marcar o envio: o app percebe, e percebe quando arruma */
  const conta = {name: 'T', icu_garmin_upload_workouts: false}; x = await comeca({tempo: [10, 55, 10], falso: {eu: conta}}); await liga(x); certo('avisa que falta marcar o envio', /Falta uma coisa/.test(await txt(x.p))); conta.icu_garmin_upload_workouts = true; await x.p.evaluate(() => dispatchEvent(new Event('focus'))); await x.p.waitForTimeout(300); await x.passa(200); certo('e some quando arruma', !/Falta uma coisa/.test(await txt(x.p)) && !x.erros.length, x.erros); await x.b.close();

  /* 6. apagar só leva o que é deste app */
  x = await comeca(); p = x.p; await p.evaluate(() => localStorage.setItem('outro-app', 'nao mexe')); await p.click('#barra [data-v=caminho]'); await p.click('[data-a=apaga]'); await p.click('[data-a=apagamesmo]'); await p.waitForTimeout(300); await x.passa(300); certo('apagar volta pro começo', /Do primeiro km/.test(await txt(p))); certo('e não toca em outro app do mesmo endereço', await p.evaluate(() => localStorage.getItem('outro-app')) === 'nao mexe' && !(await est(p))); await x.b.close();

  /* 7. medidas em todo tamanho */
  for (const [w, h] of [[320, 568], [375, 667], [393, 659], [430, 932]]) {
    x = await abre({w, h, falso: {}}); p = x.p; x.S = await falso(p); const ve = async n => { const r = await mede(p); certo(`${w}: ${n}`, !r.length, r.slice(0, 4)); };
    await ve('abertura'); await p.click('[data-v=quiz]'); await ve('prova'); await p.click('[data-q=op][data-x=o]'); await ve('outra prova'); await p.click('[data-q=op][data-x=m]'); await p.click('[data-a=qsegue]'); await ve('quanto'); await p.click('[data-a=qsegue]'); await ve('dias'); await p.click('[data-a=qsegue]'); await p.click('[data-q=mk][data-x="21.0975"]'); await ve('tempo'); await p.fill('#q-h', '1'); await p.fill('#q-m', '58'); await p.fill('#q-s', '20'); await p.click('[data-a=qsegue]'); await x.passa(2500); await ve('caminho');
    await p.click('#barra [data-v=viagem]'); await ve('mapa'); await p.click('#barra [data-v=hoje]'); await p.click('[data-a=corri]'); await x.passa(3000); await ve('chegada'); const cabe = await p.evaluate(() => { const b = [...document.querySelectorAll('#chegada button')].pop().getBoundingClientRect(); return Math.round(innerHeight - b.bottom); }); certo(`${w}: chegada cabe na tela`, cabe >= 0 || h < 600, cabe); await p.click('[data-a=chdesfaz]'); for (const d of ['2026-12-24', '2026-12-25', '2026-12-27']) { await p.click(`[data-dia="${d}"]`); await ve('dia ' + d); }
    await p.click('#barra [data-a=mudar]'); await p.waitForTimeout(400); await ve('folha'); await p.fill('#f-t', 'quero uma meia em julho'); await p.press('#f-t', 'Enter'); await x.passa(1500); await ve('mudança'); await p.click('[data-a=vale]'); await x.passa(1500); await ve('caminho com meia');
    await p.click('.linhas [data-v=feito]'); await ve('como foi feito'); await p.click('.volta'); await x.passa(300); await p.click('.linhas [data-v=relogio]'); await ve('marcas');
    for (const m of ['garmin', 'polar', 'apple', 'huawei']) { await p.click(`[data-x=${m}]`); for (let i = 0; i < 5; i++) { await ve(`${m} ${i}`); if (await p.locator('[data-a=aqui]').count()) await p.click('[data-a=aqui]'); else if (await p.locator('[data-a=rsegue]').count()) await p.click('[data-a=rsegue]'); else break; } while (!(await p.locator('.marcas').count())) await p.click('[data-a=rvolta]'); }
    certo(`${w}: sem erro`, !x.erros.length, x.erros); await x.b.close();
  }

  /* 8. sem internet */
  if ((process.env.MOTOR || 'webkit') === 'chromium') {
    x = await abre({sw: 'allow', quando: null, android: true}); p = x.p; await p.waitForFunction(async () => (await navigator.serviceWorker.ready).active?.state === 'activated'); await p.waitForTimeout(500); await x.c.setOffline(true); await p.reload(); await p.waitForTimeout(500); certo('abre sem internet', /Do primeiro km/.test(await txt(p))); certo('Android tem manifesto', await p.locator('link[rel=manifest]').count() === 1); await x.b.close();
  }
  console.log(`${process.env.MOTOR || 'webkit'}: ${ok} certos, ${ruins.length} errados`); s.close(); process.exit(ruins.length ? 1 : 0);
})().catch(e => { console.error('PAROU', e); process.exit(1); });
