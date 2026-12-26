/* telas.js: o que aparece. Cada função devolve a tela inteira */
const comecaEm = () => new Date().getHours() < 17 ? hoje : mais(hoje, 1);
const semanaDe = d => segunda(d), dentro = d => pl.semanas.findIndex(w => d >= w.seg && d <= w.dom), ultimaProva = () => pl.provas[pl.provas.length - 1];
const faz = d => E.feitos[d] && !E.feitos[d].nao, furou = d => !!E.feitos[d]?.nao;
/* "até Buenos Aires", "até o Rio", "até 14 de março", "até a Corrida do Bairro" */
const ate = p => { const q = naLista(p); return q ? q.cidade === 'Rio de Janeiro' ? 'o Rio' : CIDADE_C[q.cidade] || q.cidade : semNome(p.nome) ? porExtenso(p.data) : `${/^\d/.test(p.nome) ? 'os' : 'a'} ${p.nome}`; };
const quando = d => d === hoje ? 'hoje' : d === mais(hoje, 1) ? 'amanhã' : d === mais(hoje, -1) ? 'ontem' : DIAS[dsem(d)];
const maiuscula = t => t ? t[0].toUpperCase() + t.slice(1) : '';
const ENGR = '<button class="engr" data-a="config" aria-label="Configurações"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.2 4.9L10.3 2.2L13.7 2.2L13.8 4.9L15.7 5.7L17.7 3.9L20.1 6.3L18.3 8.3L19.1 10.2L21.8 10.3L21.8 13.7L19.1 13.8L18.3 15.7L20.1 17.7L17.7 20.1L15.7 18.3L13.8 19.1L13.7 21.8L10.3 21.8L10.2 19.1L8.3 18.3L6.3 20.1L3.9 17.7L5.7 15.7L4.9 13.8L2.2 13.7L2.2 10.3L4.9 10.2L5.7 8.3L3.9 6.3L6.3 3.9L8.3 5.7Z"/><circle cx="12" cy="12" r="2.9"/></svg></button>';

