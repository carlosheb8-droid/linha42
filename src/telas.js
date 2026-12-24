/* telas.js: o que aparece. Cada função devolve a tela inteira */
const comecaEm = () => new Date().getHours() < 17 ? hoje : mais(hoje, 1);
const semanaDe = d => segunda(d), dentro = d => pl.semanas.findIndex(w => d >= w.seg && d <= w.dom), ultimaProva = () => pl.provas[pl.provas.length - 1];
const faz = d => E.feitos[d] && !E.feitos[d].nao, furou = d => !!E.feitos[d]?.nao;
/* "até Buenos Aires", "até a SP City", "até os 21K de..." */
const ate = p => /^Maratona de Buenos Aires$/.test(p.nome) ? 'Buenos Aires' : /^(\d)/.test(p.nome) ? `os ${p.nome}` : `a ${p.nome}`;
const quando = d => d === hoje ? 'hoje' : d === mais(hoje, 1) ? 'amanhã' : d === mais(hoje, -1) ? 'ontem' : DIAS[dsem(d)];
const maiuscula = t => t[0].toUpperCase() + t.slice(1);

/* ---------- abertura ---------- */
const GLIFO = '<svg viewBox="0 0 46 20" aria-hidden="true"><path d="M0 10H36" stroke="#000" stroke-width="7"/><circle cx="35" cy="10" r="7.5" fill="#f6b40e" stroke="#000" stroke-width="4.5"/></svg>';
function vAbre() {
  return `<section class="campo abre"><p class="marca">${GLIFO}Linha 42</p><h1>Do primeiro km até Buenos Aires</h1><p class="lead">Um plano de corrida que se refaz inteiro quando a sua semana muda.</p>
  <div class="demo"><p class="diz" id="diz"></p><div class="trilho" id="demo"></div></div><button class="cheio largo" data-v="quiz">Montar meu plano</button><p class="rodape">Leva um minuto. Sem cadastro e sem pagar nada.</p></section>`;
}
function vDono() {
  const a = pl.alvo, n = Math.ceil(entre(hoje, a.data) / 7);
  return `<section class="campo abre"><p class="marca">${GLIFO}Linha 42</p><h1>Este link já traz um plano</h1><p class="lead">${n > 0 ? `${n} semanas até ${esc(ate(a))}` : esc(a.nome)}, ${veioNoLink.cfg.dias.length} dias por semana. É o seu?</p><div style="margin-top:auto"><button class="cheio largo" data-a="meu">É o meu, continuar</button><button class="texto meio" data-v="abre">Não, quero montar o meu</button></div></section>`;
}
/* a demonstração usa o motor de verdade, com um corredor de exemplo */
async function demo() {
  const el = $('#demo'), diz = $('#diz'), BA = PROVAS.filter(p => p.data > mais(hoje, 120)).pop();
  if (!BA) { $('.demo').hidden = true; return; }
  const h = comecaEm(), c0 = {inicio: h, dias: [1, 3, 5, 6], longo: 6, vol: 20, maior: 8, marca: null, provas: [{id: 'alvo', nome: BA.nome, data: BA.data, km: BA.kms[0], alvo: true}], fora: [], trocas: [], extra: {}}, etapas = [{txt: `20 km por semana, quatro dias`, cfg: c0, p: agora(c0, {}, h)}];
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
  if (alvo.km > 22 && meio) l.push(`Quero uma meia em ${MES[dt(meio.data).getMonth()]}`);
  l.push(`Viajo de 10 a 20 de ${MES[(m + 2) % 12]}`);
  const d = cfg.dias.filter(x => x !== cfg.longo && x < 5); if (d.length && cfg.dias.length > 3) l.push(`Não consigo mais correr na ${DIAS[d[d.length - 1]]}`);
  if (!cfg.marca) l.push('Fiz 10 km em 52 min');
  if (cfg.longo === 6) l.push('Longão sempre no sábado');
  l.push('Tô com dor no joelho', 'Tá muito puxado');
  return l;
}

