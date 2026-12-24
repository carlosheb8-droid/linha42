/* fatos.js: as contas sobre o que a pessoa já correu e o que vem. A IA comenta em cima disto, nunca calcula */
const DS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
const dm = d => `${dt(d).getDate()}/${dt(d).getMonth() + 1}`, diaF = d => `${d === hoje ? 'hoje' : d === mais(hoje, 1) ? 'amanhã' : d === mais(hoje, -1) ? 'ontem' : DS[dsem(d)]} ${dm(d)}`;
const treinoEm = d => { const x = pl.dias[d]; return x && !x.foi && !x.perdeu ? x : null; };
const corridasDe = (de = '', ate = hoje) => Object.keys(E.feitos).filter(d => E.feitos[d].km && d >= de && d <= ate).sort(), somaKmF = l => l.reduce((a, d) => a + E.feitos[d].km, 0);
const vezes = n => n === 1 ? '1 vez' : `${n} vezes`, soLeve = x => !x || /^(leve|longo|anda)$/.test(x.tipo) && !x.passos.some(p => p.x && p.de.some(q => q.nome !== 'Reta' && q.z && !/^(leve|solto)$/.test(q.z)));
/* o ritmo que saiu, contra a faixa. treino com parte forte não se julga pela média */
function ritmoF(d) {
  const f = E.feitos[d], r = pl.r; if (!f?.seg) return ''; const m = f.seg / f.km, p = `${pace(m)} por km`; if (!r) return p;
  if (!soLeve(pl.dias[d])) return `${p} na média, contando aquecimento e descanso`;
  return `${p}, ${m < r.leve[0] - 3 ? 'MAIS RÁPIDO que a faixa leve' : m > r.leve[1] + 5 ? 'mais lento que a faixa leve, o que não é problema' : 'dentro da faixa leve'}`;
}
const corridaF = d => { const f = E.feitos[d], r = ritmoF(d); return `${num(f.km)} km${f.seg ? ` em ${relogioDe(f.seg)}` : ''}${r ? `, ${r}` : ''}${f.sente ? `, achou ${{facil: 'fácil', medida: 'na medida', sofrido: 'sofrido'}[f.sente]}` : ''}${f.nota ? `, anotou "${f.nota}"` : ''}`; };
const treinoF = x => `${titulo(x)}${x.tipo === 'leve' || x.tipo === 'longo' ? '' : ` (${num(x.km)} km ao todo)`}`;
const maiorF = (ate = hoje) => { const l = corridasDe('', ate); return l.length ? l.reduce((a, d) => E.feitos[d].km > E.feitos[a].km ? d : a) : null; };
/* quantos treinos do plano ele fez de um dia até outro */
const placar = (de, ate) => { const l = []; for (let d = de < E.cfg.inicio ? E.cfg.inicio : de; d <= ate; d = mais(d, 1)) if (treinoEm(d) && (d < hoje || E.feitos[d])) l.push(d); return {tinha: l.length, fez: l.filter(d => E.feitos[d]?.km).length, faltou: l.filter(d => !E.feitos[d]?.km), kmPlano: l.reduce((a, d) => a + treinoEm(d).km, 0)}; };
const kmDaSemana = w => Math.round(w.ses.reduce((a, x) => a + (x.foi || x.perdeu ? 0 : x.km), 0));
function semanaF(i) {
  const w = pl.semanas[i]; if (!w) return ''; const esta = hoje >= w.seg && hoje <= w.dom, fez = corridasDe(w.seg, w.dom), p = placar(w.seg, esta ? mais(hoje, -1) : w.dom), vem = esta ? Array.from({length: 7}, (_, k) => mais(w.seg, k)).filter(d => d >= hoje && treinoEm(d) && !E.feitos[d]) : [];
  const lg = fez.find(d => pl.dias[d]?.tipo === 'longo'), nome = w.fase === 'alivio' ? ', que era leve' : '';
  return `${esta ? 'ESTA SEMANA, até agora' : 'SEMANA PASSADA'} (${dm(w.seg)} a ${dm(w.dom)}${nome}): ${fez.length ? `correu ${vezes(fez.length)}, ${num(somaKmF(fez))} km` : 'nenhuma corrida marcada'}${esta ? `; a semana inteira tem ${kmDaSemana(w)} km no plano` : `, e o plano pedia ${kmDaSemana(w)} km em ${p.tinha} treinos`}.${lg ? ` Longão: ${corridaF(lg)}.` : ''}${p.faltou.length ? ` Não marcou: ${p.faltou.map(diaF).join(', ')}.` : ''}${vem.length ? ` Ainda vêm: ${vem.map(d => `${diaF(d)}, ${treinoF(treinoEm(d))}`).join('; ')}.` : ''}`;
}
const semanaDeHoje = () => Math.max(0, dentro(hoje));
/* o caminho até a prova: onde o longão está, os próximos recordes e o maior */
function caminhoF() {
  const m = maiorF(), topo = Math.max(m ? E.feitos[m].km : 0, E.cfg.maior || 0), l = Object.values(pl.dias).filter(x => x.tipo === 'longo' && !x.foi && !x.perdeu && x.data >= hoje && !E.feitos[x.data]).sort((a, b) => a.data < b.data ? -1 : 1), rec = []; let t = topo;
  for (const x of l) if (x.km > t + .2) { t = x.km; rec.push(x); }
  const passa = [21, 30].map(k => rec.find(x => x.km >= k)).filter(Boolean), maior = rec[rec.length - 1], prox = rec.slice(0, 2), l2 = [...new Set([...prox, ...passa, maior].filter(Boolean))];
  return `${topo ? `Maior corrida até aqui: ${num(topo)} km${m && E.feitos[m].km >= topo ? ` (${diaF(m)})` : ', de antes do plano'}. ` : ''}${l2.length ? `Próximos recordes no plano: ${l2.map(x => `${num(x.km)} km em ${porExtenso(x.data)}`).join(', ')}${maior ? ', que é o maior' : ''}. ` : ''}Faltam ${entre(hoje, pl.alvo.data)} dias, ${Math.max(1, pl.N - semanaDeHoje())} semanas, pra ${pl.alvo.nome}.`;
}
function mesF() {
  const de = mais(hoje, -28), p = placar(de, hoje), fez = corridasDe(de), lv = fez.filter(d => E.feitos[d].seg && soLeve(pl.dias[d])), r = pl.r; if (!fez.length) return '';
  let t = `ÚLTIMAS 4 SEMANAS: fez ${p.fez} de ${p.tinha} treinos do plano, ${num(somaKmF(fez))} km corridos.`;
  if (lv.length > 1 && r) { const m = lv.reduce((a, d) => a + E.feitos[d].seg, 0) / somaKmF(lv); t += ` Média dos leves e longões: ${pace(m)} por km, ${m < r.leve[0] - 3 ? 'MAIS RÁPIDO que a faixa leve: está forçando no dia fácil' : m > r.leve[1] + 5 ? 'mais lento que a faixa leve, o que não é problema' : 'dentro da faixa leve'}.`; }
  return t;
}
const totalF = () => { const t = corridasDe(), m = corridasDe(hoje.slice(0, 8) + '01'); return t.length ? `EM ${MES[dt(hoje).getMonth()].toUpperCase()}: ${m.length ? `correu ${vezes(m.length)}, ${num(somaKmF(m))} km` : 'ainda não correu'}. DESDE O COMEÇO DO PLANO: ${vezes(t.length)}, ${num(somaKmF(t))} km.` : ''; };
/* tudo junto, pra conversa */
function fatosIA() {
  const c = E.cfg, i = semanaDeHoje(), novo = !corridasDe().length;
  return [novo ? `Ainda não marcou nenhuma corrida no app. No começo contou que ${c.vol ? `corria uns ${num(c.vol)} km por semana` : 'não corria'}${c.maior ? ` e que a maior corrida recente tinha ${num(c.maior)} km` : ''}.` : '', i > 0 ? semanaF(i - 1) : '', semanaF(i), i > 1 ? mesF() : '', totalF(), `CAMINHO: ${caminhoF()}`].filter(Boolean).join('\n');
}
/* a conta que responde à pergunta, quando o app sabe fazer */
function contaDe(txt, ordens) {
  const t = semAc(txt); let l = [];
  if (/\bsemana\b/.test(t) && /\b(como (?:foi|ta|esta|vai|anda)|resum\w*|balanco|foi boa|fui bem)\b/.test(t)) { const i = semanaDeHoje(); l = [i > 0 ? semanaF(i - 1) : '', semanaF(i), i > 0 ? 'Comece pela semana passada, que está completa, e feche com o que falta nesta.' : '']; }
  else if (/\b(no caminho|to pront\w|dou conta|dar conta|da conta|medo|loucura|consigo (?:fazer|terminar|completar|chegar)|vou conseguir|da tempo|to atrasad\w|to bem)\b/.test(t)) l = [prazo(pl), caminhoF(), mesF()];
  else if (/\b(esteira|velocidade|km ?\/? ?h)\b/.test(t) && pl.r) { const r = pl.r; l = [`Na esteira, em km/h: leve ${kmh(r.leve[1])} a ${kmh(r.leve[0])}, maratona ${kmh(r.p42)}, firme ${kmh(r.limiar)}, tiro ${kmh(r.tiro)}.`]; }
  if (!l.length) try { const o = ordens.filter(o => o.t === 'meta' || o.t === 'perg' && /^(dia|ritmo|falta|proxLongo|prazo|ou)$/.test(o.q)); if (o.length && o.length === ordens.length) { const q = aplica(copia(o), {hoje, cfg: E.cfg, feitos: E.feitos, pl}, {}); l = [...q.falas, ...q.pergs.map(x => responde(x, q))]; } } catch {}
  return l.filter(Boolean).join(' ');
}
/* o que é de saúde vai escrito pelas regras, e a IA tem que repassar */
function cuidadoDe(ordens) {
  try { const o = ordens.filter(o => o.t === 'mal' || o.t === 'fala' && /médico|gravidez/.test(o.txt || '')); return o.length ? aplica(copia(o), {hoje, cfg: E.cfg, feitos: E.feitos, pl}, {}).falas.join(' ') : ''; } catch { return ''; }
}
/* a matéria do recado de hoje: o treino, o que veio antes, o que vem depois */
function materiaHoje() {
  const x = treinoEm(hoje), f = E.feitos[hoje], ult = corridasDe('', mais(hoje, -1)).pop(), prox = []; for (let d = mais(hoje, 1); prox.length < 2 && d <= pl.alvo.data; d = mais(d, 1)) if (treinoEm(d)) prox.push(d);
  const lg = Object.values(pl.dias).filter(y => y.tipo === 'longo' && !y.foi && !y.perdeu && y.data > hoje).sort((a, b) => a.data < b.data ? -1 : 1)[0], m = maiorF(), topo = Math.max(m ? E.feitos[m].km : 0, E.cfg.maior || 0), i = semanaDeHoje(), p = placar(pl.semanas[i].seg, mais(hoje, -1));
  return [`HOJE É ${DIAS[dsem(hoje)]}. ${x && !f ? `Treino de hoje: ${treinoF(x)}. Pra que serve: ${x.porque}` : f?.nao ? 'Ele marcou que hoje não dá pra correr.' : 'Hoje é folga.'}`,
    ult && entre(ult, hoje) < 9 ? `Última corrida, ${diaF(ult)}: ${corridaF(ult)}.` : corridasDe().length ? `Não marca corrida há ${entre(ult, hoje)} dias.` : `${entre(E.cfg.inicio, hoje) < 1 ? 'É o primeiro dia do plano.' : 'Ainda não marcou nenhuma corrida.'}`,
    p.faltou.length ? `Nesta semana não marcou: ${p.faltou.map(diaF).join(', ')}.` : '', prox.length ? `Depois vem: ${prox.map(d => `${diaF(d)}, ${treinoF(treinoEm(d))}`).join('; ')}.` : '',
    lg && entre(hoje, lg.data) < 8 ? `O próximo longão, ${diaF(lg.data)}, tem ${num(lg.km)} km${topo && lg.km > topo + .2 ? ' e é o maior até aqui' : ''}.` : '', entre(hoje, pl.alvo.data) < 30 ? `Faltam ${entre(hoje, pl.alvo.data)} dias pra ${pl.alvo.nome}.` : `Fase do plano: ${FASE_TXT[pl.semanas[i].fase] || 'Base'}.`,
    (n => n.length ? `Ele já contou: ${n.map(x => x.t).join('; ')}.` : '')((E.notas || []).filter(n => /dor|les[aã]o|joelho|canel|panturrilha|tend|fasci|quadril|lombar|tornozelo/i.test(n.t)))].filter(Boolean).join('\n');
}
/* a matéria do comentário da corrida: o que o plano pedia, o que saiu, as parecidas e o que vem */
function materiaCorrida(d) {
  const f = E.feitos[d], x = pl.dias[d], dif = x ? f.km - x.km : 0, iguais = corridasDe('', mais(d, -1)).filter(y => E.feitos[y].seg && soLeve(pl.dias[y]) === soLeve(x)).slice(-3), m = maiorF(d), prox = []; for (let y = mais(d, 1); prox.length < 2 && y <= pl.alvo.data; y = mais(y, 1)) if (treinoEm(y) && !E.feitos[y]) prox.push(y);
  const i = pl.semanas.findIndex(w => d >= w.seg && d <= w.dom), fezS = i >= 0 ? corridasDe(pl.semanas[i].seg, d) : [];
  return [x ? `O plano pedia, ${diaF(d)}: ${treinoF(x)}. Pra que serve: ${x.porque}` : `${maiuscula(diaF(d))} era folga no plano.`, `Ele correu: ${corridaF(d)}.${x && Math.abs(dif) >= .5 ? ` Foram ${num(Math.abs(dif))} km a ${dif > 0 ? 'mais' : 'menos'} do que o plano pedia.` : x ? ' A distância é a do plano.' : ''}${m === d && corridasDe('', d).length > 1 && f.km > (E.cfg.maior || 0) ? ' É a maior corrida até aqui.' : ''}`,
    iguais.length ? `As parecidas de antes: ${iguais.map(y => `${dm(y)}, ${num(E.feitos[y].km)} km a ${pace(E.feitos[y].seg / E.feitos[y].km)}`).join('; ')}.` : 'É uma das primeiras corridas no app.', fezS.length > 1 ? `Na semana já são ${num(somaKmF(fezS))} km.` : '', prox.length ? `Depois vem: ${prox.map(y => `${diaF(y)}, ${treinoF(treinoEm(y))}`).join('; ')}.` : ''].filter(Boolean).join('\n');
}