/* ---------- abertura ---------- */
const GLIFO = '<svg viewBox="0 0 46 20" aria-hidden="true"><path d="M0 10H36" stroke="#000" stroke-width="7"/><circle cx="35" cy="10" r="7.5" fill="#f6b40e" stroke="#000" stroke-width="4.5"/></svg>';
function vAbre() {
  return `<section class="campo abre"><p class="marca">${GLIFO}Linha 42</p><h1>Do primeiro km até Buenos&nbsp;Aires</h1><p class="lead">Um plano de corrida que se refaz quando a sua semana muda, com um treinador de IA pra conversar.</p>
  <div class="demo"><p class="diz" id="diz"></p><div class="trilho" id="demo"></div></div><button class="cheio largo" data-v="quiz">Montar meu plano</button><p class="rodape">Duas perguntas. Sem cadastro e sem pagar nada.</p></section>`;
}
function vDono() {
  const a = pl.alvo, n = Math.ceil(entre(hoje, a.data) / 7);
  return `<section class="campo abre"><p class="marca">${GLIFO}Linha 42</p><h1>Este link já traz um plano</h1><p class="lead">${n > 0 ? `${n} semanas até ${esc(ate(a))}` : esc(a.nome)}, ${pl.corre.dias.length} dias por semana. É o seu?</p><div style="margin-top:auto"><button class="cheio largo" data-a="meu">É o meu, continuar</button><button class="texto meio" data-v="abre">Não, quero montar o meu</button></div></section>`;
}
/* a demonstração usa o motor de verdade, com um corredor de exemplo */
async function demo() {
  const el = $('#demo'), diz = $('#diz'), BA = PROVAS.filter(p => p.data > mais(hoje, 120)).pop();
  if (!BA) { $('.demo').hidden = true; return; }
  const h = comecaEm(), c0 = {inicio: h, dias: [1, 3, 6], longo: 6, auto: true, nao: [], vol: 20, maior: 8, marca: null, provas: [{id: 'alvo', nome: BA.nome, data: BA.data, km: BA.kms[0], alvo: true}], fora: [], trocas: [], extra: {}}, etapas = [{txt: 'Corro 20 km por semana', cfg: c0, p: agora(c0, {}, h)}];
  for (const f of exemplos(c0, etapas[0].p).slice(0, 3)) { const a = etapas[etapas.length - 1], r = aplica(leFrase(f, {hoje: h, cfg: a.cfg}), {hoje: h, cfg: a.cfg, feitos: {}, pl: a.p}); if (r.mexeu) etapas.push({txt: f, cfg: r.cfg, p: agora(r.cfg, {}, h)}); }
  for (const e of etapas) e.t = trilhoDe(e.p);
  const alt = lim(innerHeight * .125, 70, 128) | 0, dorme = ms => new Promise(ok => setTimeout(ok, ms));
  /* reserva a altura do desenho mais alto, pra tela não pular */
  let alta = 0; for (const e of etapas) { rotulos(el, e.t, {alt}); alta = Math.max(alta, el.offsetHeight); } el.style.minHeight = alta + 'px';
  diz.textContent = etapas[0].txt;
  await anima(el, vazio(etapas[0].t), etapas[0].t, {alt}, 1100);
  if (parado) return;
  for (let i = 0, volta = 0; el.isConnected && volta < 40; i = (i + 1) % etapas.length, volta++) {
    await dorme(i ? 3000 : 1900);
    if (!el.isConnected || document.hidden) continue;
    const a = etapas[i], b = etapas[(i + 1) % etapas.length];
    diz.textContent = b.txt;
    await dorme(450);
    await anima(el, a.t, b.t, {alt}, 900);
  }
}
/* frases de exemplo que fazem sentido pra este plano, nesta época */
function exemplos(cfg, p) {
  const alvo = p.alvo, l = [], m = dt(hoje).getMonth(), meio = PROVAS.filter(q => q.kms.includes(21.0975) && q.data > mais(hoje, 55) && entre(q.data, alvo.data) > 35 && !cfg.provas.some(x => x.data === q.data)).sort((a, b) => Math.abs(entre(a.data, alvo.data) - 56) - Math.abs(entre(b.data, alvo.data) - 56))[0];
  if (alvo.km > 22 && meio && cfg.provas.length < 2) l.push(`Quero uma meia em ${MES[dt(meio.data).getMonth()]}`);
  l.push(`Viajo de 10 a 20 de ${MES[(m + 2) % 12]}`);
  const d = p.corre.dias.filter(x => x !== p.corre.longo && x < 5); if (d.length && (cfg.auto || cfg.dias.length > 3)) l.push(`Não consigo mais correr na ${DIAS[d[d.length - 1]]}`);
  if (!cfg.marca) l.push('Fiz 10 km em 52 min');
  if (p.corre.longo === 6) l.push('Longão sempre no sábado');
  l.push('Tô com dor no joelho', 'Tá muito puxado');
  return l;
}