/* ---------- quatro perguntas ---------- */
let Q = null;
const novoQ = () => {
  const c = E.cfg, a = c && alvoDe(c), r = c?.marca, pad = r && [5, 10, 21.0975, 42.195].find(k => Math.abs(k - r.km) < .6);
  return {n: 0, op: !a || a.data === '2027-09-19' ? 'm' : a.data === '2027-08-22' ? 'h' : 'o', km: a?.km || 21.0975, data: a?.data || '', nome: a?.nome || '', solta: !!a && !PROVAS.some(p => p.data === a.data), vol: c ? Math.min(100, Math.round(volAgora() / 5) * 5) : 20, maior: c ? maiorAgora() : 8, dias: c ? [...c.dias] : [1, 3, 5, 6], longo: c ? c.longo : 6, mk: r ? pad || 10 : null, seg: r ? pad ? r.seg : Math.round(tempoDe(vdot(r.km, r.seg), 10)) : 0};
};
/* quem já tem plano não responde de novo o que o app sabe */
const volAgora = () => { const i = dentro(hoje), l = pl.semanas.slice(Math.max(0, i - 4), Math.max(1, i)); return l.length ? Math.max(...l.map(w => w.km)) : E.cfg.vol; };
const maiorAgora = () => { const i = dentro(hoje), l = pl.semanas.slice(Math.max(0, i - 4), Math.max(1, i)); return Math.round(Math.max(E.cfg.maior, ...l.map(w => w.longo)) || 0); };
const linhaPassos = (n, de = 4) => `<div class="passo-linha" role="img" aria-label="Passo ${n + 1} de ${de}">${Array.from({length: de}, (_, i) => `<i class="${i <= n ? 'ja' : ''}${i === de - 1 ? ' fim' : ''}" style="left:${i / (de - 1) * 100}%"></i>`).join('')}</div>`;
const radio = (k, v, sim, t, s) => `<button role="radio" aria-checked="${!!sim}" data-q="${k}" data-x="${esc(v)}"><span><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></button>`;
const ficha = (k, v, sim, t) => `<button role="radio" aria-checked="${!!sim}" data-q="${k}" data-x="${esc(v)}">${esc(t)}</button>`;
const existe = d => PROVAS.find(p => p.data === d);
function vQuiz() {
  const q = Q, topo = t => `<button class="volta" data-a="qvolta" aria-label="Voltar">${VOLTA}</button><header class="campo quiz passo-topo">${linhaPassos(q.n)}<h1>${t}</h1></header>`, pe = (t, ok = true, erro = '') => `<div class="pe">${erro ? `<p class="erro" role="status">${erro}</p>` : ''}<button class="cheio largo" data-a="qsegue" ${ok ? '' : 'disabled'}>${t}</button></div>`;
  if (q.n === 0) {
    const l = [['m', '2027-09-19'], ['h', '2027-08-22']].filter(([, d]) => d > mais(hoje, 20)), porKm = PROVAS.filter(p => p.data > mais(hoje, 20) && p.cidade !== 'Buenos Aires' && p.kms.some(k => Math.abs(k - q.km) < .6)), ok = q.op !== 'o' || q.data > mais(hoje, 6);
    return topo('Qual é a prova?') + `<section class="papel quiz2"><div class="op" role="radiogroup" aria-label="Prova">${l.map(([k, d]) => radio('op', k, q.op === k, existe(d).nome, `${existe(d).kms[0] > 30 ? '42' : '21'} km, ${porExtenso(d)} de ${d.slice(0, 4)}`)).join('')}${radio('op', 'o', q.op === 'o', 'Outra prova', '')}</div>
    ${q.op === 'o' ? `<div class="fichas" role="radiogroup" aria-label="Distância">${[[5, '5 km'], [10, '10 km'], [21.0975, '21 km'], [42.195, '42 km']].map(([k, t]) => ficha('km', k, Math.abs(q.km - k) < .6, t)).join('')}</div><div class="op" role="radiogroup" aria-label="Qual">${porKm.map(p => radio('data', p.data, !q.solta && q.data === p.data, nomeDaProva(p, q.km).replace(/, \d+ km$/, ''), `${porExtenso(p.data)} de ${p.data.slice(0, 4)}${p.nome.includes(p.cidade) || /Rio$/.test(p.nome) ? '' : `, ${p.cidade}`}`)).join('')}${radio('solta', 1, q.solta, 'Não está aqui', 'Eu digo a data')}</div>${q.solta ? `<label class="campoin">Data<input type="date" id="q-data" min="${mais(hoje, 7)}" max="${mais(hoje, 700)}" value="${esc(q.data)}"></label><label class="campoin">Nome, se quiser<input id="q-nome" maxlength="40" value="${esc(q.nome)}" autocomplete="off"></label>` : ''}` : ''}</section>` + pe('Continuar', ok);
  }
  if (q.n === 1) return topo('Quanto você corre hoje?') + `<section class="papel quiz2"><div><p class="numero" id="q-vt">${volTxt(q.vol)}</p><input type="range" id="q-vol" min="0" max="100" step="5" value="${q.vol}" aria-label="Quilômetros por semana"></div><div id="q-mx" ${q.vol ? '' : 'hidden'}><p>Maior corrida do último mês</p><p class="numero" id="q-mt">${maiorTxt(q.maior)}</p><input type="range" id="q-maior" min="2" max="35" step="1" value="${Math.max(2, q.maior)}" aria-label="Maior corrida do último mês, em km"></div><p class="mudo" id="q-vn">${volNota(q.vol)}</p></section>` + pe('Continuar');
  if (q.n === 2) { const f = q.dias.length < 3 ? 'Escolhe pelo menos três.' : q.dias.length > 6 ? 'Deixa pelo menos um dia de folga.' : ''; return topo('Que dias dá pra correr?') + `<section class="papel quiz2"><div class="sete" role="group" aria-label="Dias">${DIAC.map((d, i) => `<button aria-pressed="${q.dias.includes(i)}" data-q="dia" data-x="${i}" aria-label="${DIAS[i]}">${d}</button>`).join('')}</div>${q.dias.length ? `<h2>O longão fica em</h2><div class="fichas" role="radiogroup" aria-label="Dia do longão">${q.dias.map(d => ficha('longo', d, q.longo === d, DIAS[d])).join('')}</div>` : ''}<p class="mudo">O longão é a corrida mais comprida da semana. Pega um dia com a manhã livre.</p></section>` + pe('Continuar', !f, f); }
  const [h, m, s] = q.seg ? [Math.floor(q.seg / 3600), Math.floor(q.seg % 3600 / 60), Math.round(q.seg % 60)] : ['', '', ''], longa = q.mk > 15, v = q.mk && q.seg ? vdot(q.mk, q.seg) : 0, ruim = q.mk && q.seg && (v < 15 || v > 86);
  return topo('Tem um tempo recente?') + `<section class="papel quiz2"><div class="fichas" role="radiogroup" aria-label="Distância do tempo">${[[5, '5 km'], [10, '10 km'], [21.0975, '21 km'], [42.195, '42 km']].map(([k, t]) => ficha('mk', k, q.mk && Math.abs(q.mk - k) < .6, t)).join('')}${ficha('mk', 0, q.mk === 0, 'Não sei')}</div>
  ${q.mk ? `<div class="tempoque">${longa ? cx('q-h', h, 'horas') + '<span>h</span>' : ''}${cx('q-m', m, 'minutos')}<span>min</span>${cx('q-s', s === 0 ? '00' : s && p2(s), 'segundos')}<span>s</span></div>` : ''}
  <p class="mudo" id="q-nota">${q.mk === 0 ? 'Tudo bem. Até lá você corre pelo esforço, e o plano marca um teste de 5 km pra descobrir os seus ritmos.' : 'Prova ou treino forte dos últimos meses. É dele que saem os seus ritmos.'}</p></section>` + pe('Ver meu plano', q.mk === 0 || !!(q.mk && q.seg && !ruim), ruim ? 'Confere esse tempo. Ele não bate com a distância.' : '');
}
const cx = (id, v, t) => `<input id="${id}" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${v}" aria-label="${t}" placeholder="00">`;
const volTxt = v => v ? `<span class="grande">${v}</span> km por semana${v >= 100 ? ' ou mais' : ''}` : '<span class="grande" style="font-size:38px">Ainda não corro</span>', maiorTxt = v => `<span class="grande">${v}</span> km`;
const volNota = v => v ? 'Na dúvida, chuta pra baixo. O plano cresce a partir daqui.' : 'Dá pra começar do zero. As primeiras semanas misturam caminhada e corrida leve.';
function lerTempo(p = 'q') { const v = i => { const e = $(`#${p}-${i}`); return e ? parseInt(e.value, 10) || 0 : 0; }; return v('h') * 3600 + v('m') * 60 + v('s'); }
function montaPlano() {
  const q = Q, d = q.op === 'm' ? '2027-09-19' : q.op === 'h' ? '2027-08-22' : q.data, p = !q.solta || q.op !== 'o' ? existe(d) : null, km = q.op === 'm' ? 42.195 : q.op === 'h' ? 21.0975 : q.km, alvo = {id: idNovo(d, km), nome: p ? nomeDaProva(p, km) : q.nome.trim() || nomeSolto(km, d), data: d, km, alvo: true}, velho = E.cfg;
  const c = {inicio: comecaEm(), dias: [...q.dias].sort(), longo: q.longo, vol: q.vol, maior: q.vol ? Math.min(q.maior, Math.max(q.vol, 3)) : 0, marca: q.mk ? {km: q.mk, seg: q.seg, ...(velho?.marca?.km === q.mk && velho.marca.seg === q.seg ? {em: velho.marca.em} : {})} : null, provas: [...(velho?.provas || []).filter(x => !x.alvo && x.data > hoje && x.data < d), alvo], fora: (velho?.fora || []).filter(f => f.ate >= hoje), trocas: [], extra: {}, ajuste: velho?.ajuste || 0};
  Object.assign(E, {cfg: c, feitos: {}, passado: {}, frente: {}, ultima: null});
  dia = c.inicio; semSel = -1; calcula(); salva(); novinho = true; vai('caminho'); marcaEnvio();
}
let novinho = false;

