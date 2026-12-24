/* o Google de mentira: o reCAPTCHA, o passe do app e o Gemini. responde o que o teste mandar */
module.exports = async (p, S = {}) => {
  Object.assign(S, {pedidos: [], passes: 0, responde: () => ({fala: 'Tudo certo.', pediu: false, ordens: []}), ...S});
  const cors = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'};
  await p.route('https://www.google.com/recaptcha/**', r => S.semCaptcha ? r.abort() : r.fulfill({contentType: 'text/javascript', body: 'window.grecaptcha={enterprise:{ready:f=>f(),render:()=>0,execute:async()=>"prova"}}'}));
  await p.route('https://content-firebaseappcheck.googleapis.com/**', r => { if (r.request().method() === 'OPTIONS') return r.fulfill({status: 204, headers: cors}); S.passes++; return S.semPasse ? r.fulfill({status: 403, headers: cors, body: '{}'}) : r.fulfill({headers: cors, contentType: 'application/json', body: JSON.stringify({token: 'passe', ttl: '86400s'})}); });
  const gem = async r => {
    const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({status: 204, headers: cors});
    if (/\/models\?/.test(q.url())) return r.fulfill({status: S.chaveRuim ? 400 : 200, headers: cors, body: S.chaveRuim ? '{"error":{"message":"API key not valid"}}' : '{"models":[]}'});
    if (S.rede) return r.abort();
    const b = q.postDataJSON(); if (!b.contents) console.log('SEM CONTENTS', q.method(), q.url(), String(q.postData()).slice(0, 400)); const m = /models\/([\w.-]+):/.exec(q.url())[1], h = await q.allHeaders(), pergunta = b.contents[b.contents.length - 1].parts[0].text, txt = pergunta.split('MENSAGEM DA PESSOA: ')[1] || pergunta;
    S.pedidos.push({m, b, h, txt, url: q.url(), sistema: b.systemInstruction.parts[0].text, retrato: pergunta, forma: !!b.generationConfig.responseSchema});
    let o = typeof S.responde === 'function' ? await S.responde(txt, {m, b, recado: /RECADO DE HOJE|A CORRIDA QUE ENTROU/.test(pergunta), comeco: /separa, do texto/.test(b.systemInstruction.parts[0].text)}) : S.responde;
    if (o?.status) return r.fulfill({status: o.status, headers: cors, body: o.corpo || '{"error":{"message":"x"}}'});
    if (o?.mudo) return;
    const t = typeof o === 'string' ? o : JSON.stringify(o), pd = t.match(/[\s\S]{1,40}/g) || [''];
    return r.fulfill({headers: cors, contentType: 'text/event-stream', body: pd.map(x => `data: ${JSON.stringify({candidates: [{content: {parts: [{text: x}]}}]})}\r\n\r\n`).join('')});
  };
  await p.route('https://firebasevertexai.googleapis.com/**', gem); await p.route('https://generativelanguage.googleapis.com/**', gem);
  return S;
};