/* ---------- hoje ---------- */
function faixaSemana(seg) {
  return `<div class="semana" role="group" aria-label="Semana de ${porExtenso(seg)}">${DIAC.map((n, i) => { const d = mais(seg, i), x = pl.dias[d], corre = x && !x.foi && !x.perdeu, c = [furou(d) && x ? 'nao' : corre || faz(d) ? '' : 'folga', x?.tipo === 'prova' && 'prova', faz(d) && 'fez'].filter(Boolean).join(' '), km = faz(d) ? num(E.feitos[d].km) : furou(d) ? '' : corre ? (x.min ? num(x.min) + '′' : num(x.km)) : ''; return `<button class="${c}" data-dia="${d}" ${d === dia ? 'aria-current="date"' : ''} aria-label="${DIAS[i]}, ${porExtenso(d)}: ${faz(d) ? 'feito' : furou(d) ? 'não deu' : corre ? esc(titulo(x)) : 'folga'}"><b>${d === hoje ? 'hoje' : n}</b><i>${faz(d) ? OK : ''}</i><span>${km}</span></button>`; }).join('')}</div>`;
}
/* o último treino que ficou sem resposta: cada um deles anda na linha */
function semResposta() { for (let i = 1; i <= 3; i++) { const d = mais(hoje, -i), x = pl.dias[d]; if (d < E.cfg.inicio) return null; if (x && !x.foi && !x.perdeu && !E.feitos[d]) return x; } return null; }
/* o relógio não mostrou corrida num dia que tinha treino: o plano já se ajustou, e a pessoa pode dizer que correu */
function sumiu() { for (let i = 1; i <= 3; i++) { const d = mais(hoje, -i), f = E.feitos[d]; if (f?.nao && f.rel && !f.visto && pl.dias[d]) return pl.dias[d]; } return null; }
const pedeTempo = x => (x.tipo === 'teste' || x.tipo === 'prova' && x.km >= 4.5) && faz(x.data) && E.cfg.marca?.em !== x.data && !E.feitos[x.data].sem;
const caixaTempo = x => `<div class="pergunta"><p>${x.tipo === 'teste' ? 'Quanto deu nos 5 km?' : 'Em quanto tempo?'}</p><div class="tempoque">${x.km > 15 ? cx('t-h', '', 'horas') + '<span>h</span>' : ''}${cx('t-m', '', 'minutos')}<span>min</span>${cx('t-s', '', 'segundos')}<span>s</span><button class="cheio" data-a="tempo" data-d="${x.data}">Salvar</button></div><button class="texto" data-a="semtempo" data-d="${x.data}">Não marquei</button></div>`;
function vHoje() {
  if (hoje > ultimaProva().data && dia > ultimaProva().data) return vChegou();
  const x = pl.dias[dia], f = E.feitos[dia], w = pl.semanas[dentro(dia)], fora = (E.cfg.fora || []).find(q => dia >= q.de && dia <= q.ate && !q.corre), q = dia === hoje ? semResposta() : null;
  const data = maiuscula(`${DIAS[dsem(dia)]}, ${dia === hoje ? porExtenso(dia) : curto(dia)}`), prox = Object.keys(pl.dias).filter(d => d > dia).sort()[0], topo = `<header class="campo hoje">${faixaSemana(semanaDe(dia))}<p class="quando"><span>${data}</span>${dia !== hoje ? '<button class="texto" data-a="agora">Voltar pra hoje</button>' : ''}${ENGR}</p>`;
  let cima, baixo = '';
  if (x && !x.foi && !x.perdeu && !furou(dia)) {
    const r = comAlvo(x, resumo(x)), passos = passosDe(x);
    cima = `<h1>${esc(titulo(x))}</h1><p class="sub">${esc(maiuscula(r.sub))}</p>${r.t ? `<p class="tempo">${esc(maiuscula(r.t))}</p>` : ''}`;
    if (passos.length > 1) baixo += `${perfil(x)}<ol class="passos">${passos.map(([a, b, c]) => `<li class="${c ? 'f' : ''}"><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}</li>`).join('')}</ol>`;
    baixo += `<p>${esc(x.porque !== PORQUE.prova ? x.porque : dia !== hoje ? 'Tudo que vem antes é pra chegar aqui inteiro.' : faz(dia) ? 'Você fez.' : 'É hoje. Sai mais devagar do que dá vontade: o começo tem que parecer fácil demais.')}</p>`;
    if (x.onde === 'esteira' && x.tipo !== 'subida') baixo += '<p>Deixa a esteira com 1% de inclinação.</p>';
    if (x.veio) baixo += `<p class="mudo">Veio de ${DIAS[dsem(x.veio)]}.</p>`;
    const av = !f && avisoDoAjuste(x, pl); if (av) baixo = `<p class="ruim">${esc(av)}</p>` + baixo;
    if (x.orig && !f && dia >= hoje) baixo += `<p class="mudo">No plano era ${esc(titulo(x.orig).replace(/^L/, 'l'))}. <button class="link" data-a="original">Voltar ao original</button></p>`;
  } else {
    const h = dia < E.cfg.inicio ? 'Começa ' + quando(E.cfg.inicio) : x && furou(dia) ? 'Não deu' : fora && fora.motivo === 'viagem' ? 'Viagem' : f && faz(dia) ? 'Corrida extra' : 'Folga', px = prox && pl.dias[prox];
    cima = `<h1>${h}</h1><p class="sub">${fora && fora.ate > dia ? `Sem corrida até ${porExtenso(fora.ate)}.` : px ? `${maiuscula(prox === mais(dia, 1) ? (dia === hoje ? 'amanhã' : 'no dia seguinte') : DIAS[dsem(prox)])}: ${esc(titulo(px).replace(/^L/, 'l'))}` : ''}</p>`;
    const pediu = !x && dia >= hoje && folgaDe(dia), nunca = E.cfg.auto && dia >= hoje && (pediu || x && furou(dia)) && !E.cfg.nao.includes(dsem(dia)) && E.cfg.nao.length < 4 ? ` <button class="link" data-a="nunca">${maiuscula(oDia(dsem(dia)))} nunca dá</button>` : '';
    if (pediu) baixo += `<p>Você avisou que não dá, e a semana se ajeitou.</p><p><button class="link" data-a="voltadia">Agora dá</button>${nunca && ` &nbsp; ${nunca}`}</p>`;
    else if (x?.foi) baixo += `<p>${esc(titulo(x))} passou pra ${DIAS[dsem(x.foi)]}, ${porExtenso(x.foi)}.</p>`;
    else if (x?.perdeu) baixo += `<p>${esc(titulo(x))} não cabe mais nesta semana. Melhor deixar passar.</p>`;
    else if (x && furou(dia)) baixo += '<p>Corrida leve que fura não volta. O plano segue.</p>';
    else if (!fora) baixo += '<p>É na folga que o corpo melhora. Caminhar pode.</p>';
    if (!pediu && nunca) baixo += `<p>${nunca}</p>`;
  }
  /* o que dá pra fazer com este dia */
  let faz1 = '';
  if (dia <= hoje && dia >= E.cfg.inicio && (x || f)) {
    if (faz(dia)) faz1 = `<div><div class="feito"><strong>Feito</strong><button class="mm" data-a="km" data-n="-.5" aria-label="Menos meio km">−</button><output>${num(f.km)} km</output><button class="mm" data-a="km" data-n=".5" aria-label="Mais meio km">+</button></div>${f.rel ? `<p class="mudo">${esc(R.disp || 'Lido do relógio')}${f.seg ? `, ${relogioDe(f.seg)}` : ''}</p>` : '<button class="texto" data-a="limpa">Desmarcar</button>'}</div>`;
    else if (furou(dia)) faz1 = `<button class="texto" data-a="limpa">Desmarcar</button>`;
    else if (x) faz1 = dia === hoje && x.tipo !== 'prova' ? '<div class="tres"><button class="cheio" data-a="corri">Corri</button><button class="vazio" data-a="ajustar">Ajustar</button><button class="vazio" data-a="nao">Não deu</button></div>' : `<div class="dupla"><button class="cheio" data-a="corri">Corri</button><button class="vazio" data-a="nao">Não deu</button></div>`;
  } else if (dia > hoje && x && !x.foi && !x.perdeu && x.tipo !== 'prova') faz1 = '<div class="dupla igual"><button class="vazio" data-a="ajustar">Ajustar</button><button class="vazio" data-a="nao">Não vai dar</button></div>';
  const relog = dia === hoje ? (ligado() ? '' : `<li><button data-v="relogio"><span><b>Mandar os treinos pro relógio</b><small>Passo a passo, uma vez só</small></span>${SETA}</button></li>`) : '', casa = dia === hoje && podeInstalar() ? `<li><button data-a="instala"><span><b>Pôr na tela de início</b><small>${ios ? 'Abre como app, e o plano não se perde' : 'Abre como app, até sem internet'}</small></span>${SETA}</button></li>` : '';
  /* nada fica sem volta: a pausa que pega hoje e a última mudança do dia têm saída aqui mesmo */
  const parou = dia === hoje && dia >= E.cfg.inicio && (E.cfg.fora || []).find(q => hoje >= q.de && hoje <= q.ate), u = dia === hoje && E.ultima?.em === hoje && E.ultima.txt, corta = t => t.length > 60 ? t.slice(0, 58).trim() + '…' : t;
  if (parou) baixo = `<p class="volta-p">${parou.corre && parou.ate > hoje ? `<span>Só leve até ${porExtenso(parou.ate)}.</span> ` : ''}<button class="vazio${parou.corre ? '' : ' largo'}" data-a="voltei">${parou.corre ? 'Já passou' : 'Já posso correr'}</button></p>` + baixo;
  if (u) baixo += `<p class="mudo">Você mudou hoje: ${esc(E.ultima.fala ? `“${corta(u)}”` : u)}. <button class="link" data-a="desfaz">Desfazer</button></p>`;
  const s = dia === hoje && sumiu();
  const perg = x && pedeTempo(x) ? caixaTempo(x) : s ? `<div class="pergunta"><p>${maiuscula(quando(s.data))} não apareceu corrida no relógio.${s.foi ? ` ${esc(titulo(s))} passou pra ${quando(s.foi)}.` : ' O plano segue.'}</p><div class="dupla"><button class="cheio" data-a="visto" data-d="${s.data}">Certo</button><button class="vazio" data-a="corri" data-d="${s.data}">Eu corri</button></div></div>` : q ? `<div class="pergunta"><p>${maiuscula(quando(q.data))} tinha ${esc(titulo(q).replace(/^L/, 'l'))}. Você correu?</p><div class="dupla" style="grid-template-columns:1fr 1fr"><button class="cheio" data-a="corri" data-d="${q.data}">Sim</button><button class="vazio" data-a="nao" data-d="${q.data}">Não</button></div></div>` : '';
  const mais1 = linhasHoje();
  return topo + cima + cena() + `</header><section class="papel">${perg}${faz1}${comoFoi(dia)}${dia === hoje ? recadoH() : ''}${baixo}${jeitoHoje()}${mais1 || relog || casa ? `<ul class="linhas">${mais1}${casa}${relog}</ul>` : ''}</section>`;
}
/* a folga de um dia só, que a pessoa pediu */
const folgaDe = d => (E.cfg.fora || []).find(f => f.de === d && f.ate === d && !f.corre), oDia = i => `${i > 4 ? 'o' : 'a'} ${DIAS[i]}`;
function vChegou() {
  const p = pl.alvo, km = Object.values(E.feitos).reduce((a, f) => a + (f.km || 0), 0);
  return `<section class="campo abre"><p class="marca">${GLIFO}Linha 42</p><h1>${faz(p.data) ? 'Você chegou' : 'Fim da linha'}</h1><p class="lead">${esc(p.nome)}, ${porExtenso(p.data)}.${km ? ` Foram ${Math.round(km)} km anotados até aqui.` : ''} Descansa umas duas semanas antes de pensar na próxima.</p>${linhasDoFim(p)}<button class="cheio largo" style="margin-top:auto" data-v="quiz">Escolher a próxima prova</button></section>`;
}