/* ---------- hoje ---------- */
function faixaSemana(seg) {
  return `<div class="semana" role="group" aria-label="Semana de ${porExtenso(seg)}">${DIAC.map((n, i) => { const d = mais(seg, i), x = pl.dias[d], corre = x && !x.foi && !x.perdeu, c = [furou(d) && x ? 'nao' : corre || faz(d) ? '' : 'folga', x?.tipo === 'prova' && 'prova', faz(d) && 'fez'].filter(Boolean).join(' '), km = faz(d) ? num(E.feitos[d].km) : furou(d) ? '' : corre ? (x.min ? x.min + '′' : num(x.km)) : ''; return `<button class="${c}" data-dia="${d}" ${d === dia ? 'aria-current="date"' : ''} aria-label="${DIAS[i]}, ${porExtenso(d)}: ${faz(d) ? 'feito' : furou(d) ? 'não deu' : corre ? esc(titulo(x)) : 'folga'}"><b>${d === hoje ? 'hoje' : n}</b><i>${faz(d) ? OK : ''}</i><span>${km}</span></button>`; }).join('')}</div>`;
}
/* o último treino importante que ficou sem resposta. corrida leve não muda o plano, então não pergunta */
function semResposta() { for (let i = 1; i <= 3; i++) { const d = mais(hoje, -i), x = pl.dias[d]; if (d < E.cfg.inicio) return null; if (ehForte(x) && !x.foi && !x.perdeu && !E.feitos[d]) return x; } return null; }
/* o relógio não mostrou corrida num dia que tinha treino: o plano já se ajustou, e a pessoa pode dizer que correu */
function sumiu() { for (let i = 1; i <= 3; i++) { const d = mais(hoje, -i), f = E.feitos[d]; if (f?.nao && f.rel && !f.visto && pl.dias[d]) return pl.dias[d]; } return null; }
const pedeTempo = x => (x.tipo === 'teste' || x.tipo === 'prova' && x.km >= 4.5) && faz(x.data) && E.cfg.marca?.em !== x.data && !E.feitos[x.data].sem;
const caixaTempo = x => `<div class="pergunta"><p>${x.tipo === 'teste' ? 'Quanto deu nos 5 km?' : 'Em quanto tempo?'}</p><div class="tempoque">${x.km > 15 ? cx('t-h', '', 'horas') + '<span>h</span>' : ''}${cx('t-m', '', 'minutos')}<span>min</span>${cx('t-s', '', 'segundos')}<span>s</span><button class="cheio" data-a="tempo" data-d="${x.data}">Salvar</button></div><button class="texto" data-a="semtempo" data-d="${x.data}">Não marquei</button></div>`;
function vHoje() {
  if (hoje > ultimaProva().data && dia > ultimaProva().data) return vChegou();
  const x = pl.dias[dia], f = E.feitos[dia], w = pl.semanas[dentro(dia)], fora = (E.cfg.fora || []).find(q => dia >= q.de && dia <= q.ate && !q.corre), q = dia === hoje ? semResposta() : null;
  const data = maiuscula(`${DIAS[dsem(dia)]}, ${porExtenso(dia)}`), prox = Object.keys(pl.dias).filter(d => d > dia).sort()[0], topo = `<header class="campo hoje ${x && !x.foi && !x.perdeu && !furou(dia) && x.passos.length + (x.passos[0].x || 0) > 1 ? 'com' : ''}">${faixaSemana(semanaDe(dia))}<p class="quando"><span>${data}</span>${dia !== hoje ? '<button class="texto" data-a="agora">Voltar pra hoje</button>' : ''}</p>`;
  let cima, baixo = '';
  if (x && !x.foi && !x.perdeu && !furou(dia)) {
    const r = resumo(x), passos = passosDe(x);
    cima = `<h1>${esc(titulo(x))}</h1><p class="sub">${esc(maiuscula(r.sub))}</p>${r.t ? `<p class="tempo">${esc(maiuscula(r.t))}</p>` : ''}${passos.length > 1 ? perfil(x) : ''}`;
    if (passos.length > 1) baixo += `<ol class="passos">${passos.map(([a, b, c]) => `<li class="${c ? 'f' : ''}"><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}</li>`).join('')}</ol>`;
    baixo += `<p>${esc(x.porque !== PORQUE.prova ? x.porque : dia !== hoje ? 'Tudo que vem antes é pra chegar aqui inteiro.' : faz(dia) ? 'Você fez.' : 'É hoje. Sai mais devagar do que dá vontade: o começo tem que parecer fácil demais.')}</p>`;
    if (x.veio) baixo += `<p class="mudo">Veio de ${DIAS[dsem(x.veio)]}.</p>`;
  } else {
    const h = dia < E.cfg.inicio ? 'Começa ' + quando(E.cfg.inicio) : x && furou(dia) ? 'Não deu' : fora && fora.motivo === 'viagem' ? 'Viagem' : f && faz(dia) ? 'Corrida extra' : 'Folga', px = prox && pl.dias[prox];
    cima = `<h1>${h}</h1><p class="sub">${fora && fora.ate > dia ? `Sem corrida até ${porExtenso(fora.ate)}.` : px ? `${maiuscula(prox === mais(dia, 1) ? (dia === hoje ? 'amanhã' : 'no dia seguinte') : DIAS[dsem(prox)])}: ${esc(titulo(px).replace(/^L/, 'l'))}` : ''}</p>`;
    if (x?.foi) baixo += `<p>${esc(titulo(x))} passou pra ${DIAS[dsem(x.foi)]}, ${porExtenso(x.foi)}.</p>`;
    else if (x?.perdeu) baixo += `<p>${esc(titulo(x))} não cabe mais nesta semana. Melhor deixar passar.</p>`;
    else if (x && furou(dia)) baixo += '<p>Corrida leve que fura não volta. O plano segue.</p>';
    else if (!fora) baixo += '<p>É na folga que o corpo melhora. Caminhar pode.</p>';
  }
  /* o que dá pra fazer com este dia */
  let faz1 = '';
  if (dia <= hoje && dia >= E.cfg.inicio && (x || f)) {
    if (faz(dia)) faz1 = `<div><div class="feito"><strong>Feito</strong><button class="mm" data-a="km" data-n="-.5" aria-label="Menos meio km">−</button><output>${num(f.km)} km</output><button class="mm" data-a="km" data-n=".5" aria-label="Mais meio km">+</button></div>${f.rel ? `<p class="mudo">${esc(R.disp || 'Lido do relógio')}${f.seg ? `, ${relogioDe(f.seg)}` : ''}</p>` : '<button class="texto" data-a="limpa">Desmarcar</button>'}</div>`;
    else if (furou(dia)) faz1 = `<button class="texto" data-a="limpa">Desmarcar</button>`;
    else if (x) faz1 = `<div class="dupla"><button class="cheio" data-a="corri">Corri</button><button class="vazio" data-a="nao">Não deu</button></div>`;
  }
  const relog = dia === hoje ? (ligado() ? '' : `<li><button data-v="relogio"><span><b>Mandar os treinos pro relógio</b><small>Passo a passo, uma vez só</small></span>${SETA}</button></li>`) : '', casa = dia === hoje && podeInstalar() ? `<li><button data-a="instala"><span><b>Pôr na tela de início</b><small>${ios ? 'Abre como app, e o plano não se perde' : 'Abre como app, até sem internet'}</small></span>${SETA}</button></li>` : '';
  const s = dia === hoje && sumiu();
  const perg = x && pedeTempo(x) ? caixaTempo(x) : s ? `<div class="pergunta"><p>${maiuscula(quando(s.data))} não apareceu corrida no relógio.${s.foi ? ` ${esc(titulo(s))} passou pra ${quando(s.foi)}.` : ' O plano segue.'}</p><div class="dupla"><button class="cheio" data-a="visto" data-d="${s.data}">Certo</button><button class="vazio" data-a="corri" data-d="${s.data}">Eu corri</button></div></div>` : q ? `<div class="pergunta"><p>${maiuscula(quando(q.data))} tinha ${esc(titulo(q).replace(/^L/, 'l'))}. Você correu?</p><div class="dupla" style="grid-template-columns:1fr 1fr"><button class="cheio" data-a="corri" data-d="${q.data}">Sim</button><button class="vazio" data-a="nao" data-d="${q.data}">Não</button></div></div>` : '';
  return topo + cima + `</header><section class="papel">${perg}${baixo}${faz1}${relog || casa ? `<ul class="linhas">${casa}${relog}</ul>` : ''}</section>`;
}
function vChegou() {
  const p = pl.alvo, km = Object.values(E.feitos).reduce((a, f) => a + (f.km || 0), 0);
  return `<section class="campo abre"><p class="marca">${GLIFO}Linha 42</p><h1>${faz(p.data) ? 'Você chegou' : 'Fim da linha'}</h1><p class="lead">${esc(p.nome)}, ${porExtenso(p.data)}.${km ? ` Foram ${Math.round(km)} km anotados até aqui.` : ''} Descansa umas duas semanas antes de pensar na próxima.</p><button class="cheio largo" style="margin-top:auto" data-v="quiz">Escolher a próxima prova</button></section>`;
}

