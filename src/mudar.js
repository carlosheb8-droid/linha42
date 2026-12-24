/* mudar.js: a ordem que veio do texto vira uma configuração nova. Nada vale antes da pessoa confirmar */
if (typeof require !== 'undefined' && typeof module !== 'undefined') Object.assign(globalThis, require('./motor.js'), require('./provas.js'));
const copia = o => JSON.parse(JSON.stringify(o)), idNovo = (d, km) => `p${d}-${Math.round(km)}`;
const nomeSolto = (km, d) => `${km > 42 && km < 43 ? 'Maratona' : km > 21 && km < 21.2 ? 'Meia' : `${num(km)} km`} de ${porExtenso(d)}`;
/* que provas cabem no que ela pediu: as que existem de verdade primeiro, domingos soltos depois */
function opcoesDaProva(o, cx) {
  const {hoje, cfg} = cx, alvo = alvoDe(cfg), min = mais(hoje, 6), tem = (p, km) => p.kms.some(k => Math.abs(k - km) < .6), kmPara = p => o.km ? p.kms.find(k => Math.abs(k - o.km) < .6) : alvo.km > 30 && p.data < alvo.data && p.kms.includes(21.0975) ? 21.0975 : p.kms[0];
  const faz = p => ({data: p.data, nome: nomeDaProva(p, kmPara(p)), km: kmPara(p), site: p.site, real: true});
  if (o.l?.length) { const d = o.l[0], p = PROVAS.find(p => p.data === d && (!o.km || tem(p, o.km)) && (!o.cid || p.cidade === o.cid || p.nome === o.cid)); return p ? [faz(p)] : o.km ? [{data: d, km: o.km, nome: nomeSolto(o.km, d)}] : []; }
  const l = PROVAS.filter(p => p.data >= min && (!o.km || tem(p, o.km)) && (!o.cid || p.cidade === o.cid || p.nome === o.cid) && (o.mes == null || dt(p.data).getMonth() === o.mes) && !cfg.provas.some(q => q.data === p.data)).map(faz);
  if (o.km === 15) { const y = dt(hoje).getFullYear(), d = `${mais(hoje, 6) > `${y}-12-31` ? y + 1 : y}-12-31`; return [{data: d, km: 15, nome: 'São Silvestre', real: true}]; }
  if (o.cid || o.km && o.mes == null) return l.slice(0, 5);
  if (o.mes == null) return [];
  if (l.length >= 2) return l.slice(0, 5);
  const h = dt(hoje), y = h.getFullYear() + (o.mes < h.getMonth() ? 1 : 0), dom = [];
  for (let d = new Date(y, o.mes, 1, 12); d.getMonth() === o.mes; d.setDate(d.getDate() + 1)) if (d.getDay() === 0 && iso(d) >= min && !l.some(p => p.data === iso(d))) dom.push({data: iso(d), km: o.km, nome: nomeSolto(o.km, iso(d))});
  return [...l, ...dom].sort((a, b) => a.data < b.data ? -1 : 1).slice(0, 5);
}
/* distância boa entre a prova do meio e a principal: nem colada, nem longe demais */
const espaco = (p, alvo) => entre(p.data, alvo.data) / 7;
function melhorProva(ops, alvo) { const bom = p => { const s = espaco(p, alvo); return s < 0 ? 40 : Math.abs(Math.min(s, 12) - (alvo.km > 30 ? 8 : 5)) + (p.real ? 0 : 1.5); }; return ops.reduce((m, p, i) => bom(p) < bom(ops[m]) ? i : m, 0); }
const notaDaProva = (p, alvo) => { const s = Math.round(espaco(p, alvo)); return s < 0 ? 'depois da prova principal' : s === 0 ? 'na mesma semana' : `${s} ${s === 1 ? 'semana' : 'semanas'} antes`; };
function acertaLongo(c) { c.dias = [...new Set(c.dias)].sort((a, b) => a - b); if (!c.dias.includes(c.longo)) c.longo = c.dias.includes(6) ? 6 : c.dias.includes(5) ? 5 : c.dias[c.dias.length - 1]; }
const semDoLongo = (pl, d) => pl.semanas.find(w => d >= w.seg && d <= w.dom)?.ses.find(x => x.tipo === 'longo');
const soOuToda = (o, val) => ({campo: 'sempre', txt: '', ops: [[false, `Só ${DIAC[o.dia]}, ${curto(o.l[0])}`], [true, `${o.dia > 4 ? 'Todo' : 'Toda'} ${DIAS[o.dia]}`]], val});
const PARA = {dor: 7, febre: 5, exausto: 1};
/* esc: o que a pessoa escolheu na tela quando a frase deixou algo em aberto */
function aplica(ordens, cx, esc = {}) {
  const {hoje, cfg, pl} = cx, c = copia(cfg), f = copia(cx.feitos || {}), r = {cfg: c, feitos: f, falas: [], opcoes: null, perguntas: [], mexeu: false};
  c.fora ??= []; c.trocas ??= []; c.extra ??= {};
  const mexe = () => { r.mexeu = true; };
  for (const o of ordens) {
    const alvo = alvoDe(c);
    if (o.t === 'fala') r.falas.push(o.txt);
    else if (o.t === 'prova') {
      const ops = opcoesDaProva(o, {...cx, cfg: c});
      if (!ops.length) { r.falas.push(o.cid ? 'Não achei essa prova na minha lista. Escreve com a data: “meia dia 25 de julho”.' : 'Quando é? Escreve o mês ou o dia: “meia em julho”, “10 km dia 14/3”.'); continue; }
      const k = Math.min(esc.prova ?? melhorProva(ops, alvo), ops.length - 1), p = {...ops[k], id: idNovo(ops[k].data, ops[k].km), ...(o.modo && {modo: o.modo})}; delete p.real;
      r.opcoes = ops.map((x, i) => ({nome: x.nome, data: x.data, nota: o.troca ? '' : notaDaProva(x, alvo), site: x.site, sim: i === k}));
      if (p.data < mais(hoje, 6)) { r.falas.push('Essa é em menos de uma semana. Dá pra correr como treino, mas não dá pra preparar.'); continue; }
      if (c.provas.some(q => q.data === p.data)) { r.falas.push('Já tem uma prova nesse dia.'); continue; }
      if (o.troca) { c.provas = [...c.provas.filter(q => q.id !== alvo.id && q.data < p.data), {...p, alvo: true}]; }
      else if (p.data > alvo.data && p.km >= alvo.km) { c.provas = [...c.provas.map(q => ({...q, alvo: false})), {...p, alvo: true}]; r.falas.push(`Como ela vem depois e é ${p.km > alvo.km ? 'mais longa' : 'da mesma distância'}, passa a ser a prova principal.`); }
      else c.provas.push(p);
      if (p.km > 30 && alvo.km > 30 && !o.troca && entre(p.data, alvo.data) > 0 && entre(p.data, alvo.data) < 84) r.falas.push('Duas maratonas com menos de 12 semanas entre elas é muito. Eu escolheria uma.');
      mexe();
    } else if (o.t === 'tira') {
      const bate = p => (!o.km || Math.abs(p.km - o.km) < .6) && (o.mes == null || dt(p.data).getMonth() === o.mes) && (!o.cid || PROVAS.some(q => q.data === p.data && (q.cidade === o.cid || q.nome === o.cid))) && (!o.l?.length || o.l.includes(p.data)), l = c.provas.filter(bate), p = l.find(x => !x.alvo) || l[0];
      if (!p) { r.falas.push('Não achei essa prova no seu caminho.'); continue; }
      if (c.provas.length === 1) { r.falas.push(`${p.nome} é a prova principal. Me diz qual entra no lugar: “quero a meia de Buenos Aires em vez da maratona”.`); continue; }
      c.provas = c.provas.filter(q => q.id !== p.id); if (p.alvo) c.provas.sort((a, b) => a.data < b.data ? -1 : 1)[c.provas.length - 1].alvo = true; mexe();
    } else if (o.t === 'dias' || o.t === 'semDia' || o.t === 'comDia' || o.t === 'folga' && o.dia != null && (esc.sempre ?? o.sempre)) {
      if (o.t === 'folga') { r.perguntas.push(soOuToda(o, true)); o.t = 'semDia'; o.l = [o.dia]; }
      const l = o.t === 'dias' ? o.l : o.t === 'semDia' ? c.dias.filter(d => !o.l.includes(d)) : [...c.dias, ...o.l];
      if (o.t === 'semDia' && l.length === c.dias.length) { r.falas.push('Nesse dia já era folga.'); continue; }
      if (l.length < 3) { r.falas.push(`Com ${l.length === 1 ? 'um dia' : 'dois dias'} por semana o plano não se sustenta. Me diz pelo menos três.`); continue; }
      if (l.length > 6) { r.falas.push('Um dia de folga por semana fica. É nele que o corpo melhora.'); continue; }
      c.dias = l;
      /* perdeu um dia: oferece outro no lugar */
      if (o.t === 'semDia' && l.length < 5) { const livres = [0, 1, 2, 3, 4, 5, 6].filter(x => !l.includes(x) && !o.l.includes(x)).sort((a, b) => Math.abs(a - o.l[0]) - Math.abs(b - o.l[0])).slice(0, 2).sort(); r.perguntas.push({campo: 'outro', txt: 'Outro dia no lugar?', ops: [[-1, `Não, fico com ${l.length}`], ...livres.map(x => [x, DIAS[x][0].toUpperCase() + DIAS[x].slice(1)])], val: esc.outro ?? -1}); if (esc.outro >= 0) c.dias.push(esc.outro); }
      acertaLongo(c); mexe();
    } else if (o.t === 'nDias') {
      if (o.pediu !== o.n) r.falas.push(o.pediu > 6 ? 'Um dia de folga por semana fica. Deixei seis.' : 'Com dois dias não dá pra preparar essa prova. Deixei três.');
      const d = (a, b) => { const x = Math.abs(a - b); return Math.min(x, 7 - x); };
      while (c.dias.length > o.n) { const l = c.dias.filter(x => x !== c.longo).sort((a, b) => d(a, c.longo) - d(b, c.longo) || b - a); c.dias = c.dias.filter(x => x !== l[0]); }
      while (c.dias.length < o.n) { const l = [0, 1, 2, 3, 4, 5, 6].filter(x => !c.dias.includes(x)).sort((a, b) => Math.min(...c.dias.map(x => d(b, x))) - Math.min(...c.dias.map(x => d(a, x))) || d(b, c.longo) - d(a, c.longo)); c.dias.push(l[0]); }
      acertaLongo(c); mexe();
    } else if (o.t === 'longo') { if (!c.dias.includes(o.d)) { c.dias = [...c.dias.filter(x => x !== c.longo || c.dias.length > 5), o.d]; if (c.dias.length < cfg.dias.length) c.dias.push([1, 3, 2, 4, 0].find(x => !c.dias.includes(x))); } c.longo = o.d; acertaLongo(c); mexe(); }
    else if (o.t === 'folga') {
      if (o.dia != null) r.perguntas.push(soOuToda(o, false));
      if (!o.l.some(d => pl.dias[d])) { r.falas.push(o.l.length > 1 ? 'Nesses dias já não tinha treino.' : o.l[0] === hoje ? 'Hoje já era folga.' : `${porExtenso(o.l[0])} já era folga.`); if (!r.perguntas.length) continue; }
      else for (const d of o.l) { if (d === hoje) f[d] = {nao: true}; else c.fora.push({de: d, ate: d, motivo: 'folga'}); }
      mexe();
    } else if (o.t === 'viagem') {
      const corre = o.corre ?? (o.viagem ? esc.corre : false) ?? false; if (o.corre === undefined && o.viagem) r.perguntas.push({campo: 'corre', txt: 'Dá pra correr lá?', ops: [[false, 'Não'], [true, 'Sim, leve']], val: corre});
      c.fora.push({de: o.de, ate: o.ate, motivo: o.viagem ? 'viagem' : 'pausa', ...(corre && {corre: true})}); mexe();
    } else if (o.t === 'voltei') { const y = mais(hoje, -1), antes = c.fora.length; c.fora = c.fora.filter(x => x.de < hoje).map(x => x.ate >= hoje ? {...x, ate: y} : x); r.falas.push(antes ? 'Bem-vindo de volta. O plano retoma daqui, por baixo.' : 'Boa. Não tinha pausa marcada, então o plano segue igual.'); mexe(); }
    else if (o.t === 'mal') {
      const n = esc.dias ?? (o.ate ? entre(hoje, o.ate) + 1 : PARA[o.q]);
      r.falas.push({dor: 'Dor que muda a sua passada é pra parar. Se não passar em uma semana, procura um ortopedista ou um fisioterapeuta.', febre: 'Com febre não se corre. Volta só depois de um dia inteiro sem sintoma.', exausto: 'Cansaço assim pede descanso. Um dia parado não tira nada do que você já fez.'}[o.q]);
      r.perguntas.push({campo: 'dias', txt: 'Quanto tempo parado?', ops: [[1, 'Só hoje'], [3, '3 dias'], [7, '1 semana'], [14, '2 semanas']], val: [1, 3, 7, 14].includes(n) ? n : null});
      if (n === 1) f[hoje] = {nao: true}; else c.fora.push({de: hoje, ate: mais(hoje, n - 1), motivo: o.q}); mexe();
    } else if (o.t === 'marca') { c.marca = {km: o.km, seg: o.seg, em: hoje}; mexe(); }
    else if (o.t === 'meta') {
      if (!c.marca) { r.falas.push(`Me diz um tempo recente de 5 ou 10 km, e eu te digo se ${relogioDe(o.seg)} cabe.`); continue; }
      const p = [...c.provas].find(x => Math.abs(x.km - o.km) < .6) || alvo, rt = ritmos(c, plano(c, f, hoje).pico), hj = p.km > 42 && p.km < 43 ? rt.t42 : tempoDe(rt.vd, p.km), k = o.seg / hj;
      r.falas.push(`Com o seu tempo de hoje, ${p.nome} sairia perto de ${relogioDe(r5(hj / 60) * 60)}. ${k >= 1 ? `${relogioDe(o.seg)} já cabe.` : k > .95 ? `${relogioDe(o.seg)} é uma boa meta: dá pra buscar com o plano.` : k > .9 ? `${relogioDe(o.seg)} é ambicioso. Pode acontecer, mas não conta com isso.` : `${relogioDe(o.seg)} está longe pra esta vez. Eu miraria em ${relogioDe(r5(hj * .95 / 60) * 60)}.`}`);
    } else if (o.t === 'ajuste') { const n = lim((c.ajuste || 0) + o.n, -2, 2); if (n === (c.ajuste || 0)) r.falas.push(o.n > 0 ? 'Já está no máximo que eu subiria.' : 'Já está no mínimo pra essa prova.'); else { c.ajuste = n; mexe(); r.falas.push(o.n > 0 ? 'Subi o volume uns 10%. O longão continua crescendo no passo seguro.' : 'Baixei o volume uns 10%.'); } }
    else if (o.t === 'vol') { if (entre(c.inicio, hoje) > 14) r.falas.push('Eu já uso o que você correu nas últimas semanas.'); else { c.vol = o.km; c.maior = Math.max(Math.min(c.maior || 0, o.km), Math.round(o.km * .35)); mexe(); } }
    else if (o.t === 'feito') { const km = o.km || pl.dias[o.d]?.km || 5; f[o.d] = {km}; r.falas.push(`Anotado: ${num(km)} km ${o.d === hoje ? 'hoje' : o.d === mais(hoje, -1) ? 'ontem' : 'em ' + porExtenso(o.d)}.`); mexe(); }
    else if (o.t === 'furo') { const l = o.l.filter(d => pl.dias[d]); if (!l.length) { r.falas.push(o.l[0] === hoje ? 'Hoje não tinha treino.' : 'Nesse dia não tinha treino.'); continue; } for (const d of l) f[d] = {nao: true}; if (!l.some(d => ehForte(pl.dias[d]))) r.falas.push('Corrida leve que fura não volta. Segue o plano.'); mexe(); }
    else if (o.t === 'move') {
      const de = o.obj === 'longo' ? semDoLongo(pl, o.para)?.data : o.de;
      if (!de) { r.falas.push('Nessa semana não tem longão.'); continue; }
      if (!pl.dias[de]) { r.falas.push(de === hoje ? 'Hoje não tem treino pra mudar.' : `Em ${porExtenso(de)} não tem treino pra mudar.`); continue; }
      if (pl.dias[de].tipo === 'prova' || pl.dias[o.para]?.tipo === 'prova') { r.falas.push('Prova não muda de dia.'); continue; }
      c.trocas.push([de, o.para]); mexe();
    } else if (o.t === 'extra') { const x = pl.dias[o.d]; if (x) r.falas.push(`${o.d === hoje ? 'Hoje' : porExtenso(o.d)} já tem treino: ${x.nome.toLowerCase()}, ${num(x.km)} km.`); else { c.extra[o.d] = Math.min(o.km || 5, 12); mexe(); } }
  }
  return r;
}
if (typeof module !== 'undefined') module.exports = {aplica, opcoesDaProva, melhorProva, notaDaProva, copia, acertaLongo, nomeSolto, idNovo};