/* ---------- caminho ---------- */
function vCaminho() {
  const a = pl.alvo, falta = entre(hoje, a.data), n = Math.ceil(falta / 7), i = semSel >= 0 ? semSel : Math.max(0, dentro(hoje)), t = falta < 0 ? 'Chegou' : falta === 0 ? 'É hoje' : `${falta < 14 ? `${falta} ${falta === 1 ? 'dia' : 'dias'}` : `${n} semanas`}<br>até ${esc(ate(a))}`;
  const troca = (pl.nivel === 'nao' || pl.doZero) && a.km > 30 && falta > 30 ? `<button class="texto" data-a="meia">Ver com a meia no lugar</button>` : '';
  return `<header class="campo caminho">${ENGR}<h1>${t}</h1><p class="prazo">${esc(falta > 21 ? prazo(pl) : falta > 1 ? 'Agora é descansar. O volume cai até a prova, e a perna volta.' : falta === 1 ? 'Separa a roupa, come o de sempre e dorme cedo.' : falta === 0 ? 'Tudo que dava pra fazer já está feito.' : 'O que vem agora é recuperação.')}</p>${troca}<div class="trilho" id="linha" aria-hidden="true"></div></header><section class="papel">${novinho ? '<button class="cheio largo" data-a="primeiro">Ver o primeiro treino</button>' : ''}<div id="sem">${semanaTxt(i)}</div>${falta > 14 ? `<p class="escolhi">${correTxt(pl)} <button class="link" data-a="qmuda" data-x="nao">Tem dia que não dá?</button></p>` : ''}
  <h2>Provas no caminho</h2><ul class="linhas">${pl.provas.map(p => `<li><button data-a="prova" data-id="${esc(p.id)}"><i class="bola a"></i><span><b>${esc(p.nome)}</b><small>${porExtenso(p.data)} de ${p.data.slice(0, 4)}${p.id === a.id ? '' : modoDa(p, a) === 'treino' ? ', como treino' : ''}${alvoGuardado(p) && pl.r ? `, alvo ${tempoP(alvoP(p))}` : ''}</small></span>${SETA}</button></li>`).join('')}${falta > 27 ? '<li><button data-a="qmuda" data-x="outra"><i class="bola"></i><span><b>Pôr uma prova no caminho</b></span></button></li>' : ''}</ul>
  ${pl.r ? ritmosTxt() : ''}<h2>Pra correr melhor</h2><ul class="linhas">${pl.r ? '' : ritmosTxt()}${secaoForca()}<li><button data-a="abrelivro"><span><b>Todos os treinos</b><small>Os clássicos, já no seu tamanho</small></span>${SETA}</button></li><li><button data-a="abreciencia"><span><b>Por que o plano é assim</b><small>O estudo por trás de cada regra</small></span>${SETA}</button></li></ul></section>`;
}
/* os ritmos, e o que eles valem hoje em cada distância */
function ritmosTxt() {
  const r = pl.r; if (!r) { const t = Object.values(pl.dias).find(x => x.tipo === 'teste' && x.data >= hoje); return `<li><button data-a="qmuda" data-x="tempo"><span><b>Seus ritmos</b><small>${t ? `Saem do teste de 5 km, em ${porExtenso(t.data)}, ou de um tempo seu` : 'Saem de um tempo recente seu'}</small></span>${SETA}</button></li>`; }
  const l = [['Leve', `${pace(r.leve[0])} a ${pace(r.leve[1])}`], ['Firme', pace(r.limiar)], ['Tiro', pace(r.tiro)], ['Maratona', pace(r.p42)]], p = [['5 km', r.t5], ['10 km', r.t10], ['21 km', r.t21], ['42 km', r.t42]];
  return `<h2>Seus ritmos</h2><dl class="pares">${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="mudo">Minutos por km, a partir de ${nomeKm(E.cfg.marca.km).replace('maratona', '42 km').replace('meia', '21 km')} em ${tempoC(E.cfg.marca.seg)}.</p><h2>Se a prova fosse hoje</h2><dl class="pares">${p.map(([a, b]) => `<div><dt>${a}</dt><dd>${relogioDe(b)}</dd></div>`).join('')}</dl>`;
}
const tempoC = s => s >= 3600 ? relogioDe(s) : `${Math.floor(s / 60)}:${p2(Math.round(s % 60))}`;
const FASE_TXT = {anda: 'Correr e caminhar', base: 'Base', construcao: 'Mais ritmo', especifico: 'Ritmo de prova', polimento: 'Descanso pra prova', prova: 'Semana da prova', volta: 'Recuperação', alivio: 'Semana leve', fora: 'Parado'};
function semanaTxt(i) {
  const w = pl.semanas[i]; if (!w) return '';
  const km = w.ses.reduce((a, x) => a + (x.foi || x.perdeu ? 0 : x.km), 0);
  return `<div class="semtopo"><button data-a="sem" data-n="-1" aria-label="Semana anterior" ${i ? '' : 'disabled'}>${VOLTA}</button><h2>Semana ${i + 1} de ${pl.N}</h2><button data-a="sem" data-n="1" aria-label="Próxima semana" ${i < pl.N - 1 ? '' : 'disabled'}>${IDA}</button></div><p class="semsub">${faixa(w.seg, w.dom).replace(/^De /, '')}. ${w.fase === 'prova' ? 'Semana da prova' : FASE_TXT[w.fase]}, ${num(Math.round(km))} km.</p><ul class="linhas dias" style="margin-top:14px">${w.ses.filter(x => !x.foi && !x.perdeu).map(x => `<li><button data-dia="${x.data}"><b class="q">${DIAC[dsem(x.data)]} ${dt(x.data).getDate()}</b><span>${esc(titulo(x))}${x.sub && x.tipo !== 'leve' && x.tipo !== 'prova' ? `<small>${esc(x.sub)}</small>` : ''}</span><span class="fim">${faz(x.data) ? 'feito' : x.tipo === 'leve' || x.tipo === 'longo' || x.tipo === 'prova' ? '' : x.min ? `${num(x.min)} min` : `${num(x.km)} km`}</span></button></li>`).join('') || '<li><button disabled class="fora">Sem corrida nesta semana</button></li>'}</ul>`;
}
const optLinha = () => ({sel: semSel >= 0 ? semSel : dentro(hoje), ja: dentro(hoje), alt: lim(innerHeight * .19, 96, 160) | 0});
function mostraSemana(i) { semSel = lim(i, 0, pl.N - 1); $('#sem').innerHTML = semanaTxt(semSel); const T = trilhoDe(pl); desenha($('#linha'), T, T, 1, optLinha()); }
/* arrastar o dedo na linha anda pelas semanas */
function ligaDedo(el) {
  let pega = false; const vai1 = e => { const r = el.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / ((r.width - FOLGA) / pl.N)); if (i !== semSel && i >= 0 && i < pl.N) mostraSemana(i); };
  el.onpointerdown = e => { pega = true; try { el.setPointerCapture(e.pointerId); } catch {} vai1(e); };
  el.onpointermove = e => { if (pega) vai1(e); };
  el.onpointerup = el.onpointercancel = () => { pega = false; };
}

