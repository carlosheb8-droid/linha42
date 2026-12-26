/* texto.js: a pessoa fala do jeito dela, e isso vira ordem pro plano.
   Roda no aparelho, na hora, sem internet. */
if (typeof require !== 'undefined' && typeof module !== 'undefined') { Object.assign(globalThis, require('./motor.js'), require('./provas.js')); }
const D_N = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
const M_N = {janeiro: 0, jan: 0, fevereiro: 1, fev: 1, marco: 2, mar: 2, abril: 3, abr: 3, maio: 4, mai: 4, junho: 5, jun: 5, julho: 6, jul: 6, agosto: 7, ago: 7, setembro: 8, set: 8, outubro: 9, out: 9, novembro: 10, nov: 10, dezembro: 11, dez: 11};
const GIR = {hj: 'hoje', hoj: 'hoje', amnh: 'amanha', amh: 'amanha', amn: 'amanha', amanh: 'amanha', seg: 'segunda', qua: 'quarta', qui: 'quinta', sex: 'sexta', sab: 'sabado', dom: 'domingo', n: 'nao', nn: 'nao', naum: 'nao', ñ: 'nao', p: 'pra', para: 'pra', pro: 'pra', pros: 'pra', pras: 'pra', q: 'que', prox: 'proxima', proximo: 'proxima', tou: 'to', estou: 'to', ando: 'to', tava: 'to', estava: 'to', esta: 'ta', vo: 'vou', kero: 'quero', qro: 'quero', queria: 'quero', gostaria: 'quero', mins: 'min', minuto: 'min', minutos: 'min', minutinhos: 'min', kms: 'km', quilometro: 'km', quilometros: 'km', kilometros: 'km', fds: 'fimdesemana', finde: 'fimdesemana', longo: 'longao', rodar: 'correr', somente: 'so', apenas: 'so', bsas: 'buenos aires', maraton: 'maratona', sampa: 'sao paulo',
  trampo: 'trabalho', dms: 'demais', mt: 'muito', mto: 'muito', mta: 'muita', tb: 'tambem', tbm: 'tambem', tbem: 'tambem', vc: 'voce', cê: 'voce', add: 'adicionar', pq: 'porque', qdo: 'quando', qto: 'quanto', qnto: 'quanto', dps: 'depois', hrs: 'h', hr: 'h', horas: 'h', hora: 'h', intervalado: 'tiro', intervalados: 'tiro', intervalada: 'tiro', tirinho: 'tiro', tirinhos: 'tiros', trotezinho: 'trote', trotinho: 'trote', corridinha: 'corrida', levinho: 'leve', levinha: 'leve', levezinho: 'leve', curtinho: 'curto', curtinha: 'curto', curta: 'curto', rapidinho: 'curto', rapidinha: 'curto', ladeira: 'subida', ladeiras: 'subida', morro: 'subida', subidas: 'subida', rampa: 'subida', nadinha: 'nada', exaustao: 'exausto', horinha: 'h', horinhas: 'h', kmzinho: 'km', fartleck: 'fartlek', esteirinha: 'esteira'};
