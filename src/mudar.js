/* mudar.js: a ordem que veio do texto vira uma configuração nova. Nada vale antes da pessoa confirmar */
if (typeof require !== 'undefined' && typeof module !== 'undefined') Object.assign(globalThis, require('./motor.js'), require('./provas.js'), require('./ajuste.js'), {cidadeDaProva: require('./texto.js').cidadeDaProva});
const copia = o => JSON.parse(JSON.stringify(o)), idNovo = (d, km) => `p${d}-${Math.round(km)}`;
const nomeSolto = (km, d) => `${km > 42 && km < 43 ? 'Maratona' : km > 21 && km < 21.2 ? 'Meia' : `${num(km)} km`} de ${porExtenso(d)}`;
/* que provas cabem no que ela pediu: as que existem de verdade primeiro, domingos soltos depois */
function opcoesDaProva(o, cx) {
  const {hoje, cfg} = cx, alvo = alvoDe(cfg), min = mais(hoje, 6), tem = (p, km) => p.kms.some(k => Math.abs(k - km) < .6), kmPara = p => o.km ? p.kms.find(k => Math.abs(k - o.km) < .6) : alvo.km > 30 && p.data < alvo.data && p.kms.includes(21.0975) ? 21.0975 : p.kms[0];
  const faz = p => ({data: p.data, nome: nomeDaProva(p, kmPara(p)), km: kmPara(p), site: p.site, real: true});
  if (o.l?.length) { const d = o.l[0], p = PROVAS.find(p => p.data === d && (!o.km || tem(p, o.km)) && (!o.cid || p.cidade === o.cid || p.nome === o.cid)); return p ? [faz(p)] : o.km ? [{data: d, km: o.km, nome: nomeSolto(o.km, d)}] : []; }
  const l = PROVAS.filter(p => p.data >= min && (!o.km || tem(p, o.km)) && (!o.cid || p.cidade === o.cid || p.nome === o.cid) && (o.mes == null || dt(p.data).getMonth() === o.mes) && !cfg.provas.some(q => q.data === p.data)).map(faz);
  if (o.km === 15) { const y = dt(hoje).getFullYear(), d = `${o.ano || (mais(hoje, 6) > `${y}-12-31` ? y + 1 : y)}-12-31`; return [{data: d, km: 15, nome: 'São Silvestre', real: true}]; }
  if (o.cid || o.km && o.mes == null) { const casa = cidadeDaProva(alvo), nota = p => melhorNota(p, alvo) - (o.troca && casa && PROVAS.some(q => q.data === p.data && q.cidade === casa) ? 60 : 0); return l.map(p => [nota(p), p]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => ({...x[1], nota: x[0]})).sort((a, b) => a.data < b.data ? -1 : 1); }
  if (o.mes == null) return [];
  const naParte = d => !o.parte || (o.parte[0] === 'f' ? +d.slice(8) >= 18 : o.parte === 'meio' ? +d.slice(8) > 8 && +d.slice(8) < 22 : +d.slice(8) < 13);
  if (l.length >= 2 && !o.parte) return l.slice(0, 5);
  const h = dt(hoje), y = o.ano || h.getFullYear() + (o.mes < h.getMonth() ? 1 : 0), dom = [];
  for (let d = new Date(y, o.mes, 1, 12); d.getMonth() === o.mes; d.setDate(d.getDate() + 1)) if (d.getDay() === 0 && iso(d) >= min && !l.some(p => p.data === iso(d))) dom.push({data: iso(d), km: o.km, nome: nomeSolto(o.km, iso(d))});
  return [...l, ...dom].filter(p => naParte(p.data)).sort((a, b) => a.data < b.data ? -1 : 1).slice(0, 5);
}
/* distância boa entre a prova do meio e a principal: nem colada, nem longe demais */
const espaco = (p, alvo) => entre(p.data, alvo.data) / 7;
const melhorNota = (p, alvo) => { const s = espaco(p, alvo); return s < 0 ? 40 : Math.abs(Math.min(s, 12) - (alvo.km > 30 ? 8 : 5)) + (p.real ? 0 : 1.5); };
function melhorProva(ops, alvo) { const bom = p => p.nota ?? melhorNota(p, alvo); return ops.reduce((m, p, i) => bom(p) < bom(ops[m]) ? i : m, 0); }
const notaDaProva = (p, alvo) => { const s = Math.round(espaco(p, alvo)); return s < 0 ? 'depois da prova principal' : s === 0 ? 'na mesma semana' : `${s} ${s === 1 ? 'semana' : 'semanas'} antes`; };
/* a pessoa ditou os dias: daqui pra frente são esses */
function acertaLongo(c) { delete c.auto; delete c.nao; delete c.quer; c.dias = [...new Set(c.dias)].sort((a, b) => a - b); if (!c.dias.includes(c.longo)) c.longo = c.dias.includes(6) ? 6 : c.dias.includes(5) ? 5 : c.dias[c.dias.length - 1]; }
const semDoLongo = (pl, d) => pl.semanas.find(w => d >= w.seg && d <= w.dom)?.ses.find(x => x.tipo === 'longo');
const soOuToda = (o, val) => ({campo: 'sempre', txt: '', ops: [[false, `Só ${DIAC[o.dia]}, ${curto(o.l[0])}`], [true, `${o.dia > 4 ? 'Todo' : 'Toda'} ${DIAS[o.dia]}`]], val});
const PARA = {dor: 7, febre: 5, exausto: 1, alarme: 7};
const ehAlvo = (s, alvo) => !s || (!s.km || Math.abs(s.km - alvo.km) < .6) && (!s.cid || cidadeDaProva(alvo) === s.cid || alvo.nome.includes(s.cid));
/* esc: o que a pessoa escolheu na tela quando a frase deixou algo em aberto */
function aplica(ordens, cx, esc = {}) {
  const {hoje, cfg, pl} = cx, c = copia(cfg), f = copia(cx.feitos || {}), r = {cfg: c, feitos: f, falas: [], opcoes: null, perguntas: [], pergs: [], sugere: [], mexeu: false, ja: true};
  c.fora ??= []; c.trocas ??= []; c.extra ??= {}; c.ajustes ??= {}; if (c.auto) c.nao ??= [];
  /* o que muda só um dia vale na hora. o que mexe no plano inteiro mostra antes e pede o sim */
  const mexe = na => { r.mexeu = true; if (!na) r.ja = false; };
  ordens = ordens.flatMap(o => { if (o.t !== 'troca') return [o]; const alvo = alvoDe(c), sai = !ehAlvo(o.sai, alvo) && c.provas.find(p => !p.alvo && ehAlvo(o.sai, p)), {sai: _, ...p} = o; return [...(sai ? [{t: 'tira', km: sai.km, l: [sai.data], quieto: true}] : []), {...p, t: 'prova', troca: !sai}]; });
  for (const o of ordens) {
    const alvo = alvoDe(c);
    if (o.t === 'fala') { r.falas.push(o.txt); if (o.sugere) r.sugere.push(...o.sugere); }
    else if (o.t === 'desfaz') r.desfaz = true;
    else if (o.t === 'parado') { const k = o.n >= 90 ? .3 : o.n >= 28 ? .5 : o.n >= 14 ? .7 : .85; if (o.n < 7) { r.falas.push('Menos de uma semana parado não muda nada. Segue o plano.'); continue; } if (entre(c.inicio, hoje) > o.n) c.fora.push({de: mais(hoje, -o.n), ate: mais(hoje, -1), motivo: 'pausa'}); else { c.vol = Math.round(c.vol * k); c.maior = Math.round((c.maior || 0) * k); } r.falas.push(k < .7 ? 'Então a volta começa por baixo e sobe aos poucos.' : 'Pouca coisa se perde nesse tempo. Volto um degrau e subo de novo.'); mexe(); }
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
    } else if (o.t === 'aj') {
      /* o treino deste dia acabou de ir pra outro: aqui o dia está livre */
      const saiu = ordens.some(q => q.t === 'move' && q.de === o.d && !pl.dias[q.para]), x = saiu ? null : pl.dias[o.d], a = o.a;
      if (x?.tipo === 'prova') { r.falas.push('Na prova eu não mexo.'); continue; }
      if (f[o.d]) { r.falas.push(f[o.d].nao ? 'Esse treino já saiu da semana.' : 'Esse treino você já fez.'); continue; }
      if (!x || x.foi || x.perdeu) { if (o.cansado || a.forca < 0 && !a.livro && !a.jeito || !(a.jeito || a.km || a.min || a.livro || a.livre)) { r.falas.push(`${o.d === hoje ? 'Hoje' : porExtenso(o.d)} já é folga. Descansa.`); continue; } c.extra[o.d] = Math.min(a.km || 5, 12); }
      c.ajustes[o.d] = somaAjuste(c.ajustes[o.d], a); r.dia = o.d; if (o.cansado) r.cansado = true; mexe(true);
    } else if (o.t === 'quanto') {
      r.perguntas.push({campo: 'min', txt: 'Quanto tempo dá?', ops: [[20, '20 min'], [30, '30 min'], [40, '40 min'], [0, 'Nada hoje']], val: esc.min ?? null});
      if (esc.min) { c.ajustes[o.d] = somaAjuste(c.ajustes[o.d], {min: esc.min}); r.dia = o.d; r.perguntas = []; mexe(true); } else if (esc.min === 0) { f[o.d] = {nao: true}; r.furo = [o.d]; r.perguntas = []; mexe(true); }
    } else if (o.t === 'perg') r.pergs.push(o);
    else if (o.t === 'alarme') { r.falas.push('Para por agora. Dor no peito, falta de ar fora do normal, tontura ou desmaio é caso de médico, e logo. O plano espera.'); c.fora.push({de: hoje, ate: mais(hoje, 6), motivo: 'pausa'}); mexe(); }
    else if (o.t === 'gosto') { const {t: _, menos, menosLongo, ...g} = o; if (menosLongo) { g.teto = Math.max(10, Math.round((c.gosto?.teto || pl.maiorLongo || 28) * .85)); if (alvo.km > 30 && g.teto < 26) r.falas.push('Com menos de 26 km de longão, a maratona fica bem mais dura no fim. Dá, mas vai com calma nela.'); } c.gosto = {...c.gosto, ...g}; if (g.tipo === 'misto') delete c.gosto.tipo; if (g.teto) c.gosto.teto = lim(g.teto, 10, 36); mexe(); }
    else if (o.t === 'alivia') { const corre = o.pergunta ? esc.corre ?? true : true; if (o.pergunta) r.perguntas.push({campo: 'corre', txt: 'Como ficam esses dias?', ops: [[true, 'Tudo leve'], [false, 'Sem corrida']], val: corre}); c.fora.push({de: o.de, ate: o.ate, motivo: 'pausa', ...(corre && {corre: true})}); mexe(); }
    else if (o.t === 'pausaNoMes') {
      const h = dt(hoje), y = h.getFullYear() + (o.mes < h.getMonth() ? 1 : 0), l = []; for (let s = segunda(iso(new Date(y, o.mes, 7, 12))); dt(s).getMonth() === o.mes; s = mais(s, 7)) if (s >= hoje) l.push(s);
      r.perguntas.push({campo: 'semana', txt: 'Qual semana?', ops: l.map(s => [s, `${dt(s).getDate()} a ${curto(mais(s, 6))}`]), val: esc.semana ?? null}); if (esc.semana) { c.fora.push({de: esc.semana, ate: mais(esc.semana, o.n - 1), motivo: 'pausa'}); mexe(); }
    } else if (o.t === 'data') { const p = c.provas.find(p => (o.km || o.cid) && ehAlvo(o, p)) || c.provas.find(p => p.id === alvo.id); if (c.provas.some(q => q !== p && q.data === o.d)) { r.falas.push('Já tem uma prova nesse dia.'); continue; } r.falas.push(`${p.nome} passa pra ${porExtenso(o.d)}.`); p.data = o.d; p.id = idNovo(o.d, p.km); mexe(); }
    else if (o.t === 'tira') {
      const bate = p => (!o.km || Math.abs(p.km - o.km) < .6) && (o.mes == null || dt(p.data).getMonth() === o.mes) && (!o.cid || PROVAS.some(q => q.data === p.data && (q.cidade === o.cid || q.nome === o.cid))) && (!o.l?.length || o.l.includes(p.data)), l = c.provas.filter(bate), p = l.find(x => !x.alvo) || l[0];
      if (!p) { r.falas.push('Não achei essa prova no seu caminho.'); continue; }
      if (c.provas.length === 1) { r.falas.push(`${p.nome} é a prova do plano. Qual entra no lugar?`); r.sugere.push(...PROVAS.filter(q => q.data > mais(hoje, 60) && q.data !== p.data && q.kms.some(k => k > 20)).slice(-4).map(q => `Quero a ${q.nome} no lugar`.replace('Quero a 21K', 'Quero a meia'))); continue; }
      c.provas = c.provas.filter(q => q.id !== p.id); if (p.alvo) c.provas.sort((a, b) => a.data < b.data ? -1 : 1)[c.provas.length - 1].alvo = true; mexe();
    } else if (o.t === 'autoDias') { if (c.auto && !c.nao.length) { r.falas.push('Já é o plano que escolhe.'); continue; } c.auto = true; c.nao = []; delete c.quer; r.falas.push('Deixa comigo. Se tiver dia que não dá, é só falar.'); mexe(); }
    /* com os dias por conta do plano, a pessoa só diz o que dá e o que não dá. ele refaz a semana em volta */
    else if (c.auto && (o.t === 'semDia' || o.t === 'folga' && o.dia != null && (esc.sempre ?? o.sempre) || o.t === 'dias' && o.pode && o.l.length > 2)) {
      if (o.t === 'folga') r.perguntas.push(soOuToda(o, true));
      const l = o.t === 'folga' ? [o.dia] : o.t === 'dias' ? SETE.filter(d => !o.l.includes(d)) : o.l, usa = [...pl.corre.dias, ...pl.corre.entra.flatMap(e => e.dias)]; let nao = [...new Set(o.t === 'dias' ? l : [...c.nao, ...l])].sort();
      if (nao.join() === c.nao.join()) { r.falas.push(o.t === 'dias' ? 'O plano já usa esses.' : 'Nesse dia já não tinha corrida.'); continue; }
      if (nao.length > 4) { const volta = nao.filter(d => !l.includes(d)), ops = volta.length ? volta : nao; if (esc.outro >= 0) nao = nao.filter(d => d !== esc.outro); r.perguntas.push({campo: 'outro', txt: 'Que outro dia dá?', ops: ops.map(x => [x, DIAS[x][0].toUpperCase() + DIAS[x].slice(1)]), val: esc.outro ?? null}); if (nao.length > 4) { r.falas.push('O plano precisa de pelo menos três dias por semana.'); continue; } }
      if (o.t !== 'dias' && !l.some(d => usa.includes(d))) r.falas.push('Nesse dia já não tinha corrida. Anotei pra nem entrar depois.');
      c.nao = nao; if (nao.includes(c.quer)) delete c.quer; mexe();
    } else if (c.auto && o.t === 'comDia' && (esc.sempre ?? o.sempre ?? true) && o.l.every(d => c.nao.includes(d))) { if (o.d) r.perguntas.push(soOuToda({dia: o.l[0], l: [o.d]}, true)); c.nao = c.nao.filter(d => !o.l.includes(d)); r.falas.push('Boa. O plano volta a contar com esse dia.'); mexe(); }
    else if (o.t === 'comDia' && !(esc.sempre ?? o.sempre ?? true)) { r.perguntas.push(soOuToda({dia: o.l[0], l: [o.d]}, false)); c.extra[o.d] = 5; mexe(); }
    else if (o.t === 'dias' || o.t === 'semDia' || o.t === 'comDia' || o.t === 'folga' && o.dia != null && (esc.sempre ?? o.sempre)) {
      if (o.t === 'folga') { r.perguntas.push(soOuToda(o, true)); o.t = 'semDia'; o.l = [o.dia]; }
      if (o.t === 'comDia' && o.d) r.perguntas.push(soOuToda({dia: o.l[0], l: [o.d]}, true));
      const l = o.t === 'dias' ? o.l : o.t === 'semDia' ? c.dias.filter(d => !o.l.includes(d)) : [...c.dias, ...o.l];
      if (o.t === 'semDia' && l.length === c.dias.length) { r.falas.push('Nesse dia já era folga.'); continue; }
      if (l.length < 3) { const livres = [0, 1, 2, 3, 4, 5, 6].filter(x => !l.includes(x) && !(o.t === 'semDia' && o.l.includes(x))); if (esc.outro >= 0) l.push(esc.outro); if (l.length < 3) { r.falas.push(`Com ${l.length === 1 ? 'um dia' : 'dois dias'} por semana o plano não se sustenta.`); r.perguntas = r.perguntas.filter(p => p.campo !== 'outro'); r.perguntas.push({campo: 'outro', txt: 'Que outro dia dá?', ops: livres.map(x => [x, DIAS[x][0].toUpperCase() + DIAS[x].slice(1)]), val: esc.outro ?? null}); continue; } r.perguntas.push({campo: 'outro', txt: 'Que outro dia dá?', ops: livres.map(x => [x, DIAS[x][0].toUpperCase() + DIAS[x].slice(1)]), val: esc.outro}); c.dias = l; acertaLongo(c); mexe(); continue; }
      if (l.length > 6) { r.falas.push('Um dia de folga por semana fica. É nele que o corpo melhora.'); continue; }
      c.dias = l;
      /* perdeu um dia: oferece outro no lugar */
      if (o.t === 'semDia' && l.length < 5) { const livres = [0, 1, 2, 3, 4, 5, 6].filter(x => !l.includes(x) && !o.l.includes(x)).sort((a, b) => Math.abs(a - o.l[0]) - Math.abs(b - o.l[0])).slice(0, 2).sort(); r.perguntas.push({campo: 'outro', txt: 'Outro dia no lugar?', ops: [[-1, `Não, fico com ${l.length}`], ...livres.map(x => [x, DIAS[x][0].toUpperCase() + DIAS[x].slice(1)])], val: esc.outro ?? -1}); if (esc.outro >= 0) c.dias.push(esc.outro); }
      acertaLongo(c); mexe();
    } else if (o.t === 'nDias') {
      if (o.pediu !== o.n) r.falas.push(o.pediu > 6 ? 'Um dia de folga por semana fica. Deixei seis.' : 'Com dois dias não dá pra preparar essa prova. Deixei três.');
      if (c.auto) { const g = diasPra(podeEm(c), c.quer); if (o.n > podeEm(c).length) { r.falas.push(`Você disse que não dá ${lista(c.nao.map(d => `${d > 4 ? 'no' : 'na'} ${DIAS[d]}`))}. Pra correr ${o.n} vezes, um deles tem que voltar.`); continue; } c.dias = [...g[Math.min(o.n, podeEm(c).length)]]; c.longo = g.longo; acertaLongo(c); mexe(); continue; }
      const d = (a, b) => { const x = Math.abs(a - b); return Math.min(x, 7 - x); };
      while (c.dias.length > o.n) { const l = c.dias.filter(x => x !== c.longo).sort((a, b) => d(a, c.longo) - d(b, c.longo) || b - a); c.dias = c.dias.filter(x => x !== l[0]); }
      while (c.dias.length < o.n) { const l = [0, 1, 2, 3, 4, 5, 6].filter(x => !c.dias.includes(x)).sort((a, b) => Math.min(...c.dias.map(x => d(b, x))) - Math.min(...c.dias.map(x => d(a, x))) || d(b, c.longo) - d(a, c.longo)); c.dias.push(l[0]); }
      acertaLongo(c); mexe();
    } else if (o.t === 'longo' && o.para && !(esc.sempre ?? o.sempre)) {
      if (o.sempre === undefined || esc.sempre != null) r.perguntas.push(soOuToda({dia: o.d, l: [o.para]}, false));
      const de = semDoLongo(pl, o.para)?.data; if (!de || de < hoje) { r.falas.push('Nessa semana não tem longão pra mudar.'); continue; } if (de === o.para) { r.falas.push('O longão já é nesse dia.'); continue; }
      if (pl.dias[o.para]?.tipo === 'prova') { r.falas.push('Prova não muda de dia.'); continue; } c.trocas.push([de, o.para]); mexe();
    } else if (o.t === 'longo') { if (o.para && (o.sempre === undefined || esc.sempre != null)) r.perguntas.push(soOuToda({dia: o.d, l: [o.para]}, true)); if (c.auto) { if (pl.corre.longo === o.d) { r.falas.push('O longão já é nesse dia.'); continue; } c.quer = o.d; c.nao = c.nao.filter(d => d !== o.d); mexe(); continue; } if (!c.dias.includes(o.d)) { c.dias = [...c.dias.filter(x => x !== c.longo || c.dias.length > 5), o.d]; if (c.dias.length < cfg.dias.length) c.dias.push([1, 3, 2, 4, 0].find(x => !c.dias.includes(x))); } c.longo = o.d; acertaLongo(c); mexe(); }
    else if (o.t === 'folga') {
      if (o.dia != null) r.perguntas.push(soOuToda(o, false));
      if (!o.l.some(d => pl.dias[d])) { r.falas.push(o.l.length > 1 ? 'Nesses dias já não tinha treino.' : o.l[0] === hoje ? 'Hoje já era folga.' : `${porExtenso(o.l[0])} já era folga.`); if (!r.perguntas.length) continue; }
      else for (const d of o.l) { if (d === hoje) { f[d] = {nao: true}; r.furo = [d]; } else { c.fora.push({de: d, ate: d, motivo: 'folga'}); delete c.extra[d]; c.trocas = c.trocas.filter(t => !t.includes(d)); } }
      mexe(o.l.length === 1 && o.l[0] === hoje);
    } else if (o.t === 'viagem') {
      const corre = o.corre ?? (o.viagem ? esc.corre : false) ?? false; if (o.corre === undefined && o.viagem) r.perguntas.push({campo: 'corre', txt: 'Dá pra correr lá?', ops: [[false, 'Não'], [true, 'Sim, leve']], val: corre});
      c.fora.push({de: o.de, ate: o.ate, motivo: o.viagem ? 'viagem' : 'pausa', ...(corre && {corre: true})}); if (corre && o.onde) { c.ajustes = {...c.ajustes}; for (let d = o.de; d <= o.ate; d = mais(d, 1)) if (pl.dias[d] && (c.auto || c.dias.includes(dsem(d)))) c.ajustes[d] = {...c.ajustes[d], onde: o.onde}; } mexe();
    } else if (o.t === 'voltei') { const y = mais(hoje, -1), antes = c.fora.length; c.fora = c.fora.filter(x => x.de < hoje).map(x => x.ate >= hoje ? {...x, ate: y} : x); const mudou = antes !== c.fora.length || cfg.fora?.some(x => x.de < hoje && x.ate >= hoje); r.falas.push(mudou ? 'Boa. O plano retoma daqui, por baixo.' : 'Boa. Não tinha pausa marcada, então segue igual.'); if (mudou) mexe(); }
    else if (o.t === 'mal') {
      if (o.q === 'dorzinha') { r.falas.push('Dor que não muda a passada dá pra levar: cinco dias só de leve. Se piorar correndo, para.'); c.fora.push({de: hoje, ate: mais(hoje, 4), motivo: 'pausa', corre: true}); mexe(); continue; }
      const n = esc.dias ?? (o.ate ? entre(hoje, o.ate) + 1 : PARA[o.q]);
      r.falas.push({dor: 'Dor que muda a sua passada é pra parar. Se não passar em uma semana, procura um ortopedista ou um fisioterapeuta.', febre: 'Com febre não se corre. Volta só depois de um dia inteiro sem sintoma.', exausto: 'Cansaço assim pede descanso. Um dia parado não tira nada do que você já fez.'}[o.q]);
      r.perguntas.push({campo: 'dias', txt: 'Quanto tempo parado?', ops: [[1, 'Só hoje'], [3, '3 dias'], [7, '1 semana'], [14, '2 semanas']], val: [1, 3, 7, 14].includes(n) ? n : null});
      if (n === 1) f[hoje] = {nao: true}; else c.fora.push({de: hoje, ate: mais(hoje, n - 1), motivo: o.q}); mexe();
    } else if (o.t === 'marca') { c.marca = {km: o.km, seg: o.seg, em: hoje}; mexe(); }
    else if (o.t === 'meta') {
      if (!c.marca) { r.falas.push(`Me diz um tempo recente de 5 ou 10 km, e eu te digo se ${relogioDe(o.seg)} cabe.`); continue; }
      const p = [...c.provas].find(x => Math.abs(x.km - o.km) < .6) || (Math.abs(alvo.km - o.km) < .6 ? alvo : {km: o.km, nome: nomeKm(o.km) === 'meia' ? 'uma meia' : `os ${nomeKm(o.km)}`, pl: nomeKm(o.km) !== 'meia'}), rt = ritmos(c, plano(c, f, hoje).pico), hj = p.km > 42 && p.km < 43 ? rt.t42 : tempoDe(rt.vd, p.km), k = o.seg / hj;
      r.falas.push(`Com o seu tempo de hoje, ${p.nome} ${p.pl ? 'sairiam' : 'sairia'} perto de ${relogioDe(r5(hj / 60) * 60)}. ${k >= 1 ? `${relogioDe(o.seg)} já cabe.` : k > .95 ? `${relogioDe(o.seg)} é uma boa meta: dá pra buscar com o plano.` : k > .9 ? `${relogioDe(o.seg)} é ambicioso. Pode acontecer, mas não conta com isso.` : `${relogioDe(o.seg)} está longe pra esta vez. Eu miraria em ${relogioDe(r5(hj * .95 / 60) * 60)}.`}`);
    } else if (o.t === 'ajuste') { const n = lim((c.ajuste || 0) + o.n, -2, 2); if (n === (c.ajuste || 0)) r.falas.push(o.n > 0 ? 'Já está no máximo que eu subiria.' : 'Já está no mínimo pra essa prova.'); else { c.ajuste = n; mexe(); r.falas.push(o.n > 0 ? 'Subi o volume uns 10%. O longão continua crescendo no passo seguro.' : 'Baixei o volume uns 10%.'); } }
    else if (o.t === 'vol') { if (entre(c.inicio, hoje) > 14) r.falas.push('Eu já uso o que você correu nas últimas semanas.'); else { c.vol = o.km; c.maior = Math.max(Math.min(c.maior || 0, o.km), Math.round(o.km * .35)); mexe(); } }
    else if (o.t === 'feito') {
      for (const d of o.l) { const km = Math.round((o.km || (pl.dias[d]?.km || 5) * (o.metade ? .5 : 1)) * 10) / 10; f[d] = {km, ...(o.seg && {seg: o.seg})}; (r.corridas ??= []).push(d); }
      /* veio melhor do que o ritmo de hoje: pode ser tempo de prova */
      if (o.seg && o.km >= 3 && (!c.marca || vdot(o.km, o.seg) > vdot(c.marca.km, c.marca.seg) + .4)) { const v = esc.vale ?? null; r.perguntas.push({campo: 'vale', txt: `Foi valendo? ${num(o.km)} km em ${relogioDe(o.seg)} ${c.marca ? 'é melhor do que os seus ritmos de hoje' : 'já dá pra tirar os seus ritmos'}.`, ops: [[true, 'Sim, usa esse tempo'], [false, 'Não, só anota']], val: v}); if (v) c.marca = {km: o.km, seg: o.seg, em: o.l[0]}; if (v == null) { mexe(); continue; } }
      mexe(true);
    }
    else if (o.t === 'desmarca') { for (const d of o.l) delete f[d]; r.falas.push('Apaguei esse registro.'); mexe(true); }
    else if (o.t === 'alvo') { const q = c.provas.find(x => x.data === o.d); if (!q) { r.falas.push('Não achei essa prova no seu caminho.'); continue; } c.alvos = {...c.alvos, [idNovo(q.data, q.km)]: o.seg}; r.falas.push(`Alvo de ${relogioDe(o.seg)} em ${q.nome}. As passagens por km estão na página da prova, em Plano.`); mexe(); }
    else if (o.t === 'furo') { const l = o.l.filter(d => pl.dias[d] && !f[d]); if (!l.length) { r.falas.push(o.l[0] === hoje ? 'Hoje não tinha treino.' : 'Nesse dia não tinha treino.'); continue; } for (const d of l) f[d] = {nao: true}; r.furo = l; mexe(true); }
    else if (o.t === 'move') {
      const de = o.de;
      if (!pl.dias[de]) { r.falas.push(de === hoje ? 'Hoje não tem treino pra mudar.' : `Em ${porExtenso(de)} não tem treino pra mudar.`); continue; }
      if (pl.dias[de].tipo === 'prova' || pl.dias[o.para]?.tipo === 'prova') { r.falas.push('Prova não muda de dia.'); continue; }
      c.trocas.push([de, o.para]);
      /* pra um dia livre desta semana, vale na hora. se o outro dia também tem treino, os dois trocam, e isso aparece antes */
      const livre = !pl.dias[o.para] && entre(hoje, o.para) < 8; if (livre) r.passou = [de, o.para]; mexe(livre);
    } else if (o.t === 'extra') { const x = pl.dias[o.d]; if (x) r.falas.push(`${o.d === hoje ? 'Hoje' : porExtenso(o.d)} já tem treino: ${x.nome.toLowerCase()}, ${num(x.km)} km.`); else { c.extra[o.d] = lim(o.km || (o.min ? Math.round(o.min * 60 / paceZ('leve', pl.r)) : 5), 2, 15); r.dia = o.d; mexe(true); } }
  }
  /* mais de uma coisa ao mesmo tempo: mostra antes */
  if (r.perguntas.length || r.opcoes) r.ja = false;
  return r;
}
if (typeof module !== 'undefined') module.exports = {aplica, opcoesDaProva, melhorProva, notaDaProva, copia, acertaLongo, nomeSolto, idNovo};
