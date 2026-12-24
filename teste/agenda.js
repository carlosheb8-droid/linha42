/* o plano inteiro na agenda do relógio, de uma vez só, e a volta de tudo que mudou no Hoje */
const {serve, abre, monta} = require('./base'), falso = require('./falso');
const ruins = []; let ok = 0; const certo = (n, v, x = '') => { if (v) ok++; else { ruins.push(n); console.log('ERRADO', n, x); } };
const txt = (p, s = 'body') => p.locator(s).first().innerText().then(t => t.replace(/\s+/g, ' ')), est = p => p.evaluate(() => JSON.parse(localStorage.getItem('linha42')));
const meus = S => S.ev.filter(v => /^linha42-/.test(v.external_id || '')), escreve = S => S.log.filter(l => /^(POST|PUT|DELETE)/.test(l));
/* o mesmo motor, fora da página, com o que está guardado nela */
const fs = require('fs'), path = require('path'), S = n => fs.readFileSync(path.join(__dirname, '../src', n + '.js'), 'utf8').replace(/^if \(typeof (?:module|require) .*$/gm, ''), roda1 = new Function(['motor', 'ajuste'].map(S).join('\n') + '\nreturn (E, h) => roda(E, h);')();
const doPlano = async (q, h = '2026-12-24') => { const e = await est(q); return Object.values(roda1(e, h).dias).filter(v => v.data >= h && v.tipo !== 'prova' && !v.foi && !e.feitos[v.data]).map(v => ({data: v.data, tipo: v.tipo})); };
const espera = async (x, n = 8) => { for (let i = 0; i < n; i++) { await x.passa(700); await x.p.waitForTimeout(90); } };
async function novo(o = {}) { const x = await abre({falso: {}, instalado: true, quando: '2026-12-24T10:00:00', ...o}); x.S = await falso(x.p, o.falso || {}); await monta(x); return x; }
async function liga(x) {
  const p = x.p; await p.click('#barra [data-v=caminho]'); await p.click('.linhas [data-v=relogio]'); await p.click('[data-x=garmin]');
  for (let i = 0; i < 4 && !(await p.locator('[data-a=jacopiei]').count()); i++) { if (await p.locator('[data-a=aqui]').count()) await p.click('[data-a=aqui]'); else await p.click('[data-a=rsegue]'); }
  await p.click('[data-a=jacopiei]'); await p.waitForTimeout(200); await p.fill('#k', 'abc123def456ghi789jkl'); await p.click('[data-a=liga]'); await espera(x);
}
const cfg = async p => { const e = await est(p), {ajustes, fora, trocas, ...c} = e.cfg; return JSON.stringify([Object.fromEntries(Object.entries(c).filter(([, v]) => v !== undefined).sort()), ajustes || {}, fora || [], trocas || [], e.feitos]); };
(async () => {
  const s = await serve();
  /* 1. tudo de uma vez */
  let x = await novo(), p = x.p; const alheio = {id: 900, category: 'WORKOUT', type: 'Ride', start_date_local: '2027-05-26T00:00:00', name: 'Pedal', description: 'x'}; x.S.ev.push(alheio); await liga(x);
  
  let e, l = meus(x.S), plano = await doPlano(p);
  certo('o plano inteiro foi pra agenda', l.length === plano.length && l.length > 100, [l.length, plano.length]);
  certo('um por dia, no dia certo', new Set(l.map(v => v.start_date_local)).size === l.length && l.every(v => plano.some(q => v.start_date_local.startsWith(q.data))));
  certo('em poucas chamadas', escreve(x.S).length <= 10 && escreve(x.S).some(v => /bulk/.test(v)), escreve(x.S));
  certo('a tela diz quantos', new RegExp(`Os ${l.length} treinos até a prova estão na agenda`).test(await txt(p)), await txt(p, '.bom'));
  certo('treino dos outros não foi tocado', x.S.ev.includes(alheio));
  x.S.log.length = 0; await p.evaluate(() => dispatchEvent(new Event('focus'))); await x.passa(61000); await p.evaluate(() => dispatchEvent(new Event('focus'))); await espera(x); certo('abrir de novo não reescreve e nem lê o resto', !escreve(x.S).length && !x.S.log.some(v => /fields=id,start/.test(v)), x.S.log);
  x.S.log.length = 0; await p.click('[data-a=confere]'); await espera(x); certo('mandar tudo agora confere até o fim, e só escreve o que falta', !escreve(x.S).length && x.S.log.some(v => /fields=id,start/.test(v)), x.S.log);
  /* sumiu um lá na frente: o botão põe de volta */
  const some = meus(x.S).find(v => v.start_date_local > '2027-04'); x.S.ev.splice(x.S.ev.indexOf(some), 1); await p.click('[data-a=confere]'); await espera(x); certo('o que sumiu volta', meus(x.S).some(v => v.external_id === some.external_id));
  /* muda o plano: a agenda inteira acompanha */
  x.S.log.length = 0; await p.click('.volta'); await p.click('#barra [data-a=mudar]'); await p.fill('#f-t', 'longão sempre no sábado'); await p.press('#f-t', 'Enter'); await x.passa(1500); await p.click('[data-a=vale]'); await espera(x, 12);
  l = meus(x.S); plano = await doPlano(p); certo('mudou o plano, mudou a agenda inteira', l.length === plano.length && plano.every(q => l.some(v => v.start_date_local.startsWith(q.data))), [l.length, plano.length]); certo('sem repetir', new Set(l.map(v => v.start_date_local)).size === l.length); certo('sem dezenas de chamadas', escreve(x.S).length < 24, escreve(x.S).length); certo('o de fora continua lá', x.S.ev.includes(alheio));
  /* ajustar um treino de daqui a dois meses */
  const longe = plano.find(q => q.data > '2027-02-20' && q.tipo === 'leve').data; await p.evaluate(d => { const b = document.createElement('button'); b.dataset.dia = d; document.body.append(b); b.click(); b.remove(); }, longe); await p.click('[data-a=ajustar]'); await p.click('#folha [data-k=jeito][data-x=tiro]'); await p.click('.f-pe [data-a=fecha]'); await espera(x); certo('treino de daqui a dois meses: ajustou aqui, mudou lá', /x/.test(meus(x.S).find(v => v.start_date_local.startsWith(longe))?.name), meus(x.S).find(v => v.start_date_local.startsWith(longe))?.name);
  certo('sem erro', !x.erros.length, x.erros);
  /* desliga: sai tudo que é do app */
  await p.click('#barra [data-v=caminho]'); await p.click('.linhas [data-v=relogio]'); await p.click('[data-a=desliga]'); await espera(x); certo('desligar limpa a agenda', !meus(x.S).length && x.S.ev.includes(alheio), meus(x.S).length); certo('e a chave', await p.evaluate(() => !localStorage.getItem('linha42-chave') && !localStorage.getItem('linha42-la'))); certo('sem erro ao desligar', !x.erros.length, x.erros); await x.b.close();

  /* 2. o Intervals não aceita lote: vai um por um */
  x = await novo({falso: {semLote: true}}); await liga(x); await espera(x, 30); plano = await doPlano(x.p); certo('sem lote, vai um por um', meus(x.S).length === plano.length, [meus(x.S).length, plano.length]); certo('e a tela diz', /treinos até a prova estão na agenda/.test(await txt(x.p)), await txt(x.p, '.bom')); await x.b.close();

  /* 3. mudou enquanto mandava: a mudança também vai */
  x = await novo({falso: {lento: 900}}); p = x.p; await liga(x); await p.click('.papel [data-v=hoje]').catch(() => p.click('#barra [data-v=hoje]')); await p.click('#barra [data-a=mudar]'); await p.fill('#f-t', 'hoje quero um leve de 4 km'); await p.press('#f-t', 'Enter'); await espera(x, 60); certo('mudou no meio do envio, foi também', /Leve 4 km/.test(meus(x.S).find(v => v.external_id === 'linha42-2026-12-24')?.name), meus(x.S).find(v => v.external_id === 'linha42-2026-12-24')?.name); certo('nada repetido', new Set(meus(x.S).map(v => v.start_date_local)).size === meus(x.S).length); plano = await doPlano(p); certo('e o plano inteiro chegou', meus(x.S).length === plano.length, [meus(x.S).length, plano.length]); await x.b.close();

  /* 4. nada no Hoje fica sem volta, nem depois de fechar o app */
  x = await novo(); p = x.p; await p.click('#barra [data-v=hoje]'); await x.passa(300);
  const FRASES = ['só tenho 30 min', 'tô morto hoje', 'hoje não dá', 'troca por tiro de 400', 'vou correr na esteira', 'passa pra amanhã', 'tô com dor no joelho', 'tô com uma dorzinha na canela', 'to gripado', 'viajo hoje e volto dia 5', 'não consigo mais na quinta', 'essa semana quero pegar leve', 'essa semana só consigo correr 2 vezes', 'longão sempre no sábado', 'quero uma meia em julho', 'aumenta o volume', 'só 3 dias por semana'];
  const zero = await cfg(p), h0 = await txt(p, 'h1');
  for (const f of FRASES) {
    await p.click('#barra [data-v=hoje]'); await p.click('#barra [data-a=mudar]'); await p.fill('#f-t', f); await p.press('#f-t', 'Enter'); await x.passa(900); if (await p.locator('[data-a=vale]').count()) { await p.click('[data-a=vale]'); await x.passa(900); } if (await p.locator('#folha[open]').count()) await p.click('.fecha');
    const mudou = await cfg(p) !== zero; await p.reload(); await x.passa(400); await p.waitForTimeout(60); if (await p.locator('#barra [data-v=hoje]').count()) await p.click('#barra [data-v=hoje]'); await x.passa(200);
    if (!mudou) { certo(`"${f}" muda alguma coisa`, false, await txt(p, 'h1')); continue; }
    const t = await txt(p, '#tela'), l = p.locator('#tela [data-a=desfaz]'); certo(`"${f}": a volta está no Hoje depois de reabrir`, await l.count() === 1, t.slice(0, 300)); if (!(await l.count())) continue;
    await l.click(); await x.passa(500); certo(`"${f}": volta igual`, await cfg(p) === zero && await txt(p, 'h1') === h0, [await txt(p, 'h1'), h0, (await cfg(p)).slice(0, 700), zero.slice(0, 700)]);
  }
  /* pelos toques também */
  for (const [n, faz] of [['não deu', () => p.click('[data-a=nao]')], ['corri', async () => { await p.click('[data-a=corri]'); await x.passa(3000); await p.click('[data-a=chfecha]'); }], ['ajustar', async () => { await p.click('[data-a=ajustar]'); await p.click('#folha [data-k=jeito][data-x=tiro]'); await p.click('.f-pe [data-a=fecha]'); }]]) {
    await faz(); await x.passa(400); await p.reload(); await x.passa(400); const b = p.locator('#tela [data-a=limpa], #tela [data-a=original]'); certo(`toque "${n}": tem volta`, await b.count() === 1, await txt(p, '#tela')); await b.click(); await x.passa(400); certo(`toque "${n}": volta igual`, await cfg(p) === zero && await txt(p, 'h1') === h0, await txt(p, 'h1'));
  }
  /* desfazer não leva junto o que veio depois */
  await p.click('#barra [data-a=mudar]'); await p.fill('#f-t', 'longão sempre no sábado'); await p.press('#f-t', 'Enter'); await x.passa(900); await p.click('[data-a=vale]'); await x.passa(900); await p.click('#barra [data-v=hoje]'); await p.click('[data-a=corri]'); await x.passa(3000); await p.click('[data-a=chfecha]'); await x.passa(300); await p.click('#tela [data-a=desfaz]'); await x.passa(400); e = await est(p); certo('desfazer uma mudança não apaga a corrida marcada depois', e.cfg.longo === 6 && e.feitos['2026-12-24']?.km > 0, JSON.stringify([e.cfg.longo, e.feitos])); await p.click('[data-a=limpa]'); await x.passa(300);
  /* a pausa de ontem ainda pega hoje: tem saída */
  await p.click('#barra [data-a=mudar]'); await p.fill('#f-t', 'viajo hoje e volto dia 5'); await p.press('#f-t', 'Enter'); await x.passa(900); await p.click('[data-a=vale]'); await x.passa(600); g = await x.c.storageState(); certo('sem erro', !x.erros.length, x.erros); await x.b.close();
  x = await abre({guarda: g, quando: '2026-12-26T09:00:00', instalado: true}); p = x.p; await x.passa(300); certo('no meio da viagem: dá pra voltar antes', await p.locator('[data-a=voltei]').count() === 1, await txt(p, '#tela')); await p.click('[data-a=voltei]'); await x.passa(400); e = await est(p); certo('voltou antes', !e.cfg.fora.some(f => f.ate >= '2026-12-26') && !(await p.locator('[data-a=voltei]').count()), JSON.stringify(e.cfg.fora)); certo('sem erro na volta', !x.erros.length, x.erros); await x.b.close();
  console.log(`agenda e volta, ${process.env.MOTOR || 'webkit'}: ${ok} certos, ${ruins.length} errados`); s.close(); process.exit(ruins.length ? 1 : 0);
})().catch(e => { console.error('PAROU', e); process.exit(1); });
let g;