/* ---------- caminho ---------- */
function vCaminho() {
  const a = pl.alvo, falta = entre(hoje, a.data), n = Math.ceil(falta / 7), i = semSel >= 0 ? semSel : Math.max(0, dentro(hoje)), t = falta < 0 ? 'Chegou' : falta === 0 ? 'É hoje' : falta < 14 ? `${falta} ${falta === 1 ? 'dia' : 'dias'} até ${esc(ate(a))}` : `${n} semanas até ${esc(ate(a))}`;
  const troca = (pl.nivel === 'nao' || pl.doZero) && a.km > 30 && falta > 30 ? `<button class="texto" data-a="meia">Ver com a meia no lugar</button>` : '';
  return `<header class="campo caminho"><h1>${t}</h1><p class="prazo">${esc(falta > 21 ? prazo(pl) : falta > 1 ? 'Agora é descansar. O volume cai até a prova, e a perna volta.' : falta === 1 ? 'Separa a roupa, come o de sempre e dorme cedo.' : falta === 0 ? 'Tudo que dava pra fazer já está feito.' : 'O que vem agora é recuperação.')}</p>${troca}<div class="trilho" id="linha" aria-hidden="true"></div></header><section class="papel">${novinho ? '<button class="cheio largo" data-a="primeiro">Ver o primeiro treino</button>' : ''}<div id="sem">${semanaTxt(i)}</div>
  <h2>Provas no caminho</h2><ul class="linhas">${pl.provas.map(p => `<li><button data-dia="${p.data}"><i class="bola a"></i><span><b>${esc(p.nome)}</b><small>${porExtenso(p.data)} de ${p.data.slice(0, 4)}${p.id === a.id ? '' : modoDa(p, a) === 'treino' ? ', como treino' : ''}</small></span></button></li>`).join('')}<li><button data-a="mudar" data-t="${esc(exemplos(E.cfg, pl).find(x => /^Quero uma/.test(x)) || '')}"><i class="bola"></i><span><b>Pôr outra prova</b></span></button></li></ul>
  <h2>Ajustes</h2><ul class="linhas"><li><button data-v="relogio"><b>Relógio</b><span class="fim">${ligado() ? (R.erro ? 'Parado' : 'Ligado') : 'Desligado'}</span></button></li><li><button data-a="refaz"><b>Responder de novo as perguntas</b></button></li><li><button data-v="feito"><b>Como isto foi feito</b></button></li><li><button data-a="apaga"><b>Apagar tudo</b></button></li></ul></section>`;
}
const FASE_TXT = {anda: 'Correr e caminhar', base: 'Base', construcao: 'Mais ritmo', especifico: 'Ritmo de prova', polimento: 'Descanso pra prova', prova: 'Semana da prova', volta: 'Recuperação', alivio: 'Semana leve', fora: 'Parado'};
function semanaTxt(i) {
  const w = pl.semanas[i]; if (!w) return '';
  const km = w.ses.reduce((a, x) => a + (x.foi || x.perdeu ? 0 : x.km), 0);
  return `<div class="semtopo"><button data-a="sem" data-n="-1" aria-label="Semana anterior" ${i ? '' : 'disabled'}>${VOLTA}</button><h2>Semana ${i + 1} de ${pl.N}</h2><button data-a="sem" data-n="1" aria-label="Próxima semana" ${i < pl.N - 1 ? '' : 'disabled'}>${IDA}</button></div><p class="semsub">${faixa(w.seg, w.dom).replace(/^De /, '')}. ${w.fase === 'prova' ? 'Semana da prova' : FASE_TXT[w.fase]}, ${num(Math.round(km))} km.</p><ul class="linhas dias" style="margin-top:14px">${w.ses.filter(x => !x.foi && !x.perdeu).map(x => `<li><button data-dia="${x.data}"><b class="q">${DIAC[dsem(x.data)]} ${dt(x.data).getDate()}</b><span>${esc(titulo(x))}${x.sub && x.tipo !== 'leve' && x.tipo !== 'prova' ? `<small>${esc(x.sub)}</small>` : ''}</span><span class="fim">${faz(x.data) ? 'feito' : x.tipo === 'leve' || x.tipo === 'longo' || x.tipo === 'prova' ? '' : x.min ? `${x.min} min` : `${num(x.km)} km`}</span></button></li>`).join('') || '<li><button disabled class="fora">Sem corrida nesta semana</button></li>'}</ul>`;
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

/* ---------- mudar o plano ---------- */
let M = null;
const topoFolha = t => `<div class="f-topo"><h2 id="f-h" tabindex="-1" autofocus>${t}</h2><button class="fecha" data-a="fecha" aria-label="Fechar">${XIS}</button></div>`;
function abreFolha(h) { const f = $('#folha'); f.innerHTML = h; if (!f.open) f.showModal(); }
function fecha() { const f = $('#folha'); if (f.open) f.close(); M = null; }
function folhaMudar(txt = '', roda) {
  M = {txt, esc: {}};
  const u = E.ultima, l = exemplos(E.cfg, pl), x = vista === 'hoje' && pl.dias[dia], px = x && x.tipo !== 'prova' && dia >= hoje ? [dia === hoje ? 'Hoje não dá' : `Passa o treino de ${DIAS[dsem(dia)]} pra ${DIAS[(dsem(dia) + 1) % 7]}`] : [];
  abreFolha(`<div class="f-corpo">${topoFolha('O que mudou?')}<form id="f-form"><textarea id="f-t" rows="2" maxlength="240" enterkeyhint="go" placeholder="Escreve do seu jeito" aria-label="O que mudou">${esc(txt)}</textarea><button class="cheio largo" style="margin-top:10px">Ver como fica</button></form><div id="f-saida"><div class="ex">${[...px, ...l].slice(0, 6).map(f => `<button data-a="ex" data-t="${esc(f)}">${esc(f)}</button>`).join('')}</div>${u ? `<p class="mudo" style="margin-top:22px">Última mudança: ${esc(u.txt)}</p><button class="texto" data-a="desfaz">Desfazer</button>` : ''}</div></div>`);
  if (roda) entende(); else if (!ios) $('#f-t').focus();
}
function entende() {
  const t = $('#f-t').value.trim(); if (!t) return $('#f-t').focus();
  if (t !== M.txt) { M.txt = t; M.esc = {}; }
  const ordens = leFrase(t, {hoje, cfg: E.cfg}); $('#f-t').blur();
  if (!ordens.length) { M.r = null; $('#f-saida').innerHTML = `<p class="fala">Essa eu não entendi.</p><p class="mudo" style="margin:6px 0 14px">Eu mexo em prova, dias, viagem, dor, tempo e troca de treino. Assim:</p><div class="ex">${exemplos(E.cfg, pl).slice(0, 5).map(f => `<button data-a="ex" data-t="${esc(f)}">${esc(f)}</button>`).join('')}</div>`; pePronto(false); return; }
  M.r = aplica(ordens, {hoje, cfg: E.cfg, feitos: E.feitos, pl}, M.esc);
  M.passado = M.r.feitos[hoje] && !(hoje in E.passado) ? {...E.passado, [hoje]: pl.dias[hoje] || null} : E.passado;
  M.novo = M.r.mexeu ? agora(M.r.cfg, M.r.feitos, hoje, M.passado) : null;
  mostraMudanca();
}
/* o que acontece com cada treino que a frase cancelou */
const furados = (novo, f) => Object.keys(f).filter(d => f[d].nao && !E.feitos[d]?.nao && pl.dias[d]).map(d => { const x = novo.dias[d], n = titulo(pl.dias[d]), q = maiuscula(quando(d)); return x?.foi ? `${n} passa pra ${quando(x.foi)}, ${porExtenso(x.foi)}.` : x?.perdeu ? `${q} vira folga. ${n} não cabe mais nesta semana.` : `${q} vira folga. Corrida leve que fura não volta.`; });
/* mostra o antes e o depois. nada muda até a pessoa confirmar */
function mostraMudanca() {
  const {r, novo} = M, l = novo ? [...furados(novo, r.feitos), ...explica(pl, novo, E.cfg, r.cfg)] : [], A = trilhoDe(pl), B = novo && trilhoDe(novo), dif = novo ? A.n !== B.n || A.s.some((s, i) => Math.abs(s.km - (B.s[i]?.km || 0)) >= 2 || !!s.p !== !!B.s[i]?.p) : false;
  let h = r.falas.map(f => `<p class="fala">${esc(f)}</p>`).join('');
  if (r.opcoes?.length > 1) h += `<div class="op" role="radiogroup" aria-label="Qual prova">${r.opcoes.map((o, i) => `<button role="radio" aria-checked="${o.sim}" data-a="esc" data-c="prova" data-x="${i}"><span><b>${esc(o.nome)}</b><small>${porExtenso(o.data)}${o.nota ? `, ${o.nota}` : ''}</small></span></button>`).join('')}</div>`;
  for (const p of r.perguntas) h += `<div>${p.txt ? `<p style="font-weight:600;margin-bottom:8px">${esc(p.txt)}</p>` : ''}<div class="fichas" role="radiogroup" aria-label="${esc(p.txt || 'Escolha')}">${p.ops.map(([v, t], i) => `<button role="radio" aria-checked="${v === p.val}" data-a="esc" data-c="${p.campo}" data-x="${esc(JSON.stringify(v))}">${esc(t)}</button>`).join('')}</div></div>`;
  if (novo && dif) h += '<div class="quadro"><div class="trilho" id="f-linha"></div></div>';
  if (l.length) h += `<ul class="mudou">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  else if (novo && !r.falas.length) h += '<p class="fala">O plano já dá conta disso. Quase nada muda.</p>';
  if (!novo && !h) h = '<p class="fala">Isso não muda o plano.</p>';
  const s = $('#f-saida'), tx = $('#f-t'); s.innerHTML = `<div class="f-res">${h}</div>`; pePronto(!!novo);
  if (tx) { $('#f-form').classList.add('pronto'); tx.rows = 1; tx.style.height = 'auto'; tx.style.height = tx.scrollHeight + 'px'; }
  if (novo && dif) { const el = $('#f-linha'), o = {alt: 84, ja: dentro(hoje)}, de = M.antes || A; anima(el, de, B, {...o, antes: A}); M.antes = B; }
}
function pePronto(sim) {
  $('.f-pe')?.remove();
  if (sim) $('#folha').insertAdjacentHTML('beforeend', '<div class="f-pe"><button class="cheio largo" data-a="vale">Confirmar</button><button class="texto" data-a="fecha">Deixa como estava</button></div>');
}
function vale() {
  const {r, txt} = M, prova = r.cfg.provas.map(p => p.id).join() !== E.cfg.provas.map(p => p.id).join(), de = trilhoDe(pl);
  E.ultima = {txt, cfg: E.cfg, feitos: E.feitos}; E.cfg = r.cfg; E.feitos = r.feitos; if (M.passado) E.passado = M.passado;
  calcula(); salva(); fecha();
  if (prova) { semSel = -1; vista = 'caminho'; veioDe = de; }
  pinta(); if (prova) scrollTo(0, 0); marcaEnvio();
  avisa('Plano refeito.', 'Desfazer', desfaz);
}
let veioDe = null;
function desfaz() { if (!E.ultima) return; const de = trilhoDe(pl); E.cfg = E.ultima.cfg; E.feitos = E.ultima.feitos; E.ultima = null; calcula(); salva(); fecha(); if (vista === 'caminho') veioDe = de; pinta(); marcaEnvio(); avisa('Voltou como estava.'); }
function folhaApaga() { abreFolha(`<div class="f-corpo">${topoFolha('Apagar tudo?')}<p>O plano, o que você marcou e a ligação com o relógio saem deste aparelho. Não dá pra desfazer.</p><button class="cheio largo" data-a="apagamesmo">Apagar</button><button class="texto" data-a="fecha" style="display:block;margin:6px auto 0">Voltar</button></div>`); }

/* ---------- como foi feito ---------- */
const topoSimples = t => `<button class="volta" data-v="caminho" aria-label="Voltar">${VOLTA}</button><header class="campo quiz passo-topo" style="padding-top:max(54px,calc(env(safe-area-inset-top) + 36px))"><h1>${t}</h1></header>`;
function vFeito() {
  return topoSimples('Quem fez foi o Claude') + `<section class="papel"><p>Um amigo pediu, pelo celular, um plano de corrida que mudasse junto com a semana. O Claude escreveu o app inteiro: a conta dos treinos, as telas, a ligação com o relógio e os testes.</p>
  <h2>A conta</h2><p>Os ritmos saem das fórmulas de Daniels e Gilbert, a partir de um tempo seu. O longão cresce no máximo 10% por vez, e o app avisa quando o prazo não dá pra isso. Uma semana em cada quatro é leve. A maratona ganha três semanas de descanso.</p>
  <h2>A conferência</h2><p>@@CONFERE@@</p>
  <h2>A sua frase</h2><p>O que você escreve em Mudar o plano é lido aqui no aparelho, na hora. Não vai pra servidor nenhum, e funciona sem internet.</p>
  <h2>De onde vem</h2><ul class="linhas"><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12421110/" target="_blank" rel="noopener"><span><b>O limite de 10%</b><small>5.205 corredores. Passar disso no maior treino do mês veio com 64% mais lesões.</small></span>${SETA}</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8506252/" target="_blank" rel="noopener"><span><b>As três semanas de descanso</b><small>158 mil maratonistas. Na mediana, 5 min 32 s mais rápidos do que com descanso mínimo.</small></span>${SETA}</a></li><li><a href="https://link.springer.com/article/10.1007/s40279-024-02137-7" target="_blank" rel="noopener"><span><b>Quase tudo leve</b><small>119 mil maratonistas. Os mais rápidos correm mais, e a maior parte devagar.</small></span>${SETA}</a></li></ul>
  <p class="mudo">Este app não é médico nem treinador. Dor que não passa, tontura ou aperto no peito é pra procurar um.</p></section>`;
}
