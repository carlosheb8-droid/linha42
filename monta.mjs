/* monta.mjs: junta tudo num arquivo só, pronto pra subir. node monta.mjs [endereço] */
import {readFileSync as le, writeFileSync as poe, mkdirSync, copyFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const {transformSync} = createRequire(import.meta.url)('esbuild');
const CASA = process.argv[2] || 'https://carlosheb8-droid.github.io/linha42/', S = n => le(`src/${n}`, 'utf8');
const js = ['motor', 'ajuste', 'provas', 'texto', 'mudar', 'relogio', 'tela', 'paradas', 'viagem', 'fatos', 'ia', 'conversa', 'oficina', 'jeito', 'prova', 'forca', 'treinos', 'diario', 'comeco', 'telas', 'guia', 'treinador', 'inicio'].map(n => S(n + '.js').replace(/^if \(typeof (?:module|require) .*$/gm, '')).join('\n').replace('@@CONFERE@@', S('confere.txt').trim());
/* duas funções com o mesmo nome em arquivos diferentes: a segunda apaga a primeira sem avisar */
{ const n = {}; for (const m of js.matchAll(/^(?:async )?function (\w+)\(/gm)) n[m[1]] = (n[m[1]] || 0) + 1; const d = Object.keys(n).filter(k => n[k] > 1); if (d.length) throw new Error('função repetida: ' + d.join(', ')); }
const min = transformSync(`(() => {\n${js}\n})();`, {minify: true, target: 'safari15', charset: 'utf8'}).code.trim().replace(/<\/script/g, '<\\/script'), css = transformSync(S('estilo.css') + S('conteudo.css'), {loader: 'css', minify: true, target: 'safari15', charset: 'utf8'}).code.trim();
const html = S('index.html').replace('@@CSS@@', () => css).replace('@@JS@@', () => min).replaceAll('@@CASA@@', CASA);
mkdirSync('pub', {recursive: true});
const v = createHash('sha256').update(html).update(le('fontes/archivo.woff2')).update(existsSync('arte/icone-180.png') ? le('arte/icone-180.png') : '').digest('hex').slice(0, 10);
poe('pub/index.html', html); poe('pub/sw.js', S('sw.js').replaceAll('@@V@@', v)); poe('pub/.nojekyll', '');
poe('pub/404.html', `<!doctype html><meta charset="utf-8"><title>Linha 42</title><script>location.replace(${JSON.stringify(new URL(CASA).pathname)}+location.hash)</script>`);
copyFileSync('fontes/archivo.woff2', 'pub/archivo.woff2'); copyFileSync('fontes/OFL.txt', 'pub/OFL.txt');
for (const f of ['icone-180.png', 'icone-192.png', 'icone-512.png', 'capa.png']) if (existsSync('arte/' + f)) copyFileSync('arte/' + f, 'pub/' + f);
poe('pub/app.webmanifest', JSON.stringify({name: 'Linha 42', short_name: 'Linha 42', lang: 'pt-BR', start_url: './', scope: './', display: 'standalone', background_color: '#7cbcea', theme_color: '#7cbcea', icons: [{src: 'icone-192.png', sizes: '192x192', type: 'image/png'}, {src: 'icone-512.png', sizes: '512x512', type: 'image/png'}, {src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'}]}));
console.log(v, (html.length / 1024).toFixed(1) + ' KB de página');
