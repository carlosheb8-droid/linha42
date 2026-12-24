/* texto.js: a pessoa escreve o que mudou, em português do dia a dia, e isso vira ordem pro plano.
   Roda no aparelho, sem internet e sem IA. */
if (typeof require !== 'undefined' && typeof module !== 'undefined') { Object.assign(globalThis, require('./motor.js'), require('./provas.js')); }
const D_N = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
const M_N = {janeiro: 0, jan: 0, fevereiro: 1, fev: 1, marco: 2, mar: 2, abril: 3, abr: 3, maio: 4, mai: 4, junho: 5, jun: 5, julho: 6, jul: 6, agosto: 7, ago: 7, setembro: 8, set: 8, outubro: 9, out: 9, novembro: 10, nov: 10, dezembro: 11, dez: 11};
const GIR = {hj: 'hoje', hoj: 'hoje', amnh: 'amanha', amh: 'amanha', amn: 'amanha', seg: 'segunda', qua: 'quarta', qui: 'quinta', sex: 'sexta', sab: 'sabado', dom: 'domingo', n: 'nao', nn: 'nao', naum: 'nao', p: 'pra', para: 'pra', pro: 'pra', pros: 'pra', pras: 'pra', q: 'que', prox: 'proxima', proximo: 'proxima', tou: 'to', estou: 'to', tava: 'to', estava: 'to', vo: 'vou', kero: 'quero', qro: 'quero', mins: 'min', minuto: 'min', minutos: 'min', kms: 'km', quilometro: 'km', quilometros: 'km', fds: 'fimdesemana', finde: 'fimdesemana', longo: 'longao', rodar: 'correr', somente: 'so', apenas: 'so', bsas: 'buenos aires', maraton: 'maratona', sampa: 'sao paulo'};
const N_N = {um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, quinze: 15, vinte: 20, trinta: 30};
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
  return 0;
}
function arrumaTexto(t) {
  let s = ` ${semAc(t).replace(/[“”"'´`’()*!?]/g, ' ').replace(/\s*-?\s*feiras?\b/g, '')} `;
  s = s.replace(/(^|[^\d])([2-6])\s?ª/g, (m, a, n) => a + D_N[n - 2]).replace(/[a-z]+/g, w => GIR[w] ?? w);
  s = s.replace(new RegExp(`\\b(na|de|da|ate|toda) ter\\b(?! que)|\\bter(?=(?:,| e| a) (?:${D_N.join('|')})\\b)|(?<=\\b(?:${D_N.join('|')})(?:,| e) )ter\\b(?! que)`, 'g'), (m, a) => (a ? a + ' ' : '') + 'terca');
  s = s.replace(new RegExp(`\\b(?:(?:todas )?as |(?:todos )?os |aos |nas |nos )(${D_N.join('|')})s\\b|\\b(${D_N.slice(0, 5).join('|')})s\\b`, 'g'), (m, a, b) => 'toda ' + (a || b));
  s = s.replace(/\bfi(m|nal) de semana\b/g, 'fimdesemana').replace(/\b(proxima|outra) semana\b|\bsemana (que vem|proxima|seguinte)\b/g, 'semanaquevem').replace(/\b(n?d?essa|n?d?esta) semana\b|\bresto da semana\b/g, 'essasemana');
  s = s.replace(new RegExp(`\\b(${Object.keys(N_N).join('|')})(?= (?:dias?|treinos?|semanas?|vez|vezes|min|km|k|x|mes|meses)\\b)`, 'g'), w => N_N[w]);
  return s.replace(/(\d) ?k\b/g, '$1 km').replace(/(\d)(km|min|x)\b/g, '$1 $2').replace(/ +/g, ' ');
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
function datas(c, hoje, tras) {
  const prox = /semanaquevem/.test(c), s0 = segunda(hoje), r = {l: [], faixa: false, prox}; let s = c, m;
  const tira = q => { s = s.slice(0, q.index) + ' ; ' + s.slice(q.index + q[0].length); }, poe = (a, b) => { if (!a || !b) return; if (a > b) b = mais(b, 7); const n = entre(a, b); if (n < 0 || n > 130) return; for (let i = 0; i <= n; i++) r.l.push(mais(a, i)); if (n) r.faixa = true; };
  const par = (x, y) => {
    let b = /^\d+$/.test(y) ? null : umaData(y, hoje, {prox, tras}), a = /^\d+$/.test(x) ? null : umaData(x, hoje, {prox, tras});
    if (!a && b) { const z = dt(b); a = iso(+x <= z.getDate() ? new Date(z.getFullYear(), z.getMonth(), +x, 12) : new Date(z.getFullYear(), z.getMonth() - 1, +x, 12)); }
    if (!b && a) { const z = dt(a); b = iso(+y >= z.getDate() ? new Date(z.getFullYear(), z.getMonth(), +y, 12) : new Date(z.getFullYear(), z.getMonth() + 1, +y, 12)); }
    poe(a, b);
  };
  for (const R of [`\\b(${RD}|\\d{1,2}) (?:e |, )?(?:a|ao|ate|ate o|ate a|volto|voltando)(?: o| a| no| na| em)? (${RD}|\\d{1,2})\\b(?! ?(?:km|min|x\\b|dias|treinos))`, `\\bentre (?:a |o )?(${RD}|\\d{1,2}) e (?:a |o )?(${RD}|\\d{1,2})\\b`]) while ((m = new RegExp(R).exec(s))) { if (/^\d+$/.test(m[1]) && /^\d+$/.test(m[2])) break; tira(m); par(m[1], m[2]); }
  if ((m = new RegExp(`\\b(?:ate|so volto|volto)(?: o| a| as| no| na| em)? (${RD})`).exec(s))) { tira(m); poe(hoje, umaData(m[1], hoje, {prox, tras})); }
  if ((m = /\b(?:por |durante |uns |umas |pel[ao]s |n?[ao]s )*(?:proxim[ao]s? )?(\d{1,2}) (dias?|semanas?|mes|meses)\b(?! antes| pra| ate| por)/.exec(s)) && !/\b(vezes|corro|correr) /.test(s.slice(0, 0))) { const o = new RegExp(`\\b(${RD})`).exec(s), a = o ? umaData(o[1], hoje, {prox, tras}) : hoje; tira(m); if (o) s = s.replace(o[0], ' ; '); poe(a, mais(a, m[1] * (m[2][0] === 's' ? 7 : m[2][0] === 'm' ? 30 : 1) - 1)); }
  if ((m = /\bfimdesemana( que vem)?/.exec(s))) { tira(m); const a = mais(s0, 5 + (prox || m[1] ? 7 : 0)); poe(a > hoje ? a : hoje, mais(a, 1)); }
  while ((m = new RegExp(`\\b(${RD})`).exec(s))) { const d = umaData(m[1], hoje, {prox, tras}); if (d) r.l.push(d); tira(m); }
  if (!r.l.length && prox) poe(mais(s0, 7), mais(s0, 13)); else if (!r.l.length && /essasemana/.test(s)) poe(hoje, mais(s0, 6));
  if (!r.l.length && (m = new RegExp(`\\b(?:em|no mes de|mes de|de|pra) (${RM})\\b`).exec(s))) { r.mes = M_N[m[1]]; }
  r.l = [...new Set(r.l)].sort(); return r;
}
const diasDaSemana = c => D_N.map((n, i) => new RegExp(`\\b${n}\\b`).test(c) ? i : -1).filter(i => i >= 0);
const kmDe = c => { let m; if (/\bsao silvestre\b/.test(c)) return 15; if (/\bmeia maratona\b|\bmeia\b(?! hora| noite|noite)|\b21 km\b|\bhalf\b/.test(c)) return 21.0975; if (/\bmaratona\b|\b42 km\b/.test(c)) return 42.195; if ((m = /\b(\d{1,2}(?:[.,]\d+)?) km\b/.exec(c))) return +m[1].replace(',', '.'); return 0; };
const CIDADES = [[/sp city|city marathon/, 'SP City'], [/golden run.*(rio|rj)|(rio|rj).*golden run/, 'ASICS Golden Run Rio'], [/golden run/, 'ASICS Golden Run São Paulo'], [/buenos aires|argentina/, 'Buenos Aires'], [/porto alegre|\bpoa\b/, 'Porto Alegre'], [/florianopolis|floripa/, 'Florianópolis'], [/\brio\b|\brj\b/, 'Rio de Janeiro'], [/sao paulo|\bsp\b/, 'São Paulo']];
const V_VIAJA = /\b(viaj\w*|viagem|ferias|fora de casa)\b/, V_TIRA = /\b(tir(?:a|ar|e|ei)|cancel\w*|desist\w*|remov\w*|apag\w*|nao (?:vou|quero|vai dar pra?)(?: mais)? (?:fazer|correr))\b/, V_MOVE = /\b(pass(?:a|ar|o)|jog(?:a|ar|o)|mud(?:a|ar|o)|troc\w*|adiant\w*|antecip\w*|empurr\w*|move|mover|coloc\w*|bot(?:a|ar|o)|poe|transfer\w*|lev(?:a|ar|o))\b/;
const MAL = {febre: /\b(gripad[oa]|gripe|febre|resfriad[oa]|doente|covid|dengue|virose|garganta)\b/, dor: /\b(dor|dores|doendo|doi|dolorid[oa]|machuquei|machucad[oa]|lesionei|lesao|lesionad[oa]|torci|fisgada|distensao|estirei|canelite|fascite|inflamad[oa])\b/, exausto: /\b(exaust[oa]|acabad[oa]|destruid[oa]|cansad[oa]|esgotad[oa]|mort[oa]|sem energia|moid[oa]|quebrad[oa])\b/};

/* uma frase vira uma ordem, ou null */
function ordem(c, cx) {
  const {hoje, cfg} = cx, nova = c.replace(/\bantes d[aeo]\b[^,;]*/, ' ').split(/\b(?:em vez d|no lugar d|ao inves d)[aeo]?\b/)[0], km = kmDe(nova) || kmDe(c), nao = /\b(nao|nem|sem|nunca)\b/.test(c), seg = leTempo(c, km); let q = datas(c, hoje), m;
  const alvo = alvoDe(cfg), cid = CIDADES.find(([r]) => r.test(nova))?.[1], fut = q.l.filter(d => d >= hoje), prova = km >= 5 && /\b(prova|corrida|meia|maratona|km|sao silvestre)\b/.test(c);
  /* desfazer ausência */
  if (/\bnao (?:vou|vai ter|tem) mais (?:viaj|viagem|sair)|\bcancel\w* (?:a |minha )?viagem|\b(?:ja )?voltei\b|\b(?:ja )?(?:passou|melhorei|sarei|curei)\b|\bto (?:bem|melhor|curad[oa])\b/.test(c)) return {t: 'voltei'};
  /* já aconteceu */
  if (/\b(furei|faltei|pulei|matei|perdi) (?:o |a |ontem|hoje|treino|corrida)|\bnao (?:corri|treinei|fiz|fui|rolou|deu tempo|consegui)\b|\b(furei|faltei)\b/.test(c)) { q = datas(c, hoje, true); return {t: 'furo', l: q.l.length ? q.l : [hoje]}; }
  /* tempo de prova: define os ritmos */
  if (seg && km >= 1 && !/\b(quero|queria|sonho|meta|fechar|completar|sub)\b/.test(c) && seg / km > 150 && seg / km < 720 && !(/\bcorri\b/.test(c) && /\b(hoje|ontem)\b/.test(c) && ![5, 10, 15, 21.0975, 42.195].includes(km))) return km >= 1.5 ? {t: 'marca', km, seg} : {t: 'fala', txt: 'Preciso de um tempo de 3 km pra cima. Um de 5 ou 10 km já serve.'};
  if (/\b(corri|fiz|rodei|treinei|acabei)\b/.test(c) && !/\bquero\b/.test(c)) { q = datas(c, hoje, true); return {t: 'feito', d: q.l[0] || hoje, km}; }
  if (seg >= 1500 && /\b(quero|queria|meta|sonho|fechar|completar|terminar|sub|abaixo|objetivo|correr)\b/.test(c) && !/\bmin (?:por dia|de treino)/.test(c)) return {t: 'meta', seg, km: km || alvo.km};
  /* corpo */
  for (const k in MAL) if (MAL[k].test(c) && !/\bsem (dor|febre)\b/.test(c)) { const d = fut.filter(x => x > hoje); return {t: 'mal', q: k, ate: d[d.length - 1]}; }
  if (/\b(muito|bem|mto|mt|ta|esta|achei|plano) *(?:muito |bem |meio )*(puxad[oa]|pesad[oa]|dificil|forte demais|corrid[oa] demais)\b|\bta demais\b|\b(alivi\w*|diminu\w*|reduz\w*|menos) (?:o |a |os |um pouco )*(?:volume|plano|km|treinos?|carga)?\b/.test(c) && !q.faixa) return {t: 'ajuste', n: -1};
  if (/\b(muito|bem|ta|esta|achei|plano) *(?:muito |bem |meio )*(facil|leve|tranquil[oa]|fraco)\b|\b(aument\w*|mais) (?:o |a |os |um pouco )*(?:volume|km|carga)\b/.test(c) && !fut.length) return {t: 'ajuste', n: 1};
  /* provas */
  if (V_TIRA.test(c) && prova && !/\bvou fazer\b.*\bem vez\b/.test(c) && !/\b(?:quero|vou|fazer|correr) (?:a |uma? )?(?:meia|maratona|prova).*\bno lugar\b/.test(c)) return {t: 'tira', km, cid, mes: q.mes, l: q.l};
  if (V_TIRA.test(c) && cid && !q.l.length) return {t: 'tira', km: 0, cid};
  if ((prova && !/\bpor semana\b|\bsemanais\b/.test(c) && !(km < 20 && /\b(corro|rodo|faco)\b/.test(c))) && (km === 5 || km === 10 || km >= 12) && !/\blongao\b/.test(c) || cid && /\b(quero|vou|inscrev|correr|fazer|incluir|adicion|coloc|bota)\w*/.test(c)) {
    const modo = /\b(como treino|de treino|leve|sem forcar|de boa|na boa)\b/.test(c) ? 'treino' : /\b(pra valer|valendo|forte|recorde|rp|pra tempo)\b/.test(c) ? 'valendo' : undefined;
    const rel = /\b(?:em|daqui (?:a )?|dentro de) (\d{1,2}) (semanas?|meses|mes)\b/.exec(c);
    let l = fut; if (rel) l = [mais(hoje, rel[1] * (rel[2][0] === 's' ? 7 : 30.4 | 0))];
    return {t: 'prova', km, l: l.slice(-1), mes: q.mes, cid, modo, troca: /\b(em vez|no lugar|troc\w*|meu alvo|minha prova principal|meu objetivo|agora (?:e|vai ser)|mudei (?:de|a) prova)\b/.test(c), vaga: !km && !cid};
  }
  if ((m = /\b(\d{1,3}) km (?:por|na|a|toda) semana\b|\b(\d{1,3}) km semanais\b/.exec(c))) return {t: 'vol', km: +(m[1] || m[2])};
  /* dias da semana */
  const ds = diasDaSemana(c), toda = /\b(toda|sempre|todas as semanas|toda semana|nunca|fix[oa]|a partir de agora|daqui pra frente)\b/.test(c), so = /\bso\b/.test(c);
  if (/\blongao\b/.test(c) && ds.length === 1 && !/\b(essasemana|semanaquevem|proxima)\b/.test(c) && (toda || /\blongao (?:no|na|aos?|de|e|pra|sempre) /.test(c)) && !(V_MOVE.test(c) && !toda)) return {t: 'longo', d: ds[0]};
  if (/\blongao\b/.test(c) && V_MOVE.test(c) && fut.length) return {t: 'move', obj: 'longo', para: fut[fut.length - 1], recorrente: ds.length === 1 ? ds[0] : null};
  if ((m = /\b([2-7]) ?(?:dias|vezes|treinos|x)\b(?: de corrida)?(?: (?:por|na|pra|a|cada) semana)?/.exec(c)) && !q.faixa && !/\b(viaj|ferias|parad[oa]|fora|descans)/.test(c) && (/\bsemana\b|\bvezes\b| x\b/.test(m[0]) || /\b(correr|corro|treinar|treino|quero|consigo|posso)\b/.test(c))) return {t: 'nDias', n: lim(+m[1], 3, 6), pediu: +m[1]};
  if (ds.length > 1 && !nao && !V_MOVE.test(c) && !V_VIAJA.test(c) && (so || /\b(consigo|posso|da|vou|corro|correr|quero|treino|dias|livre)\b/.test(c) || ds.length > 2)) return {t: 'dias', l: ds};
  const ocupado = /\b(plantao|reuniao|compromisso|aula|curso|faculdade|futebol|pelada|musculacao|academia|trabalho ate)\b/.test(c);
  if (ds.length && toda && (nao || ocupado)) return {t: 'semDia', l: ds};
  if (ds.length > 1 && nao && !V_MOVE.test(c)) return {t: 'semDia', l: ds};
  if (ds.length === 1 && toda && !nao) return {t: 'comDia', l: ds};
  /* mover um treino */
  if (V_MOVE.test(c) && fut.length === 2 && !V_VIAJA.test(c)) { const [a, b] = ordemDatas(c, hoje); return {t: 'move', de: a, para: a > b && entre(b, a) < 7 && ds.length ? mais(b, 7) : b}; }
  if (V_MOVE.test(c) && fut.length === 1 && /\b(treino|corrida|isso|hoje|tiros?|leve)\b/.test(c) && fut[0] !== hoje) return {t: 'move', de: hoje, para: fut[0]};
  /* ausência */
  if (V_VIAJA.test(c) || fut.length > 2 && (nao || /\b(folga|parad[oa]|descans\w*|pausa|semana de prova|plantao)\b/.test(c)) || fut.length > 2 && q.faixa) return fut.length ? {t: 'viagem', de: fut[0], ate: fut[fut.length - 1], corre: /\bda pra correr|\bvou correr|\bcorrendo\b/.test(c) ? true : nao && /\bcorr|\btrein/.test(c) ? false : undefined, viagem: V_VIAJA.test(c)} : {t: 'fala', txt: 'De que dia a que dia? Escreve assim: “viajo de 10 a 20 de março”.'};
  if (fut.length && (nao || /\b(folga|descans\w*|pul(?:a|ar|o)|casamento|festa|aniversario|plantao|reuniao|compromisso|voo|cirurgia)\b/.test(c))) return {t: 'folga', l: fut, dia: nao && ds.length === 1 && fut.length === 1 && !/\b(essasemana|semanaquevem|dia \d|\d\/|que vem)\b/.test(c) ? ds[0] : null, ...(/\bnao (?:\w+ ){0,2}mais\b/.test(c) && {sempre: true})};
  if (/\b(quero|queria|vou|da pra|posso) (?:correr|treinar) mais\b/.test(c)) return {t: 'ajuste', n: 1};
  if (/\b(quero|queria|vou|preciso) (?:correr|treinar) menos\b/.test(c)) return {t: 'ajuste', n: -1};
  if (fut.length === 1 && !nao && /\b(quero|vou|posso|consigo|da pra|bora|correr|treinar|treino)\b/.test(c)) return {t: 'extra', d: fut[0], km: km < 40 ? km : 0};
  if (/\b(folga|descansar|nao vou correr|nao vai dar|nao da|nao vou conseguir|sem tempo)\b/.test(c)) return {t: 'folga', l: [hoje]};
  return null;
}
/* datas na ordem em que aparecem na frase: "troca quinta por quarta" */
const ordemDatas = (c, hoje) => [...c.matchAll(new RegExp(`\\b(${RD})`, 'g'))].map(x => umaData(x[1], hoje)).filter(Boolean);
function leFrase(txt, cx) {
  const c = arrumaTexto(txt), inteira = ordem(c, cx), partes = c.split(/ e tambem |; |\. |\n| (?:mas|e|,) (?=(?:quero |vou |viaj|nao (?:da|posso|consigo|corro|vou)|to com |toda |so (?:consigo|posso)|meu tempo|fiz ))/).map(x => ` ${x.trim()} `).filter(x => x.trim().length > 3);
  if (partes.length < 2) return inteira ? [inteira] : [];
  const l = partes.map(p => ordem(p, cx)).filter(Boolean);
  return l.length ? l : inteira ? [inteira] : [];
}
if (typeof module !== 'undefined') module.exports = {leFrase, arrumaTexto, leTempo, datas, ordem, D_N};
