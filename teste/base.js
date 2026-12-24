/* servidor da página e navegador de teste, no tamanho de um iPhone */
const http = require('http'), fs = require('fs'), path = require('path'), pw = require('playwright');
const RAIZ = path.join(__dirname, '../pub'), TIPO = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain'};
const PORTA = +process.env.PORTA || 8142;
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { const u = new URL(q.url, 'http://x'), p = u.pathname.replace(/^\/linha42\//, '') || 'index.html', f = path.join(RAIZ, p === 'index.html' || p.endsWith('/') ? 'index.html' : p); if (!u.pathname.startsWith('/linha42/') || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache'}); fs.createReadStream(f).pipe(r); }).listen(PORTA, () => ok(s)); });
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
async function abre({motor = process.env.MOTOR || 'webkit', w = 390, h = 844, quando = '2026-12-24T10:00:00', android = false, hash = '', sw = 'block', guarda, instalado = false, reduz} = {}) {
  const b = await pw[motor].launch(), c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: 2, isMobile: motor !== 'firefox', hasTouch: true, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', userAgent: android ? ANDROID : IPHONE, serviceWorkers: sw, reducedMotion: reduz ? 'reduce' : 'no-preference', storageState: guarda});
  const p = await c.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  if (instalado) await p.addInitScript(() => Object.defineProperty(navigator, 'standalone', {value: true}));
  if (quando) await p.clock.install({time: new Date(quando + '-03:00')});
  /* a IA de mentira responde sempre: teste nenhum sai pra internet */
  const S_ia = await require('./falsaia')(p);
  await p.goto(`http://localhost:${PORTA}/linha42/${hash}`);
  return {b, c, p, erros, S_ia, passa: ms => p.clock.runFor(ms), foto: (n, o = {}) => p.screenshot({path: `/tmp/l42-${n}.png`, ...o})};
}
/* passa pelo começo contando tudo de uma vez */
const CONTA_TUDO = 'Quero a maratona de Buenos Aires. Corro 20 km por semana, terça, quinta, sábado e domingo, a maior foi 8 km. Fiz 10 km em 55:10';
async function monta(x, txt = CONTA_TUDO) { const {p, passa} = x; await p.click('[data-v=quiz]'); await p.fill('#c-t', txt); await p.press('#c-t', 'Enter'); await passa(900); if (await p.locator('.pe [data-a=qfeito]').count()) { await p.click('.pe [data-a=qfeito]'); await passa(300); } await p.click('.pe [data-a=qmonta]'); await passa(2500); }
/* toca num botão de frase pronta, que passa pelas regras. o que é digitado vai pra IA */
const toca = (p, f) => p.evaluate(f => { const b = document.createElement('button'); b.dataset.a = 'ex'; b.dataset.t = f; document.querySelector('#papo').append(b); b.click(); }, f);
module.exports = {serve, abre, PORTA, monta, toca};