const N_N = {um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90};
const semAc = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* tempo de prova: 1h52, 1:52:30, 52 min, 24:30, sub 4 */
function leTempo(s, km) {
  let m;
  if ((m = /\b(\d) ?h(?:oras?)?(?: ?e)? ?(\d{1,2})(?: ?(?:min|m))?(?: ?(?:e )?(\d{1,2}) ?s?)?\b/.exec(s))) return m[1] * 3600 + m[2] * 60 + (+m[3] || 0);
  if ((m = /\b(\d):(\d\d):(\d\d)\b/.exec(s))) return m[1] * 3600 + m[2] * 60 + +m[3];
  if ((m = /\b(\d) ?h(?:oras?)?\b/.exec(s))) return m[1] * 3600;
  if ((m = /\bsub ?-?(\d)(?:[:h](\d\d))?\b/.exec(s))) return m[1] * 3600 + (+m[2] || 0) * 60;
  if ((m = /\b(\d{1,3}):(\d\d)\b/.exec(s))) return +m[1] < 7 && (km || 0) > 12 ? m[1] * 3600 + m[2] * 60 : m[1] * 60 + +m[2];
  if ((m = /\b(\d{2,3}) ?(?:min|m)\b(?: ?e? ?(\d{1,2}) ?s)?/.exec(s))) return m[1] * 60 + (+m[2] || 0);
  if ((m = /\bem (\d{2,3})(?: e (\d{2}))?\b(?! ?(?:km|dias|x|\/|semanas|de \w))/.exec(s)) && km && m[1] * 60 / km > 150 && m[1] * 60 / km < 720) return m[1] * 60 + (+m[2] || 0);
  return 0;
}
function arrumaTexto(t) {
  let s = ` ${semAc(t).replace(/\s/g, ' ').replace(/[“”"'´`’()*!?]/g, ' ').replace(/\s*-?\s*feiras?\b/g, '').replace(/(^|\s)([scp])\/ ?(?=[a-z])/g, (m, a, l) => a + {s: 'sem ', c: 'com ', p: 'pra '}[l])} `;
  s = s.replace(/(^|[^\d])([2-6])\s?ª/g, (m, a, n) => a + D_N[n - 2]).replace(/[a-z]+/g, w => GIR[w] ?? w);
  /* números por extenso: "quarenta e cinco", "meia hora", "hora e meia" */
  const dez = 'vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa', un = 'um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove';
  s = s.replace(new RegExp(`\\b(${dez}) e (${un})\\b`, 'g'), (m, a, b) => N_N[a] + N_N[b]).replace(/\bmeia h\b/g, '30 min').replace(/\b(?:uma |1 )?h e meia\b/g, '1h30').replace(/\b(\d|duas|tres|quatro) h e meia\b/g, (m, a) => (N_N[a] || a) + 'h30').replace(/\b(uma|duas|tres|quatro|\d) h e (cinco|dez|quinze|vinte|trinta|quarenta|cinquenta|\d{1,2})\b/g, (m, a, b) => `${N_N[a] || a}h${p2(N_N[b] || b)}`).replace(/\b(uma|duas|tres|quatro) h\b/g, (m, a) => N_N[a] + ' h');
  s = s.replace(new RegExp(`\\b(na|de|da|ate|toda) ter\\b(?! que)|\\bter(?=(?:,| e| a) (?:${D_N.join('|')})\\b)|(?<=\\b(?:${D_N.join('|')})(?:,| e) )ter\\b(?! que)`, 'g'), (m, a) => (a ? a + ' ' : '') + 'terca');
  s = s.replace(new RegExp(`\\b(?:(?:todas )?as |(?:todos )?os |aos |nas |nos )(${D_N.join('|')})s\\b|\\b(${D_N.slice(0, 5).join('|')})s\\b`, 'g'), (m, a, b) => 'toda ' + (a || b));
  s = s.replace(/\bfi(m|nal) de semana\b/g, 'fimdesemana').replace(/\b(proxima|outra) semana\b|\bsemana (que vem|proxima|seguinte)\b/g, 'semanaquevem').replace(/\b(n?d?essa|n?d?esta) semana\b(?! (?:que|passada|de))|\bresto da semana\b/g, 'essasemana').replace(/\b(?:na |da )?(?:semana passada|ultima semana)\b/g, 'semanapassada').replace(/\bmes que vem\b|\bproxima mes\b/g, 'mesquevem');
  s = s.replace(new RegExp(`\\b(${Object.keys(N_N).join('|')})(?= (?:dias?|treinos?|tiros?|semanas?|vez|vezes|min|km|k|x|mes|meses|voltas?|corridas?)\\b)`, 'g'), w => N_N[w]);
  s = s.replace(/\b(?:treinos?|corridas?) long[oa]s?\b/g, 'longao').replace(/(\d) ?k\b/g, '$1 km').replace(/(\d)(km|min)\b/g, '$1 $2').replace(/(\d) ?mil(?: metros)?\b/g, '$1 km').replace(/(\d{3,4}) ?(?:metros|mts|m)\b/g, '$1 m').replace(/\b(\d+) (?:vezes|x) (?=\d)/g, '$1x').replace(/(\d)x (\d)/g, '$1x$2').replace(/ +/g, ' ');
  return s;
}
const RS = D_N.join('|'), RM = Object.keys(M_N).join('|');
const RD = `depois de amanha|anteontem|ontem|amanha|hoje|vespera de natal|natal|ano novo|reveillon|(?:${RS})(?: que vem| d?a? ?semanaquevem| d?a? ?essasemana)?|(?:dia )?\\d{1,2} ?/ ?\\d{1,2}(?: ?/ ?\\d{2,4})?|(?:dia )?\\d{1,2} de (?:${RM})\\b(?: de 20\\d\\d)?|(?:dia )?\\d{1,2} (?:${RM})\\b|dia \\d{1,2}`;
/* dia e mês sem ano: a próxima vez que essa data acontece (ou a última, quando a frase é sobre o passado) */
function dataDe(d, m, hoje, tras, ano) {
  const h = dt(hoje), y = h.getFullYear();
  if (ano) return `${ano < 100 ? 2000 + +ano : ano}-${p2(m + 1)}-${p2(d)}`;
  for (const a of tras ? [y, y - 1] : [y, y + 1]) { const q = `${a}-${p2(m + 1)}-${p2(d)}`; if (dt(q).getMonth() !== m) return null; if (tras ? q <= hoje : q >= hoje) return q; }
  return null;
}
function umaData(t, hoje, {prox, tras} = {}) {
  const s0 = segunda(hoje), y = dt(hoje).getFullYear(), fixo = {'depois de amanha': mais(hoje, 2), anteontem: mais(hoje, -2), ontem: mais(hoje, -1), amanha: mais(hoje, 1), hoje, 'vespera de natal': dataDe(24, 11, hoje), natal: dataDe(25, 11, hoje), 'ano novo': dataDe(1, 0, hoje), reveillon: dataDe(31, 11, hoje)}[t.trim()];
  if (fixo) return fixo;
  let m = /(\d{1,2}) ?\/ ?(\d{1,2})(?: ?\/ ?(\d{2,4}))?/.exec(t);
  if (m) return +m[2] > 12 ? null : dataDe(+m[1], m[2] - 1, hoje, tras, m[3]);
  m = new RegExp(`(\\d{1,2})(?: de)? (${RM})(?: de (20\\d\\d))?`).exec(t);
  if (m) return dataDe(+m[1], M_N[m[2]], hoje, tras, m[3]);
  m = /^(?:dia )?(\d{1,2})$/.exec(t.trim());
  if (m) { for (let k = 0; k < 3; k++) { const z = new Date(y, dt(hoje).getMonth() + (tras ? -k : k), +m[1], 12), q = iso(z); if (z.getDate() === +m[1] && (tras ? q <= hoje : q >= hoje)) return q; } return null; }
  const w = D_N.findIndex(n => t.trim().startsWith(n));
  if (w < 0) return null;
  if (tras) return mais(hoje, -((dsem(hoje) - w + 7) % 7));
  if (prox || /que ?vem/.test(t)) return mais(s0, 7 + w);
  if (/essasemana/.test(t)) return mais(s0, w);
  return mais(hoje, (w - dsem(hoje) + 7) % 7);
}
/* carnaval e páscoa mudam todo ano */
function pascoa(a) { const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44); return `${a}-${p2(m)}-${p2(l + 28 - 31 * Math.floor(m / 4))}`; }
const festa = (n, hoje) => { for (const a of [dt(hoje).getFullYear(), dt(hoje).getFullYear() + 1]) { const p = pascoa(a), f = n === 'carnaval' ? [mais(p, -50), mais(p, -46)] : [mais(p, -3), p]; if (f[1] >= hoje) return f; } };
const PARADO = /\b(viaj\w*|viagem|ferias|parad[oa]|parar|paro|fora|descans\w*|sem (?:correr|treinar)|folga|pausa|ficar|fico|repous\w*|operei|cirurgia|cama|nao)\b/;
/* que dias a frase fala. "5 dias" só é período quando a pessoa fala de parar ou viajar */
function datas(c, hoje, tras) {
  const prox = /semanaquevem/.test(c), s0 = segunda(hoje), r = {l: [], faixa: false, prox}; let s = c, m;
  const tira = q => { s = s.slice(0, q.index) + ' ; ' + s.slice(q.index + q[0].length); }, poe = (a, b) => { if (!a || !b) return; if (a > b) b = mais(b, 7); const n = entre(a, b); if (n < 0 || n > 130) return; for (let i = 0; i <= n; i++) r.l.push(mais(a, i)); if (n) r.faixa = true; };
  const par = (x, y) => {
    let b = /^\d+$/.test(y) ? null : umaData(y, hoje, {prox, tras}), a = /^\d+$/.test(x) ? null : umaData(x, hoje, {prox, tras});
    if (!a && b) { const z = dt(b); a = iso(+x <= z.getDate() ? new Date(z.getFullYear(), z.getMonth(), +x, 12) : new Date(z.getFullYear(), z.getMonth() - 1, +x, 12)); }
    if (!b && a) { const z = dt(a); b = iso(+y >= z.getDate() ? new Date(z.getFullYear(), z.getMonth(), +y, 12) : new Date(z.getFullYear(), z.getMonth() + 1, +y, 12)); }
    if (!a && !b && PARADO.test(c) && +x <= 31 && +y <= 31) { a = umaData('dia ' + x, hoje); const z = dt(a); b = iso(+y >= +x ? new Date(z.getFullYear(), z.getMonth(), +y, 12) : new Date(z.getFullYear(), z.getMonth() + 1, +y, 12)); }
    poe(a, b);
  };
  if ((m = /\b(carnaval|pascoa|semana santa)\b/.exec(s))) { tira(m); const f = festa(m[1], hoje); poe(f[0], f[1]); }
  if ((m = new RegExp(`\\b(?:o mes de |em |todo )?(${RM}) (?:inteiro|todo)\\b|\\bo mes de (${RM})\\b`).exec(s))) { const k = M_N[m[1] || m[2]], h = dt(hoje), y = h.getFullYear() + (k < h.getMonth() ? 1 : 0), a = iso(new Date(y, k, 1, 12)); tira(m); poe(a < hoje ? hoje : a, iso(new Date(y, k + 1, 0, 12))); }
  if (tras && /semanapassada/.test(s)) { poe(mais(s0, -7), mais(s0, -1)); s = s.replace('semanapassada', ' '); }
  if (tras && /essasemana/.test(s)) { poe(s0, hoje); s = s.replace('essasemana', ' '); }
  for (const R of [`\\b(${RD}|\\d{1,2}) (?:e |, )?(?:e? ?(?:so )?(?:a|ao|ate|ate o|ate a|volto|voltando))(?: so)?(?: o| a| no| na| em)? (${RD}|\\d{1,2})\\b(?! ?(?:km|min|x\\b|dias|treinos))`, `\\bentre (?:a |o )?(${RD}|\\d{1,2}) e (?:a |o )?(${RD}|\\d{1,2})\\b`]) while ((m = new RegExp(R).exec(s))) { if (/^\d+$/.test(m[1]) && /^\d+$/.test(m[2]) && !PARADO.test(c)) break; tira(m); par(m[1], m[2]); }
  if ((m = new RegExp(`\\b(?:ate|so volto|volto)(?: so)?(?: o| a| as| no| na| em)? (${RD})`).exec(s))) { tira(m); const f = umaData(m[1], hoje, {tras}), o = new RegExp(`\\b(${RD})`).exec(s), a = o ? umaData(o[1], hoje, {prox, tras}) : prox ? mais(s0, 7) : hoje; if (o) s = s.replace(o[0], ' ; '); poe(a, f < a ? umaData(m[1], a, {tras}) : f); }
  if ((m = /\b(?:por |durante |uns |umas |pel[ao]s |n?[ao]s )*(?:proxim[ao]s? )?(\d{1,2}) (dias?|semanas?|mes|meses)\b(?! antes| pra| ate| por| de (?:corrida|treino))/.exec(s)) && PARADO.test(c) && !/\b(?:correr|treinar|corro|treino|consigo|quero)(?: so)? \d/.test(c)) { const o = new RegExp(`\\b(${RD})`).exec(s), a = o ? umaData(o[1], hoje, {prox, tras}) : prox ? mais(s0, 7) : hoje; const mm = !o && new RegExp(`\\b(?:em|de) (${RM})\\b`).exec(s); if (mm) { r.mes = M_N[mm[1]]; r.dura = m[1] * (m[2][0] === 's' ? 7 : m[2][0] === 'm' ? 30 : 1); return r; } tira(m); if (o) s = s.replace(o[0], ' ; '); poe(a, mais(a, m[1] * (m[2][0] === 's' ? 7 : m[2][0] === 'm' ? 30 : 1) - 1)); }
  if ((m = /\bfimdesemana( que vem)?/.exec(s))) { tira(m); const a = mais(s0, 5 + (prox || m[1] ? 7 : 0)); poe(a > hoje ? a : hoje, mais(a, 1)); }
  while ((m = new RegExp(`\\b(${RD})`).exec(s))) { const d = umaData(m[1], hoje, {prox, tras}); if (d) r.l.push(d); tira(m); }
  if (!r.l.length && prox) poe(mais(s0, 7), mais(s0, 13)); else if (!r.l.length && /essasemana/.test(s)) poe(hoje, mais(s0, 6)), r.semana = true;
  if (!r.l.length && (m = new RegExp(`\\b(?:em|no mes de|mes de|de|pra|(?:no )?(fim|final|comeco|inicio|meio) de) (${RM})\\b`).exec(s))) { r.mes = M_N[m[2]]; r.parte = m[1] || (/\b(fim|final) de\b/.test(s) ? 'fim' : ''); }
  if (!r.l.length && r.mes == null && /mesquevem/.test(s)) r.mes = (dt(hoje).getMonth() + 1) % 12;
  if ((m = /\b(20[23]\d)\b/.exec(c))) r.ano = +m[1]; else if (/\bano que vem\b/.test(c)) r.ano = dt(hoje).getFullYear() + 1;
  r.l = [...new Set(r.l)].sort(); return r;
}
const diasDaSemana = c => D_N.map((n, i) => new RegExp(`\\b${n}\\b`).test(c) ? i : -1).filter(i => i >= 0);
const DIST = /\b(\d{1,2}(?:[.,]\d+)?) km\b/;
const kmDe = c => { let m; if (/\bsao silvestre\b/.test(c)) return 15; if (/\bmeia maratona\b|\bmeia\b(?! h| noite|noite)|\b21(?:[.,]\d+)? km\b|\bhalf\b|\b(?:prova|corrida) de 21\b/.test(c)) return 21.0975; if (/\bmaratona\b|\b42(?:[.,]\d+)? km\b/.test(c)) return 42.195; if ((m = DIST.exec(c))) return +m[1].replace(',', '.'); if ((m = /\b(?:prova|corrida) (?:oficial )?de (\d{1,2})\b(?! ?(?:de|\/|min|h|dias))/.exec(c))) return +m[1]; return 0; };
const CIDADES = [[/sp city|city marathon/, 'SP City'], [/golden run.*(rio|rj)|(rio|rj).*golden run/, 'ASICS Golden Run Rio'], [/golden run/, 'ASICS Golden Run São Paulo'], [/buenos aires|argentina/, 'Buenos Aires'], [/porto alegre|\bpoa\b/, 'Porto Alegre'], [/florianopolis|floripa/, 'Florianópolis'], [/\brio\b|\brj\b/, 'Rio de Janeiro'], [/sao paulo|\bsp\b/, 'São Paulo']];
const cidDe = c => CIDADES.find(([r]) => r.test(c))?.[1];
const V_VIAJA = /\b(viaj\w*|viagem|ferias|fora de casa|passar .* fora|(?:to indo|vou|indo) (?:pra|na) (?!cama|academia|esteira|pista|rua|parque)\w+)\b/, V_MOVE = /\b(pass(?:a|ar|o)|jog(?:a|ar|o)|mud(?:a|ar|o)|troc\w*|adiant\w*|antecip\w*|empurr\w*|move|mover|coloc\w*|bot(?:a|ar|o)|poe|por|transfer\w*|lev(?:a|ar|o)|faco|fazer|deix\w*)\b/;
const MAL = {febre: /\b(gripad[oa]|gripe|febre|resfriad[oa]|doente|covid|dengue|virose|garganta|sinusite)\b/, dor: /\b(dor|dores|doendo|doi|dolorid[oa]|machuquei|machucad[oa]|lesionei|lesao|lesionad[oa]|torci|fisgada|distensao|estirei|estiramento|canelite|fascite|tendinite|inflamad[oa]|travad[oa]|inchad[oa]|dorzinha|incomod\w*)\b/}, CANSA = /\b(exaust[oa]|acabad[oa]|destruid[oa]|cansad[oa]|cansaco|esgotad[oa]|mort[oa]|sem energia|sem perna|sem condicao|moid[oa]|quebrad[oa]|pregad[oa]|perna pesada|pernas pesadas|dormi (?:mal|pouco|nada)|de ressaca|ressaca|estressad[oa])\b/;
const PASSOU = /\b(corri|fiz|rodei|treinei|acabei|completei|terminei|fechei|corremos|feito)\b/, TIPOS = [['subida', /\b(subida)\b/], ['variado', /\b(fartlek|variado|brinca\w*|solto e rapido)\b/], ['progressivo', /\b(progressiv[oa]|crescente|terminar forte|acelerando)\b/], ['tiro', /\b(tiros?|velocidade|explosao|series? curtas?|sprints?)\b/], ['firme', /\b(limiar|tempo run|firme|moderad[oa])\b/], ['ritmo', /\b(ritmo de (?:prova|maratona|meia|10 km|5 km)|no ritmo)\b/], ['leve', /\b(leve|regenerativ[oa]|trote|solto|soltinho|de boa|tranquil[oa]|suave|devagar)\b/]];
const minDe = c => { let m; if ((m = /\b(\d) ?h ?(\d{1,2})?\b/.exec(c)) && !/\b(?:as|das|ate as) \d/.test(c)) return m[1] * 60 + (+m[2] || 0); if ((m = /\b(\d{2,3}) min\b/.exec(c))) return +m[1]; return 0; };
/* datas na ordem em que aparecem na frase: "troca quinta por quarta" */
const V_PASSA = /\b(?:pass(?:a|ar|o)|deix(?:a|ar|o)|jog(?:a|ar|o)|fica|ficar|mud(?:a|ar|o)|empurra\w*|adi(?:a|ar|o)|transfer\w*|move|mover|leva|levar|bota|coloca|poe|faco)\b/;
const ordemDatas = (c, hoje) => [...c.matchAll(new RegExp(`\\b(${RD})`, 'g'))].map(x => umaData(x[1], hoje, {prox: /semanaquevem/.test(c)})).filter(Boolean);
/* pra onde vai: a data depois do "pra" */
const paraOnde = (c, hoje) => { const m = [...c.matchAll(new RegExp(`\\b(?:pra|na|no|faco|fazer|fica|deixa)(?: o| a| de)? (${RD})`, 'g'))].pop() || new RegExp(`\\b(${RD}) (?:eu )?(?:faco|corro|compenso|recupero)\\b`).exec(c); return m && umaData(m[1], hoje, {prox: /semanaquevem/.test(c)}); };

/* uma frase vira uma ordem, ou null */
function ordem(c, cx) {
  const {hoje, cfg, pl} = cx, tem = r => r.test(c), ds = diasDaSemana(c), nao = tem(/\b(nao|nem|sem|nunca)\b/) || ds.length > 0 && tem(/\b(impossivel|inviavel)\b/), so = tem(/\bso\b/), q = datas(c, hoje), fut = q.l.filter(d => d >= hoje), alvo = alvoDe(cfg);
  const km = kmDe(c), seg = leTempo(c, km), cid = cidDe(c), min = minDe(c), falaProva = tem(/\b(prova|meia(?! h)|maratona|sao silvestre|night run|inscri\w*)\b/) || !!cid, D = fut.length && entre(hoje, fut[fut.length - 1]) < 14 && !q.faixa ? fut[fut.length - 1] : cx.dia || hoje, PEGA = /\bpeg(?:a|ar) leve\b|\balivi\w*/, umDia = !q.faixa && (fut.length < 2 || PEGA.test(c) && fut.length === 2 && entre(hoje, fut[1]) < 7) && (!fut.length || entre(hoje, fut[0]) < 7) && q.mes == null && !q.prox, toda = tem(/\b(toda|todos|sempre|nunca|fix[oa]|a partir de agora|daqui pra frente|nao (?:\w+ ){0,3}mais)\b/);
  let m;
  if (tem(/^ (?:oi|ola|opa|e ai|fala|bom dia|boa tarde|boa noite|tudo bem|beleza|valeu|obrigad[oa]|show|top|legal|perfeito|massa)[ ,.]*(?:tudo bem|beleza|cara|mano|obrigad[oa])?[ ,.]*$/)) return {t: 'fala', txt: 'Opa. Me conta o que mudou, que eu ajeito.'};
  if (tem(/^ (?:muito )?(?:valeu|obrigad[oa]|brigad[oa])\b/) && c.length < 40) return {t: 'fala', txt: 'Tamo junto. Bom treino.', fim: true};
  if (tem(/^ (?:desfaz|desfazer|volta como (?:tava|to|estava)|cancela isso|deixa como (?:tava|to|estava))/)) return {t: 'desfaz'};
  if (tem(/\bgravid[ae]\b|\bgestante\b|\bgestacao\b/)) return {t: 'fala', txt: 'Parabéns! Correr na gravidez costuma ser possível, mas quem define ritmo e volume é o seu médico. Esse plano eu não monto sem ele.', fim: true};
  if (tem(/\bplantao\b|\bescala\b/) && tem(/\b\d{1,2} ?x ?\d{1,2}\b/)) return {t: 'fala', txt: 'Com escala, me conta semana a semana: “essa semana não posso terça nem quinta”. Eu encaixo no resto.', fim: true};
  if (tem(/\bpressao alta\b|\bhipertens\w*|\bdiabet\w*|\bcardiac[oa]\b|\bcardiopat\w*|\barritmia\b|\bproblema (?:no|de) coracao\b|\bsopro\b|\bepilep\w*/)) return {t: 'fala', txt: 'Antes de treinar forte, passa no médico e mostra este plano. Enquanto isso, fica só no leve.', sugere: ['Sem treino forte'], fim: true};
  /* sinal de alarme vem antes de tudo */
  if (tem(/\bdor no peito\b|\bfalta de ar\b|\bdesmai\w*\b|\bapagu?ei\b|\bpalpita\w*\b|\btontura\b|\bpassei mal\b/) && !tem(/\bnao (?:to|tenho|sinto)\b/)) return {t: 'alarme'};

  /* melhorou */
  if ((tem(/\bnao (?:to|ta|tenho|sinto|tem)(?: mais)?(?: com)? (?:dor|gripad[oa]|doente|febre|resfriad[oa]|mal|lesionad[oa]|machucad[oa])\b|\b(?:to|fiquei|me sinto|sentindo)(?: ja| bem| me sentindo)? (?:bem|melhor|bom|boa|curad[oa]|zerad[oa]|nov[oa]|recuperad[oa]|100)\b|\bsem (?:dor|febre)\b|\b(?:melhorei|melhorou|sarei|sarou|curei|recuperei|voltei)\b|\b(?:gripe|dor|febre|virose)(?: ja)? passou\b|\bpassou (?:a |o )?(?:gripe|dor|febre)\b|\bja passou\b|\bvoltar a (?:correr|treinar)\b/) || tem(/\bcancel\w* (?:a |minha )?viagem|\bnao (?:vou|vai ter|tem) mais (?:viaj|viagem|sair)/)) && !tem(/\bnao (?:passou|melhor\w*|sarou)\b|\baument\w*|\bmais (?:km|volume)\b/)) return {t: 'voltei'};
  if ((m = /\bnao (?:corro|treino|to correndo)(?: \w+)? (?:ha|faz|tem|por) (?:uns |umas |mais de )?(\d{1,2}) (dias|semanas?|mes|meses|anos?)\b|\b(?:ha|faz|tem) (?:uns |umas |mais de )?(\d{1,2}) (dias|semanas?|mes|meses|anos?)(?: que)? (?:que )?nao (?:corro|treino)\b|\b(?:to )?parad[oa] (?:ha|faz) (?:uns |umas )?(\d{1,2}) (dias|semanas?|mes|meses|anos?)\b/.exec(c))) { const n = +(m[1] || m[3] || m[5]), u = m[2] || m[4] || m[6]; return {t: 'parado', n: n * (u[0] === 'd' ? 1 : u[0] === 's' ? 7 : u[0] === 'm' ? 30 : 365)}; }
  if (tem(/\bnao (?:to|ta)(?: \w+)? (?:cansad\w+|puxad\w+|pesad\w+|dificil)/)) return {t: 'fala', txt: 'Boa. Então segue assim.'};

  if (tem(/^ (?:quantos?|qual|quais|que|o que e|por ?que|porque|quando|como|o que|da tempo|sera que)\b/) && !tem(/\bsub\b/)) { const p = pergunta(c, cx, fut); if (p) return p; }
  if (tem(/\bou\b/) && ordemDatas(c, hoje).length === 2 && !tem(/\bnao\b/)) return {t: 'perg', q: 'ou', de: ordemDatas(c, hoje)[0], para: ordemDatas(c, hoje)[1]};

  /* "passa pra amanhã", "hoje não, amanhã", "deixa pra sábado": só o verbo e o dia. é o treino que está na tela */
  const od0 = ordemDatas(c, hoje), solto = c.replace(new RegExp(`\\b(${RD})`, 'g'), ' ').replace(/\b(?:passa|passar|passo|deixa|deixar|deixo|joga|jogar|jogo|fica|ficar|muda|mudar|mudo|empurra|empurrar|adia|adiar|adio|transfere|transferir|move|mover|leva|levar|bota|coloca|poe|faco|faz|fazer|corro|correr|treino|treinar|corrida|vai|vou|nao|da|dar|rola|rolar|posso|consigo|conseguir|quero|prefiro|pra|n[oa]|[oae]|de|so|ele|isso|ess[ea]|est[ea]|entao|melhor|acho|que|eu|mas|ai|sim|pode|ser|vamos|bora|mesmo|entao)\b/g, ' ').replace(/[\s,.!?]/g, '');
  if (!solto && od0.length && od0.length < 3 && (V_PASSA.test(c) || tem(/\bhoje\b/) && nao)) {
    const l = nao && od0[1] === hoje ? [hoje, od0[0]] : od0, para = l[l.length - 1], de = l.length > 1 ? l[0] : cx.dia > hoje && cx.dia !== para ? cx.dia : hoje;
    if (para > hoje && de >= hoje && de !== para) return pl?.dias[para] && !tem(/\btroc/) && (nao || /\b(?:deix\w+|adi[ao]\w*|empurr\w+)\b/.test(c)) ? {t: 'folga', l: [de]} : {t: 'move', de, para};
  }
  /* hoje não rola, faço amanhã */
  const outroDia = paraOnde(c, hoje);
  if (tem(/\bnao (?:fiz|deu|da|rola|rolou|vai dar|vou conseguir|consigo|posso|consegui)\b|\bsem tempo\b/) && tem(/\b(faco|fazer|passa|jog[ao]|deix[ao]|fica|troco|mudo|compenso|corro)\b/) && outroDia && outroDia > hoje && !tem(/\blongao\b/) && ordemDatas(c, hoje).length <= 2 && (ordemDatas(c, hoje)[0] !== outroDia || ordemDatas(c, hoje).length === 1)) return {t: 'move', de: ordemDatas(c, hoje).find(d => d !== outroDia) || hoje, para: outroDia};

  /* furou */
  if (tem(/\b(furei|faltei|pulei|matei|falhei)\b|\bperdi (?:o |a |os |as )?(?:treino|longao|corrida|tiro|de )|\bnao (?:corri|treinei|fiz|fui|rolou|deu(?: tempo)?|consegui)\b/) && !falaProva && !(kmFeito(c) && tem(/\b(?:corri|fiz|parei)\b(?!.*\bnao (?:corri|fiz))/))) { const p = datas(c, hoje, true); return {t: 'furo', l: p.l.length ? p.l : [hoje]}; }

  /* prova que troca, sai ou muda de data */
  const troca = !tem(/\blongao\b/) && !(ds.length && !cid && !km) && partesDaTroca(c);
  if (troca && (kmDe(troca[1]) >= 5 || cidDe(troca[1])) && (kmDe(troca[0]) >= 5 || cidDe(troca[0]) || /\bprova\b/.test(troca[0]))) return {t: 'troca', sai: {km: kmDe(troca[0]), cid: cidDe(troca[0])}, km: kmDe(troca[1]), cid: cidDe(troca[1]), l: datas(troca[1], hoje).l.slice(-1), mes: datas(troca[1], hoje).mes};
  if (km && km < 42 && tem(/\bfoc(?:o|ar|ando)\b/) && !tem(/\bfoco (?:e|agora)\b/)) return {t: 'troca', sai: {km: alvo.km}, km, cid, l: fut.slice(-1), mes: q.mes};
  if (tem(/\bnao quero mais (?:a )?(?:maratona|42)\b|\b(?:42|maratona)(?: km)? (?:e|ta|acho) (?:muito|demais|longe)\b|\bmelhor (?:fazer|correr|ir)? ?(?:so )?(?:a |na |uma )?meia\b|\bprefiro (?:so )?(?:a |uma )?meia\b|\bso (?:quero )?(?:fazer |correr )?a meia\b|\bso (?:na )?meia\b/) && alvo.km > 30) return {t: 'troca', sai: {km: 42.195}, km: 21.0975, cid: cid || cidadeDaProva(alvo), l: []};
  if (fut.length && tem(/\b(?:prova|corrida|maratona|meia)\b.*\b(?:mudou|passou|adiad[oa]|adiaram|mudaram|remarc\w*)\b|\bmudou a data\b|\bnova data\b/)) return {t: 'data', d: fut[fut.length - 1], km, cid};
  if (falaProva && !tem(/\bem vez\b|\bno lugar\b/) && tem(/\b(tir(?:a|ar|e|ei|ou)|esque[cç]\w*|cancel\w*|desist\w*|remov\w*|apag\w*|to fora|fora da|perdi a inscricao|nao (?:vou|quero|vai dar|vou conseguir|consigo|vamos)(?: mais)?(?: (?:ir|fazer|correr|participar))?(?: mais)?(?: (?:a|na|no|pra|de|da|mais))*)\b/) && !tem(/\bviaj\w*|\bferias\b/) && !(tem(/\bnao vou\b/) && fut.length && !cid)) return {t: 'tira', km, cid, mes: q.mes, l: fut};

  /* tempo de prova, ritmo e meta */
  const paceD = /\b(\d)[:.](\d\d)\b(?: ?(?:min|por km|\/ ?km|o km))?/.exec(c);
  if (tem(/\b(pace|ritmo)\b/) && paceD && +paceD[1] >= 2) { const k = km || +(/\bn[oa]s? (\d{1,2})\b/.exec(c)?.[1] || 0), s1 = paceD[1] * 60 + +paceD[2]; return k >= 1.5 ? {t: 'marca', km: k, seg: Math.round(k * s1)} : {t: 'fala', txt: `${paceD[1]}:${paceD[2]} por km em que distância? Me diz assim: “fiz 10 km em 52 min”.`}; }
  if ((m = /\b(?:baixar|abaixo|menos|sub|quebrar) d?[eoa]?s? ?(\d{2})\b(?: min)?.*?\b(?:n[oa]s? |em )?(5|10|21|meia)\b/.exec(c)) && m[1] !== m[2]) return {t: 'meta', seg: m[1] * 60, km: m[2] === 'meia' || m[2] === '21' ? 21.0975 : +m[2]};
  if ((seg >= 900 || tem(/\b[1-6][:h]\d\d\b/)) && tem(/\b(meta|sonho|objetivo|sub|fechar|terminar|completar|abaixo|baixar|quero|da pra|sera que)\b/) && !tem(/\bmin (?:por dia|de treino)|\bso tenho\b|\bhoje\b/) && (km >= 5 || cid || tem(/\b(sub|meta|fechar|terminar|completar|maratona)\b/))) { const p = km ? null : cfg.provas.find(p => cid && (p.nome.includes(cid) || cidadeDaProva(p) === cid)); let s2 = seg; const kk = km || p?.km || alvo.km; if (kk > 15 && s2 < 4 * 3600 && (m = /\b([1-6])[:h](\d\d)\b(?!:)/.exec(c))) s2 = m[1] * 3600 + m[2] * 60; return {t: 'meta', seg: s2, km: kk}; }
  const recorde = tem(/\b(rp|pr|pb|recorde|melhor|meu tempo|minha (?:meia|maratona)|valendo|teste|prova)\b/);
  if (tem(/\b(rp|pr|pb|recorde|melhor(?: tempo)?|meu tempo)\b/) || seg && km && !tem(PASSOU) && !tem(/\bhoje\b|\btenho\b/) && km >= 3) { const k = km || +(/\bn[oa]s? (\d{1,2})\b/.exec(c)?.[1] || 0), s1 = leTempo(c, k); if (k && s1 && s1 / k > 150 && s1 / k < 720) return k >= 1.5 ? {t: 'marca', km: k, seg: s1} : {t: 'fala', txt: 'Preciso de um tempo de 3 km pra cima. Um de 5 ou 10 km já serve.'}; }

  /* já correu */
  if (tem(/\b(?:treino|corrida|longao)(?: de hoje)? (?:foi|tava|rendeu)\b/) && !km) return {t: 'feito', l: [hoje], km: 0};
  if (tem(PASSOU) && !tem(/\b(quero|vou|posso|ainda vou)\b/)) {
    const p = datas(c, hoje, true), l = p.l.filter(d => d <= hoje), v = kmFeito(c), padrao = [5, 10, 15, 21.0975, 42.195].some(k => Math.abs(k - (v || km)) < .3), ok = seg && v && seg / v > 150 && seg / v < 720;
    if (!v && tem(/\b(musculacao|academia|perna|bike|pedal|natacao|futebol|funcional|crossfit)\b/)) return {t: 'fala', txt: 'Aqui eu só conto corrida. Se a perna cansou, me diz que eu alivio o próximo treino.'};
    if (ok && v >= 1.5 && (recorde || falaProva || padrao && !l.length && !tem(/\b(leve|treino)\b/))) return {t: 'marca', km: v, seg};
    return {t: 'feito', l: l.length ? l : [hoje], km: v, ...(ok && {seg}), ...(tem(/\bmetade\b/) && {metade: true})};
  }

  /* corpo */
  if (MAL.febre.test(c)) return {t: 'mal', q: 'febre', ate: fut.filter(x => x > hoje).pop()};
  if (MAL.dor.test(c)) { if (tem(/\bdorzinha\b|\bincomod\w*|\bdor leve\b|\bleve dor\b/) || tem(/\b(?:da|consigo|dava) (?:pra )?correr\b/) && !tem(/\bnao (?:da|consigo)\b/)) return {t: 'mal', q: 'dorzinha'}; return {t: 'mal', q: 'dor', ate: fut.filter(x => x > hoje).pop()}; }
  if (CANSA.test(c)) { if (q.semana || q.faixa) return {t: 'alivia', de: fut[0] || hoje, ate: fut[fut.length - 1] || mais(hoje, 3)}; return {t: 'aj', d: D, a: {jeito: 'leve', forca: -1}, cansado: true}; }

  /* preferências que valem pro plano todo */
  const tipo = TIPOS.find(([, r]) => r.test(c))?.[0], rep = /\b(\d{1,2}) ?(?:x|tiros? de|series? de|repeticoes de|de) ?(\d{2,4})(?: m)?\b(?! ?(?:km|min|%))/.exec(c), repKm = /\b(\d{1,2}) ?(?:x|tiros? de|series? de) ?(\d(?:[.,]\d)?) km\b/.exec(c), repMin = /\b(\d{1,2}) ?(?:x|tiros? de) ?(\d{1,2}(?:[.,]\d)?) min\b/.exec(c), so1 = /\btiros? de (\d{3,4})\b/.exec(c), so1km = /\btiros? de (\d(?:[.,]\d)?) km\b/.exec(c), hojeDito = tem(/\b(hoje|amanha|agora|esse treino|este treino)\b/) || ds.length === 1 && fut.length === 1;
  if ((m = /\b(\d|nenhum|sem) treinos? fortes?\b/.exec(c)) || tem(/\bsem (?:treino forte|tiro|tiros|intensidade)\b/) && !hojeDito) return {t: 'gosto', fortes: m && m[1] >= '0' && m[1] <= '9' ? lim(+m[1], 0, 2) : 0};
  if (!hojeDito && !tem(/\bdescans\w*|\brecupera\w*|\baquec\w*/) && !rep && !repKm && !repMin && !so1 && !so1km && !min && /^(tiro|firme|subida|variado|ritmo)$/.test(tipo || '')) {
    if (tem(/\b(?:nao gosto|odeio|detesto|menos|diminu\w*|chega|cansei|para com|parar com|tira|tirar|evit\w*)\b/)) return {t: 'gosto', tipo: tipo === 'tiro' ? 'firme' : 'misto', menos: tipo};
    if (tem(/\b(?:gosto|adoro|amo|prefiro|mais|foco|focar|melhorar)\b/)) return {t: 'gosto', tipo: tipo === 'ritmo' ? 'firme' : tipo};
  }
  if ((m = /\blongao (?:de )?(?:no )?(?:maximo|ate)(?: de)? (\d{1,2})\b|\blongao nao (?:pode )?pass\w* de (\d{1,2})\b|\bmaximo (?:de )?(\d{1,2}) km (?:no|de) longao\b/.exec(c))) return {t: 'gosto', teto: +(m[1] || m[2] || m[3])};
  if (tem(/\b(?:treinos?|treinar|correr|tudo|prefiro|plano) (?:por|em) (?:tempo|min)\b/)) return {t: 'gosto', medida: 'min'};
  if (tem(/\b(?:treinos?|treinar|correr|tudo|prefiro|plano) (?:por|em) km\b/)) return {t: 'gosto', medida: 'km'};

  /* o plano todo mais leve ou mais pesado */
  const doPlano = tem(/\b(plano|volume|carga|geral|semanas?|treinos)\b/), PESA = /\b(?:muito|bem|demais|meio) (?:puxad[oa]|pesad[oa]|dificil|forte|corrid[oa]|pegad[oa])\b|\b(?:puxad[oa]|pesad[oa]|dificil|forte|corrid[oa]|pegad[oa]) demais\b|\bta (?:puxad[oa]|pesad[oa]|dificil|pegad[oa]|demais|osso|foda)\b|\bnao ta facil\b|\bmuito km\b|\bmuita (?:corrida|coisa)\b|\bach(?:ei|ando)(?: \w+)? (?:puxad[oa]|pesad[oa]|dificil)\b/;
  if (tem(/\bpuxad[oa]\b.*\bmas\b.*\b(?:ta bom|to gostando|segue|tranquilo)\b/)) return {t: 'fala', txt: 'Então segue. Se pesar, me diz que eu alivio.', fim: true};
  if (tem(/\btrabalho\b|\bcorreria\b|\bprovas? (?:da|na) (?:faculdade|escola)\b/) && (q.prox || q.semana || q.faixa) && !V_VIAJA.test(c) && !tem(/\bviaj|\ba trabalho\b/)) return {t: 'alivia', de: fut[0], ate: fut[fut.length - 1], pergunta: true};
  if (!hojeDito && (PESA.test(c) || tem(/\b(?:quero|vou|preciso|da pra) (?:correr|treinar) menos\b|\b(?:alivi\w*|diminu\w*|reduz\w*|baix\w*) (?:o |a |os |um pouco )*(?:volume|plano|km|carga|treinos|ai|um pouco)\b|\bmenos (?:volume|km|carga|treino)\b/))) return {t: 'ajuste', n: -1};
  if (!hojeDito && tem(/\b(?:muito|bem|meio) (?:facil|leve|tranquil[oa]|frac[oa])\b|\b(?:facil|leve|tranquil[oa]|frac[oa]) demais\b|\bta (?:facil|leve|tranquil[oa]|frac[oa])\b|\bach(?:ei|ando)(?: \w+)? (?:facil|leve|frac[oa])\b|\baument\w*(?: \w+){0,2} (?:volume|km|carga|plano|pouco)\b|\b(?:posso|quero|da pra) (?:aumentar|correr mais|treinar mais)\b|\bmais (?:volume|carga|km)\b(?! hoje)|\bquero mais\b$/) && !fut.length && !tem(/\b(?:pra|ate) \d/)) return {t: 'ajuste', n: 1};
  if ((m = /\b(\d{1,3}) ?(?:km)?(?: \w+)? ?(?:por|na|a|toda|\/) ?semana\b|\b(\d{1,3}) (?:km )?semanais\b|\bfaco (\d{1,3}) km essasemana\b/.exec(c.replace(/essasemana/g, ' por semana'))) && +(m[1] || m[2] || m[3]) > 7 && !tem(/\bdias|\bvezes|\bx\b/)) return {t: 'vol', km: +(m[1] || m[2] || m[3])};

  /* o treino de um dia */
  if (umDia && !toda && !falaProva && !(V_MOVE.test(c) && ordemDatas(c, hoje).length > 1) && !tem(/\b(?:dias?|vezes) (?:por|na|cada) |\blongao\b.*\bpra\b|\bnao (?:vou|da|posso|consigo|vai dar)\b(?!.*\bmin\b)/)) {
    const a = {};
    if (rep || repKm) { a.n = lim(+(rep || repKm)[1], 1, 30); a.dist = rep ? rep[2] / 1000 : +repKm[2].replace(',', '.'); a.jeito = tipo === 'subida' ? 'subida' : a.dist >= 1.6 ? 'firme' : 'tiro'; if (a.dist < .05 || a.dist > 5) return null; }
    else if (repMin) { a.n = lim(+repMin[1], 1, 30); a.cada = +repMin[2].replace(',', '.'); a.jeito = 'variado'; }
    else if (so1 || so1km) { a.jeito = 'tiro'; a.dist = so1 ? so1[1] / 1000 : +so1km[1].replace(',', '.'); }
    else {
      if (min >= 10 && min <= 300 && !(seg && km)) a.min = min;
      const k = (m = /\b(\d{1,2}(?:[.,]\d)?)(?: km)? (?:em vez d|no lugar d|ao inves d)/.exec(c)) ? +m[1].replace(',', '.') : (m = /\b(?:aument\w*|sob\w*|estic\w*|along\w*|diminu\w*|reduz\w*|encurt\w*|cort\w*|baix\w*|muda\w*|faz|bota)(?: \w+){0,2} (?:pra|ate) (\d{1,2}(?:[.,]\d)?)\b(?! min)/.exec(c)) ? +m[1].replace(',', '.') : km && !tem(/\bmais \d|\ba mais\b|\ba menos\b/) ? km : (m = /\b(?:so|correr|fazer|quero|faco|rodar)(?: uns)? (\d{1,2}(?:[.,]\d)?)\b(?! ?(?:min|h\b|x|dias|vezes|km|tiros|treinos))/.exec(c)) && !min ? +m[1].replace(',', '.') : 0;
      if (k >= 1 && k <= 45) a.km = k;
      if ((m = /\b(?:mais|\+) ?(\d{1,2}) km\b|\b(\d{1,2}) km a mais\b/.exec(c))) a.soma = +(m[1] || m[2]); else if ((m = /\bmenos (\d{1,2}) km\b|\b(\d{1,2}) km a menos\b|\btir\w* (\d{1,2}) km\b/.exec(c))) a.soma = -(m[1] || m[2] || m[3]);
      if (tem(/\bnao (?:to|quero|vou|aguento|tenho)\b.*\b(?:tiros?|subida|forte|velocidade|puxad[oa])\b|\bsem tiro|\bso (?:um )?trote\b|\btroc\w* .*\bpor (?:um )?(?:leve|trote)\b/)) a.jeito = 'leve';
      else if (tem(/\bmais (?:leve|facil|tranquil[oa]|devagar|suave|light)\b|\bpeg(?:a|ar) leve\b|\balivi\w*\b|\bmenos (?:pesad[oa]|puxad[oa]|intens[oa])\b|\bencurt\w*(?! .*\d)|\bmais curto\b/) && !a.min) a.forca = -1;
      else if (tem(/\bmais (?:forte|pesad[oa]|puxad[oa]|dificil|intens[oa]|hard)\b|\bapert\w*\b|\bto voando\b|\bcom gas\b|\bpux(?:a|ar) mais\b|\bquero mais\b(?! longao)|\bmanda (?:ver|forte|bala)\b|\bsuar\b/)) a.forca = 1;
      else if (tipo && !(tipo === 'leve' && tem(/\bpra (?:ficar )?leve\b/) && !hojeDito) && (hojeDito || min || a.km || tem(/\b(quero|faz|fazer|troc\w*|coloc\w*|bota|prefiro|vou|pode ser|manda|bora|da pra|so|me da|me de|monta|gera|treino de)\b/))) { a.jeito = (m = /\b(?:troc\w*|mud\w*|em vez d\w*) .*?\b(?:por|pra)\b(.*)/.exec(c)) ? TIPOS.find(([, r]) => r.test(m[1]))?.[0] || tipo : tipo; }
      if (tem(/\bcurto\b/) && !a.min && !a.km && !a.forca) a.min = 30;
    }
    if (tem(/\b(?:nao (?:gosto|curto|suporto|aguento|tenho|tem)|odeio|detesto)\b/)); else if (tem(/\besteira\b/)) a.onde = 'esteira'; else if (tem(/\bpista\b/)) a.onde = 'pista'; else if (tem(/\b(?:trilha|areia|praia|terra)\b/) && !V_VIAJA.test(c)) a.onde = 'trilha'; else if (tem(/\bna rua\b/)) a.onde = 'rua';
    if ((m = /\b(?:descanso|recuperacao|intervalo|pausa)(?: \w+){0,2} (\d(?:[.,]\d)?) ?min\b/.exec(c))) { a.desc = +m[1].replace(',', '.'); delete a.min; } else if (tem(/\bmais descanso\b|\bdescansar mais\b/)) a.maisDesc = 1; else if (tem(/\bmenos descanso\b/)) a.maisDesc = -1;
    if ((m = /\baquec\w*(?: \w+){0,2} (\d(?:[.,]\d)?) km\b/.exec(c))) { a.aq = +m[1].replace(',', '.'); delete a.km; }
    if (Object.keys(a).length) { const x = pl?.dias[D]; if (pl && !x && !a.jeito && (a.km || a.min)) return {t: 'extra', d: D, km: a.km || 0, min: a.min}; return {t: 'aj', d: D, a}; }
    if (tem(/\bsem (?:muito )?tempo\b|\bpouco tempo\b|\bcorreria\b|\bapertad[oa]\b/)) return {t: 'quanto', d: D};
    if (tem(/\bchov\w*|\bchuva\b|\btemporal\b/)) return {t: 'perg', q: 'chuva', d: D};
  }
  /* longão */
  if (tem(/\b(?:diminu\w*|reduz\w*|encurt\w*|menor|menos)\b.*\blongao\b|\blongao\b.*\b(?:muito long\w+|long\w+ demais|grande demais|muito grande|pesado|puxado|menor)\b/) && !km && !fut.length) return {t: 'gosto', menosLongo: true};
  if ((m = /\blongao (?:de|com|vai ser de|pra) (?:uns )?(\d{1,2})(?: km)?\b(?! ?(?:de|\/))/.exec(c)) && +m[1] > 5) { const dl = fut.length ? fut[fut.length - 1] : pl?.semanas.find(w => w.dom >= hoje && w.ses.some(x => x.tipo === 'longo' && x.data >= hoje))?.ses.find(x => x.tipo === 'longo')?.data; return dl ? {t: 'aj', d: dl, a: {km: +m[1]}} : {t: 'perg', q: 'longao'}; }
  if (tem(/\bmais longao\b|\bquero (?:um )?longao\b(?! (?:no|na|de|sempre|sab|dom|seg|ter|qua|qui|sex))/) && !fut.length) return {t: 'perg', q: 'longao'};
  if (tem(/\blongao\b/) && !tem(/\bquanto|\bpor que|\bporque\b/)) {
    const lds = ordemDatas(c, hoje), para = tem(/\blongao antes\b|\bantes o longao\b/) && fut.length ? mais(fut[0], -1) : outroDia || (tem(/\bem vez d/) ? lds[0] : lds[lds.length - 1]), umaVez = tem(/\b(ess[ea]|est[ea]|amanha|hoje|proxim[oa]|dia \d|antecip\w*|adiant\w*|joga|jogar|empurr\w*)\b|semanaquevem|essasemana/) && !tem(/\bagora\b|\bsempre\b|\btod[oa]\b/);
    if (para) return {t: 'longo', d: dsem(para), para, sempre: toda || tem(/\bsempre|\bprefiro|\bagora\b|\blongao (?:sempre )?(?:no|na|de|aos?|so n[oa]) (?!proxim)/) ? !umaVez : umaVez ? false : undefined};
  }
  /* que dias dá pra correr */
  if (tem(/\b(?:plano|app|voce|treinador)(?: que| e que)? (?:escolh\w+|decid\w+|defin\w+)(?: por mim)?(?: os| meus| quais| que| nos)? (?:meus )?dias\b|\bdias (?:no )?automatic\w*/)) return {t: 'autoDias'};
  if (so && /\bso (?:n[oa] |aos? )?fimdesemana\b|\bfimdesemana so\b/.test(c) && !nao) return {t: 'dias', l: [5, 6]};
  if (tem(/\b(?:todo dia|todos os dias|diariamente)\b/) && !nao) return {t: 'nDias', n: 6, pediu: 7};
  if ((m = /\b([2-7]) ?(?:dias|vezes|treinos|x|corridas)\b(?! (?:de (?:viagem|ferias|folga)|fora|parad[oa]|sem))/.exec(c)) && !PARADO.test(c.replace(/\bfora\b|\bnao\b/g, '')) && !q.faixa && (tem(/\bsemana\b|\bvezes\b|\bcorrer\b|\bcorro\b|\btreinar\b|\btreino\b|\bquero\b|\bconsigo\b|\bposso\b|\bda pra\b/))) return {t: 'nDias', n: lim(+m[1], 3, 6), pediu: +m[1]};
  if (tem(/\bmais (?:um|1) dia\b|\b(?:um|1) dia a mais\b/) && !ds.length) return {t: 'nDias', n: Math.min(6, cfg.dias.length + 1), pediu: cfg.dias.length + 1};
  if (tem(/\bmenos (?:um|1) dia\b|\b(?:um|1) dia a menos\b/) && !ds.length) return {t: 'nDias', n: Math.max(3, cfg.dias.length - 1), pediu: cfg.dias.length - 1};
  const OCUPA = /\b(jogo|bola|volei|natacao|pilates|yoga|ioga|crossfit|luta|jiu|plantao|reuniao|compromisso|aula|curso|faculdade|futebol|pelada|musculacao|academia|trabalho ate|ingles|terapia|fisio)\b/, quer = tem(/\b(consigo|posso|da pra|da|vou|corro|correr|quero|treino|treinar|dias|livre|adicionar|coloca|bota|encaix\w*|libera)\b/), datado = tem(/\b(essasemana|semanaquevem|ess[ea]|dia \d|\d\/\d|que vem|sabado agora|domingo agora)\b/);
  if (ds.length > 1 && !nao && !V_MOVE.test(c.replace(/\bpor\b|\bfazer\b|\bbota\b|\bcoloca\b/g, '')) && !V_VIAJA.test(c) && !OCUPA.test(c) && (so || quer || ds.length > 2)) return {t: 'dias', l: ds, ...(tem(/\b(?:consigo|posso|da pra|da|livre|tenho)\b/) && !tem(/\bquero\b/) && {pode: true})};
  if (ds.length && OCUPA.test(c) && !datado && (toda || tem(/\be dia de\b|\btenho\b/) && toda || tem(/\be dia de\b/))) return {t: 'semDia', l: ds};
  if (ds.length > 1 && nao && toda && (m = /\bnao\b.*\bso (.+)/.exec(c))) { const fica = diasDaSemana(m[1]), sai = ds.filter(d => !fica.includes(d)); if (sai.length && fica.length) return {t: 'semDia', l: sai}; }
  if (ds.length && (toda && (nao || OCUPA.test(c)) || ds.length > 1 && nao && !datado && !(ds.length === 2 && tem(/\bamanha\b/)))) return {t: 'semDia', l: ds};
  if (ds.length === 1 && tem(/\b(tir(?:a|ar|e)|sem|remov\w*|cort\w*)\b/) && !tem(/\btreino|\btiro/) && !datado) return {t: 'folga', l: [fut[0] || mais(hoje, 7)], dia: ds[0], sempre: true};
  if (ds.length === 1 && !nao && !OCUPA.test(c) && !V_MOVE.test(c.replace(/\bbota\b|\bcoloca\b|\bpor\b/g, '')) && (toda || tem(/\btambem\b|\blivre\b|\bmais um dia\b|\badicionar\b|\bencaix\w*|\blibera\b/) || tem(/\b(?:posso|consigo|da pra|quero) correr (?:de |na |no |aos? )/)) && !cfg.dias.includes(ds[0])) return {t: 'comDia', l: ds, d: fut[0], sempre: toda || tem(/\btambem\b|\blivre\b|\bmais um dia\b|\bcorrer de\b|\bcorrer aos?\b/) ? true : datado ? false : undefined};
  /* prova nova */
  const rel = /\b(?:em|daqui(?: a)?|dentro de) (\d{1,2}) (semanas?|meses|mes)\b/.exec(c), longe = fut.length && entre(hoje, fut[fut.length - 1]) >= 6;
  if (!tem(/\blongao\b|\btreino de\b/) && !(V_VIAJA.test(c) && !tem(/\b(meia|maratona|prova)\b/)) && (tem(/\b(prova|meia(?! h)|maratona|sao silvestre|night run)\b/) || km >= 3 && (longe || q.mes != null || rel || tem(/\bcorrida d/)) || cid && !fut.length && tem(/\b(quero|vou|inscrev|correr|fazer|incluir|adicionar|coloca|bota|poe|agora|foco|alvo)\w*/) || cid && km)) {
    const modo = tem(/\b(como treino|de treino|leve|sem forcar|de boa|na boa|so participar)\b/) ? 'treino' : tem(/\b(pra valer|valendo|forte|recorde|rp|pra tempo)\b/) ? 'valendo' : undefined;
    let l = fut; if (rel) l = [mais(hoje, rel[1] * (rel[2][0] === 's' ? 7 : 30.4 | 0))];
    return {t: 'prova', km, l: l.slice(-1), mes: q.mes, parte: q.parte, ano: q.ano, cid, modo, troca: tem(/\b(meu alvo|minha prova principal|meu objetivo|agora (?:o foco )?(?:e|vai ser)|foco (?:e|agora)|mudei (?:de|a) prova)\b/), vaga: !km && !cid, nome: nomeDito(c)};
  }
  if (tem(/\b(?:quero|vou) (?:correr|fazer|participar) (?:d?a |da )?(?:volta|corrida|circuito|desafio|travessia|ultra)\b/)) return {t: 'fala', txt: 'Essa eu não tenho na lista. Me diz a distância e o dia: “18 km dia 12 de dezembro”.'};
  /* mudar um treino de dia */
  const od = ordemDatas(c, hoje);
  if (V_MOVE.test(c) && od.length === 2 && od[0] !== od[1] && !V_VIAJA.test(c) && !(nao && !tem(/\btroc\w*|\bpass\w*|\bjog\w*/))) { const [a, b] = od; return {t: 'move', de: a, para: b}; }
  if (V_MOVE.test(c) && fut.length === 1 && fut[0] !== hoje && tem(/\b(treino|corrida|isso|hoje|tiros?|leve|esse|este)\b/) && !nao) return {t: 'move', de: cx.dia && cx.dia > hoje && cx.dia !== fut[0] ? cx.dia : hoje, para: fut[0]};
  /* fora ou viajando */
  const correLa = tem(/\bsem (?:o )?tenis\b|\b(?:nao|sem|nem) (?:\w+ ){0,3}(?:corr\w*|trein\w*|da|dar|conseg\w*)\b/) ? false : tem(/\b(?:levo|levando) (?:o |meu )?(?:tenis|garmin|relogio)\b|\b(?:da|dar|consigo|posso) (?:pra )?correr\b|\b(?:vou correr|correndo)\b/) ? true : undefined;
  if (q.dura) return {t: 'pausaNoMes', mes: q.mes, n: q.dura};
  if ((V_VIAJA.test(c) && !tem(/\besteira\b/)) || fut.length > 2 && (nao || PARADO.test(c)) || q.faixa && fut.length > 1) {
    if (!fut.length) return {t: 'fala', txt: 'De que dia a que dia? Escreve assim: “viajo de 10 a 20 de março”.'};
    const p = cfg.provas.find(p => cid && cidadeDaProva(p) === cid && entre(fut[0], p.data) >= 0 && entre(fut[0], p.data) < 8);
    if (fut.length === 1 && p) return {t: 'fala', txt: `Boa. A prova é ${porExtenso(p.data)}, e essa semana já é de descanso.`};
    if (fut.length === 1 && V_VIAJA.test(c)) return {t: 'fala', txt: `Vai ${porExtenso(fut[0])} e volta quando? Escreve assim: “viajo de ${dt(fut[0]).getDate()} a ${dt(mais(fut[0], 5)).getDate()}”.`};
    return {t: 'viagem', de: fut[0], ate: fut[fut.length - 1], corre: correLa ?? (V_VIAJA.test(c) || tem(/\btrabalho\b/) ? undefined : false), viagem: V_VIAJA.test(c) || tem(/\btrabalho\b/)};
  }
  /* folga num dia */
  if (fut.length && (nao || tem(/\b(folga|descans\w*|pul(?:a|ar|o)|casamento|festa|aniversario|plantao|reuniao|compromisso|voo|cirurgia|aula|futebol|formatura|churrasco)\b/))) return {t: 'folga', l: fut, dia: ds.length === 1 && fut.length === 1 && !datado ? ds[0] : null, ...(toda && {sempre: true})};
  if (tem(/^ (?:me )?ajuda(?: ai)?[ .]*$|^ (?:o que (?:voce|da pra) (?:faz|fazer))\b/)) return {t: 'fala', txt: 'Me conta o que mudou: o treino de hoje, os dias, uma prova, uma viagem, uma dor. Eu refaço o plano.'};
  if (tem(/\bplantao\b|\bescala\b|\bturno\b/) && !fut.length && !ds.length) return {t: 'fala', txt: 'Com escala, me conta semana a semana: “essa semana não posso terça nem quinta”. Eu encaixo no resto.'};
  /* perguntas sobre o plano */
  const p = pergunta(c, cx, fut);
  if (p) return p;
  if (fut.length === 1 && !nao && tem(/\b(quero|vou|posso|consigo|da pra|bora|correr|treinar|treino)\b/)) return {t: 'extra', d: fut[0], km: 0};
  if (tem(/\b(folga|descansar|nao vou correr|nao vai dar|nao da|nao vou conseguir|sem vontade|preguica|desanimad[oa])\b/)) return {t: 'folga', l: [D]};
  return null;
}
/* "troca X por Y", "Y em vez de X": devolve [sai, entra] */
function partesDaTroca(c) {
  let m;
  if ((m = /\b(?:troc\w*|mud\w*|substitu\w*) (.+?) (?:pel[ao]s?|por|pra) (.+)/.exec(c))) return [m[1], m[2]];
  if ((m = /\btir\w* (.+?) e (?:poe|bota|coloc\w*|inclui|adicionar?) (.+)/.exec(c))) return [m[1], m[2]];
  if ((m = /^(.*?)\b(?:em vez|no lugar|ao inves) d[aeo]s? (.+?)(?:,(.*)|(?= (?:vou|quero|prefiro|faz|fazer|correr|bora)\b)(.*)|$)/.exec(c))) { const e = `${m[1]} ${m[3] || ''} ${m[4] || ''}`.trim(); return e ? [m[2], e] : null; }
  if ((m = /\bsair d[aeo] (.+?) e (?:ir|fazer|correr|focar) (.+)/.exec(c))) return [m[1], m[2]];
  if ((m = /\bnao quero mais (.+?),? (?:so|quero|prefiro|vou) (.+)/.exec(c))) return [m[1], m[2]];
  return null;
}
const cidadeDaProva = p => PROVAS.find(x => x.data === p.data)?.cidade || cidDe(semAc(p.nome || ''));
const nomeDito = c => /\bnight run\b/.test(c) ? 'Night Run' : undefined;
/* quantos km ela disse que correu: "corri 3 dos 6", "parei no km 4", "fiz 12 em vez de 8" */
function kmFeito(c) {
  let m; const n = x => +x.replace(',', '.');
  if ((m = /\bparei (?:no |em |com )?(?:km )?(\d{1,2}(?:[.,]\d)?)\b/.exec(c))) return n(m[1]);
  if ((m = /\b(?:corri|fiz|rodei|deu|fechei|completei|fazendo)(?: (?:so|uns|umas|quase|apenas|os|meus|hoje|ontem|mais|tipo))* (\d{1,2}(?:[.,]\d+)?)\b(?! ?(?:min|x|dias|h\b|:|\/|tiros|treinos|semanas|vezes))/.exec(c))) return n(m[1]);
  return kmDe(c);
}
/* o que dá pra responder olhando o próprio plano */
function pergunta(c, cx, fut) {
  const tem = r => r.test(c), d = fut[0];
  if (tem(/\b(?:por ?que|pra que)\b/)) return {t: 'perg', q: tem(/\bdevagar|\bleve|\blento/) ? 'devagar' : tem(/\blongao\b/) ? 'longao' : 'porque', d: d || cx.dia || cx.hoje};
  if (tem(/\bemagrec\w*|\bperder peso\b/)) return {t: 'perg', q: 'peso'};
  if (tem(/\blongao\b/) && tem(/\b(?:quando|proximo|proxima|qual)\b/)) return {t: 'perg', q: 'proxLongo'};
  if (tem(/\bo que (?:e|significa|quer dizer)\b/)) return {t: 'perg', q: 'oque', o: /\blongao\b/.test(c) ? 'longao' : /\bfirme\b|\blimiar\b/.test(c) ? 'firme' : /\btiros?\b/.test(c) ? 'tiro' : /\bvariado\b|\bfartlek\b/.test(c) ? 'variado' : /\bprogressiv/.test(c) ? 'progressivo' : /\bretas?\b/.test(c) ? 'retas' : /\bsolta\b|\baquec/.test(c) ? 'solta' : /\bpace\b|\britmo\b/.test(c) ? 'pace' : ''};
  if (tem(/\bfaltam?\b|\bquanto tempo\b.*\bprova\b/)) return {t: 'perg', q: 'falta'};
  if (tem(/\b(?:qual|que|quanto)\b.*\b(?:ritmo|pace|velocidade)\b/)) return {t: 'perg', q: 'ritmo'};
  if (tem(/\b(?:qual|que|quanto|o que)\b.*\b(?:treino|corro|correr|tem|faco|e)\b/) && (d || tem(/\bhoje\b/))) return {t: 'perg', q: 'dia', d: d || cx.hoje};
  if (tem(/\bmusculacao|\bacademia|\bfortalec\w*|\bforca\b/)) return {t: 'perg', q: 'forca'};
  if (tem(/\bcom[eo]r?\b|\bcomer\b|\bgel\b|\bcarbo\w*|\bcafe da manha\b|\balmoc\w*|\bjejum\b|\bagua\b|\bhidrat\w*/)) return {t: 'perg', q: 'comer'};
  if (tem(/\btenis\b/)) return {t: 'perg', q: 'tenis'};
  if (tem(/\bcalor\b|\bsol\b|\bquente\b/)) return {t: 'perg', q: 'calor'};
  if (tem(/\bchuva\b|\bchov\w*/)) return {t: 'perg', q: 'chuva', d: cx.hoje};
  if (tem(/\bde (?:manha|noite|tarde)\b|\bhorario\b/)) return {t: 'perg', q: 'hora'};
  if (tem(/\bda tempo\b|\bsera que\b|\bconsigo (?:fazer|terminar|completar)\b|\bto pront[oa]\b/)) return {t: 'perg', q: 'prazo'};
  return null;
}
/* corta em pedaços quando a frase traz mais de uma coisa */
const COMECA = '(?:quero|vou|viaj|nao (?:da|posso|consigo|corro|vou|quero)|to (?:com|gripad|de)|toda|so (?:consigo|posso)|meu tempo|fiz|corri|tir|poe|bota|coloc|no fimdesemana|o longao|longao|a sp city|a meia|a maratona|a golden)';
function leFrase(txt, cx) {
  const c = arrumaTexto(txt).replace(/^ (?:oi|ola|opa|e ai|bom dia|boa tarde|boa noite)[ ,]+(?:tudo bem|beleza)?[ ,]*(?:entao)?[ ,]*(?=\w)/, ' ').replace(/(?<=\w) (?:entao|tipo|cara|mano|velho|ne|ai|beleza|por favor|pf|pfv|valeu|obrigad[oa])(?=[ ,.]*$)/, ' '), inteira = ordem(c, cx);
  /* troca de prova e mudança de dia vivem na frase inteira */
  if (inteira?.t === 'feito' && inteira.km && !/\bquero\b|\bvou\b/.test(c)) return [inteira];
  if (inteira && (inteira.fim || /^(troca|move|alarme|data)$/.test(inteira.t))) return [inteira];
  let l = c.split(new RegExp(`; |\\. |\\n| (?:mas|e tambem) |(?:, (?:e |mas )?| e )(?=${COMECA})`)).map(x => ` ${x.trim()} `).filter(x => x.trim().length > 3);
  /* "e não vou correr" completa a frase de antes, não é outra ordem */
  for (let i = l.length - 1; i > 0; i--) if (/^ (?:nao (?:vou|da|vai dar|vou conseguir|consigo|posso)(?: pra)?(?: mais)?(?: correr| treinar)?(?: la)?|da pra correr(?: la)?|vou correr(?: la)?|levo o tenis|pega leve|tira ela|no fimdesemana .*(?:normal|volto|corro).*) $/.test(l[i]) || /^ (?:hoje|amanha|semanaquevem|essasemana|entao|na verdade|mudei de ideia|a partir de \w+) $/.test(l[i - 1])) l.splice(i - 1, 2, `${l[i - 1].trimEnd()} ${l[i].trim()} `);
  if (l.length < 2) return inteira ? [inteira] : l.length ? [ordem(l[0], cx)].filter(Boolean) : [];
  /* "a meia do rio e a sp city": a segunda herda o verbo da primeira */
  l = l.map((p, i) => i && /^ (?:a|o|uma|um)? ?(?:meia|maratona|sp city|golden|prova|sao silvestre)/.test(p) ? ' quero' + p : p);
  const o = l.map(p => ordem(p, cx)).filter(x => x && !(x.t === 'fala' && l.length > 1));
  if (o.some(x => x.t === 'ajuste')) return o.filter(x => x.t !== 'aj');
  return o.length > 1 || !inteira ? o : [inteira.t === 'fala' && o[0] ? o[0] : l.length === 2 && o.length === 1 && o[0].t !== inteira.t && /^(folga|extra|perg)$/.test(inteira.t) ? o[0] : inteira];
}
if (typeof module !== 'undefined') module.exports = {leFrase, arrumaTexto, leTempo, datas, ordem, D_N, cidadeDaProva, cidDe};