/* ---------- configurações: tudo que se muda uma vez e esquece ---------- */
const linhaCfg = (a, t, v = '') => `<li><button ${a}><span><b>${t}</b>${v ? `<small>${v}</small>` : ''}</span>${SETA}</button></li>`;
function vConfig() {
  const c = E.cfg, a = pl.alvo, g = c.gosto || {}, jeito = [c.ajuste > 0 && 'mais volume', c.ajuste < 0 && 'menos volume', g.fortes != null && ['sem treino forte', 'um treino forte por semana', 'dois treinos fortes por semana'][g.fortes], g.tipo && `mais ${g.tipo}`, g.teto && `longão até ${g.teto} km`, g.medida && 'em minutos'].filter(Boolean);
  return topoSimples('Configurações') + `<section class="papel cfg">
  <h2>Seu plano</h2><ul class="linhas grupo">${linhaCfg('data-a="qmuda" data-x="prova"', 'Prova', `${esc(a.nome)}, ${porExtenso(a.data)}`)}${linhaCfg('data-a="qmuda" data-x="nao"', 'Dias de corrida', c.auto ? `${diasTxt(pl.corre.dias)}, ${c.nao.length ? `sem ${lista(c.nao.map(d => DIAS[d]))}` : 'por conta do plano'}` : `${diasTxt(c.dias)}, longão ${noDia(c.longo)}`)}${linhaCfg('data-a="qmuda" data-x="tempo"', 'Tempo recente', c.marca ? tempoTxt(c.marca) : 'Nenhum ainda')}${linhaCfg('data-a="qmuda" data-x="vol"', 'Quanto você corre', `Começou com ${c.vol ? `${num(c.vol)} km por semana` : 'caminhada e corrida'}`)}${linhaCfg('data-a="abrejeito"', 'Do seu jeito', jeito.length ? maiuscula(lista(jeito)) : 'Volume, treino forte e longão')}</ul>
  <h2>App</h2><ul class="linhas grupo">${linhaCfg('data-v="relogio"', 'Relógio', ligado() ? (R.erro ? 'Parado' : 'Ligado') : 'Desligado')}${linhaCfg('data-a="treinador"', 'Treinador de IA', 'O que ele lembra de você e o limite de uso')}${podeInstalar() ? linhaCfg('data-a="instala"', 'Pôr na tela de início', 'Abre como app') : ''}</ul>
  <h2>Sobre</h2><ul class="linhas grupo">${linhaCfg('data-a="abreciencia"', 'Por que o plano é assim')}${linhaCfg('data-a="comofoi"', 'Como o app foi feito')}</ul>
  <ul class="linhas grupo"><li><button class="perigo" data-a="apaga"><b>Apagar tudo</b></button></li></ul></section>`;
}
function folhaApaga() { abreFolha(`<div class="f-corpo">${topoFolha('Apagar tudo?')}<p>O plano, as corridas que você marcou e a ligação com o relógio saem deste aparelho. Não dá pra desfazer.</p><button class="cheio largo apaga" data-a="apagamesmo">Apagar tudo</button><button class="texto meio" data-a="fecha">Cancelar</button></div>`, true); }
function folhaComoFoi() { abreFolha(`<div class="f-corpo">${topoFolha('Feito pelo Claude')}<p>O Claude escreveu o app inteiro: a conta dos treinos, as telas e a ligação com o relógio.</p><p>Quem conversa com você é o Gemini, do Google. Ele sugere, o app confere antes de mexer no plano, e tudo tem volta.</p><p class="mudo">Não substitui médico nem treinador. Dor que não passa, tontura ou aperto no peito é pra procurar um.</p></div>`, true); }

const topoSimples = t => `<button class="volta" data-a="volta" aria-label="Voltar">${VOLTA}</button><header class="campo quiz passo-topo pag"><h1>${t}</h1></header>`;
