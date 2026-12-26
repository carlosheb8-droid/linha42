/* treinos.js: a biblioteca de treinos na tela, e de onde vem cada regra do plano */
const GRUPO_L = [['Firme', ['blocos', 'minutos', 'continuo', 'progressivo', 'mistura']], ['Rápido', ['curtos', 'tiros', 'quilometros', 'tres', 'fartlek', 'escada', 'duzentos']], ['No ritmo da prova', ['ritmo', 'meia', 'dez', 'alternado']], ['No longão', ['longofim', 'longoblocos']], ['Leve', ['retas', 'regenera']], ['Se você gosta', ['subida']]];
const classeL = () => classe(pl.alvo.km), origD = d => pl.dias[d]?.orig || pl.dias[d];
/* cabe nesta pessoa e nesta prova? */
const serveL = (id, d) => {
  const t = LIVRO[id], cl = classeL(), o = origD(d); if (!o || t.min > doDia(d, pl).vol || id === 'ritmo' && cl !== 'm') return false;
  if (t.longo) return o.tipo === 'longo' && /[mh]/.test(cl) && o.km >= 8 && (id !== 'longoblocos' || !!comoFica(id, d).passos[1]?.x);
  /* pouco volume: os tiros compridos encolhem até virar o de 400 m, e aí não vale mostrar duas vezes */
  const falta = {tiros: .6, quilometros: .8}[id]; return !falta || doLivro(id, doDia(d, pl)).dist >= falta;
};
/* como o treino da biblioteca ficaria neste dia, no tamanho desta pessoa */
const comoFica = (id, d) => { const o = origD(d), onde = pl.dias[d].onde; return ajusta(o, {livro: id, ...(onde && {onde})}, pl.r, classeL(), doDia(d, pl)); };
/* os que mais combinam com o dia: a mesma família de trabalho que o plano usa naquela fase */
function combinam(d) {
  const o = origD(d), w = pl.semanas.find(w => d >= w.seg && d <= w.dom), R = RODA[classeL()], agoraT = titulo(pl.dias[d]) + (pl.dias[d].sub || '');
  const l = o.tipo === 'longo' ? ['longofim', 'longoblocos'] : !ehForte(o) ? ['retas', 'regenera', 'fartlek'] : w?.fase === 'especifico' ? [...(R.comLongo ? [...R.especifico, ...R.comLongo] : R.especifico), 'alternado'] : R[w?.fase] || RODA.base, r = [], ja = new Set([agoraT]);
  const atual = E.cfg.ajustes?.[d]?.livro || o.lv;
  for (const id of l) { if (r.length === 3) break; if (id === atual || r.some(x => x.id === id) || !serveL(id, d)) continue; const x = comoFica(id, d), t = titulo(x) + (x.sub || ''); if (!ja.has(t)) { ja.add(t); r.push({id, x}); } }
  return r;
}
const linhaL = (id, x, sim) => { const t = LIVRO[id]; return `<li><button role="radio" aria-checked="${sim}" data-a="aj" data-k="livro" data-x="${id}"><span><b>${esc(t.longo ? t.nome : titulo(x))}</b><small>${esc(t.longo ? maiuscula(resumo(x).sub) : maiuscula(t.pra) + '.')}</small></span><span class="fim">${sim ? 'no dia' : comHora(minT(x))}</span></button></li>`; };
/* dentro do Ajustar: três que combinam, e o resto a um toque */
function blocoTroca(d) {
  const a = E.cfg.ajustes?.[d] || {}, l = combinam(d);
  if (!T.todos) return `<div class="gr">${l.length ? `<p id="tr-h">Trocar por</p><ul class="linhas troca" role="radiogroup" aria-labelledby="tr-h">${l.map(({id, x}) => linhaL(id, x, a.livro === id)).join('')}</ul>` : ''}<button class="texto" data-a="livros">${l.length ? 'Ver todos os treinos' : 'Trocar por outro treino'}</button></div>`;
  return GRUPO_L.map(([g, ids]) => { const m = ids.filter(id => serveL(id, d)); return m.length ? `<div class="gr"><p>${g}</p><ul class="linhas troca" role="radiogroup" aria-label="${g}">${m.map(id => linhaL(id, comoFica(id, d), a.livro === id)).join('')}</ul></div>` : ''; }).join('');
}

/* ---------- a página da biblioteca ---------- */
/* em que dia cada um entraria: o longão no próximo longão, o leve no próximo leve, o resto no próximo treino forte */
function diaDoLivro(id) {
  const t = LIVRO[id], leveL = id === 'retas' || id === 'regenera', l = Object.values(pl.dias).filter(x => x.data >= hoje && vivoEm(x.data) && !E.feitos[x.data]).sort((a, b) => a.data < b.data ? -1 : 1), o = x => x.orig || x;
  const x = t.longo ? l.find(x => o(x).tipo === 'longo' && o(x).km >= 8) : leveL ? l.find(x => o(x).tipo === 'leve') : l.find(x => ehForte(o(x)) && o(x).tipo !== 'teste') || l.find(x => o(x).tipo === 'leve'); return x?.data;
}
const passosH = x => `<ol class="passos">${passosDe(x).map(([a, b, c]) => `<li class="${c ? 'f' : ''}"><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}</li>`).join('')}</ol>`;
function vLivro() {
  const n = GRUPO_L.reduce((a, [, l]) => a + l.length, 0);
  return `<button class="volta" data-a="volta" aria-label="Voltar">${VOLTA}</button><header class="campo quiz passo-topo pag"><h1>Treinos</h1><p class="sub">Os clássicos de meia e maratona, já no tamanho do seu volume${pl.r ? ' e no seu ritmo' : ''}.</p></header><section class="papel">${GRUPO_L.map(([g, ids]) => {
    const l = ids.map(id => [id, diaDoLivro(id)]).filter(([id, d]) => d && serveL(id, d)); if (!l.length) return '';
    return `<h2>${g}</h2><div class="dobras">${l.map(([id, d]) => { const x = comoFica(id, d), t = LIVRO[id], ja = JSON.stringify(x.passos) === JSON.stringify(pl.dias[d].passos), q = quando(d), dq = /^(hoje|amanhã)$/.test(q) ? q : emDiaF(d); return dobraH('l-' + id, t.nome, t.longo ? maiuscula(resumo(x).sub) : `${esc(titulo(x))}, ${comHora(minT(x))}`, `${x.passos.length > 1 ? perfil(x) : ''}${passosH(x)}<p>${maiuscula(t.pra)}.</p>${ja ? `<p class="mudo">É o treino de ${q}.</p>` : `<button class="vazio largo" data-a="poe" data-x="${id}" data-d="${d}">Fazer ${dq}</button>`}`); }).join('')}</div>`;
  }).join('')}<p class="mudo">Pôr um treino daqui no plano troca o que estava naquele dia, e dá pra desfazer. O que cansa mais ou menos continua na conta do app.</p></section>`;
}
function poeDoLivro(b) {
  const id = b.dataset.x, d = b.dataset.d; guardaAntes(`${LIVRO[id].nome} ${/^(hoje|amanhã)$/.test(quando(d)) ? quando(d) : emDiaF(d)}`, E.cfg, E.feitos);
  E.cfg.ajustes = {...E.cfg.ajustes, [d]: somaAjuste(E.cfg.ajustes?.[d], {livro: id})}; E.ultima.pos.cfg = copia(E.cfg);
  calcula(); salva(); marcaEnvio(); pilha = []; dia = d; vista = 'hoje'; pinta(); scrollTo(0, 0); avisa(`Pronto. ${maiuscula(quando(d))} agora tem ${minusc(titulo(pl.dias[d]))}.`);
}

/* ---------- de onde vem o plano ---------- */
const PMC = n => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${n}/`, PUBMED = n => `https://pubmed.ncbi.nlm.nih.gov/${n}/`;
/* [o que o plano faz, a frase curta do lado, o que isso muda nele, os estudos] */
function regrasC() {
  const S = pl.semanas.filter(w => !/^(anda|fora)$/.test(w.fase)).flatMap(w => w.ses).filter(x => x.tipo !== 'prova'), T1 = S.reduce((a, x) => a + tempoT(x.passos, pl.r), 0), F1 = S.reduce((a, x) => a + duroS(x.passos, pl.r), 0), facil = T1 ? Math.round(100 - 100 * F1 / T1) : 0, L = pl.maiorLongo, m = classeL() === 'm', h = classeL() === 'h', pas = Math.round((pl.passo - 1) * 100);
  return [
    ['Quase tudo é leve', facil ? `${facil}% do tempo, no seu plano` : 'Dá pra conversar', [`O resto é treino forte: um por semana, dois pra quem corre cinco dias ou mais, e nunca em dias seguidos.`, 'Em 119 mil maratonistas, quem corre mais rápido corre mais, e quase tudo a mais é leve. Pra quem não é atleta, muito leve, um pouco de firme e pouco tiro foi a mistura que mais rendeu.'], [['119 mil maratonistas, 2024', 'https://openrepository.aut.ac.nz/items/54cba16f-a942-47e5-9e58-05f63c89cf9f'], ['Revisão com atletas e amadores, 2025', 'https://air.unimi.it/handle/2434/1140755']]],
    ['O treino forte tem dose', 'Sai do seu volume, não da vontade', ['Firme soma perto de 10% dos km da semana. Tiro, perto de 8%. São os limites que Jack Daniels, doutor em fisiologia do exercício, usa há décadas com corredor de todo nível.', 'O firme em blocos, com pausa curta, deixa somar mais tempo no ritmo e recuperar mais rápido do que ir até o limite.'], [['Os limites de Daniels', 'https://cdbaca.github.io/ssg/reading-daniels-running-formula-chapter-4.html'], ['Firme controlado, com a Universidade de Wisconsin em La Crosse, 2023', PMC(10000870)]]],
    ['O longão sobe devagar', `No máximo ${pas}% por vez`, [pas > 10 ? `O seguro é 10% acima do maior dos últimos 30 dias. O seu prazo é curto, e o plano precisou de ${pas}%. Dá, com mais risco: dor que não passa é sinal pra segurar.` : 'A conta é sobre a sua maior corrida dos últimos 30 dias, não sobre a semana passada.', 'Foram 5.205 corredores acompanhados. Passar de 10% veio com 64% mais lesões. Dobrar a distância, com 128%.'], [['5.205 corredores, 2025', PMC(12421110)]]],
    ...(m || h ? [['O longão chega grande', `O seu vai até ${num(L)} km`, [m ? `Entre 441 maratonistas, quem não passou de 25 km no maior treino chegou uns 13 minutos depois de quem fez de 30 a 35.${L < 25 ? ' No seu caso, quem manda é o prazo ou o tempo em pé: acima de 3h30 o treino cobra mais do que devolve.' : ''}` : `Entre 556 corredores de meia, quem passou de 21 km no maior treino chegou uns 4 minutos antes.${L < 18 ? ' No seu caso, o prazo e o volume de hoje param ele antes, e tá tudo bem.' : ''}`, m ? 'Uma semana o longão é grande e leve. Na outra ele encurta e leva o ritmo da prova dentro.' : 'Ele cresce até onde o seu volume segura, em duas horas e meia no máximo.'], [['Erasmus, de Roterdã, 2020', PMC(7496388)], ['Revisão de 85 estudos, 2020', PUBMED(31704026)]]],
      ['Antes da prova, descanso', m ? 'Três semanas' : 'Duas semanas', ['O volume cai até menos da metade. O ritmo fica, em dose pequena.', m ? 'Em 158 mil maratonistas, quem descansou três semanas de verdade terminou, na mediana, 5 min 32 s mais rápido do que quem quase não descansou.' : 'Juntando os estudos, cortar de 41% a 60% do volume por duas semanas foi o que mais rendeu.'], [...(m ? [['158 mil maratonistas, 2021', PMC(8506252)]] : []), ['Revisão sobre descanso, 2007', PUBMED(17762369)]]]] : []),
    ['Ladeira só se você pedir', 'No plano rende igual ou mais', ['Num estudo da South Dakota State University, tiro no plano melhorou mais do que tiro na subida. E é mais fácil de fazer: não precisa achar a rua certa.', 'Se você gosta, pede pro treinador ou escolhe em Do seu jeito. Ela entra.'], [['South Dakota State University, 2013', PUBMED(22996027)]]],
    ['Força, duas vezes por semana', 'Quinze minutos em casa', ['Carga pesada e salto fazem gastar menos no mesmo ritmo. Na USP, oito semanas de musculação pesada melhoraram o fim dos 10 km. Quem tem academia ganha mais lá.', 'A rotina daqui é leve. Ensina o movimento, mas não promete menos lesão: entre corredores da maratona de Nova York, uma parecida deu 7,1% de lesão contra 7,3%.'], [['USP, 2015', 'https://jornal.usp.br/?p=722787'], ['Revisão sobre força, 2024', 'https://link.springer.com/article/10.1007/s40279-023-01978-y'], ['Maratona de Nova York, 2020', PUBMED(31642726)]]],
    ['Joelho reclamou? Passo mais curto', 'No mesmo ritmo', ['De 5% a 10% mais passos por minuto tira carga do joelho e do quadril. Conta as pisadas de um pé em 30 segundos, soma de duas a quatro, e segue assim.'], [['Universidade de Wisconsin, 2011', PMC('3022995')]]],
    ...(m || h ? [['Comer correndo', 'De 75 min pra cima', ['Perto de 60 g de carboidrato por hora, o que dá uns dois géis. Passando de duas horas e meia, dá pra chegar a 90, se o estômago treinou antes.'], [['Revisão sobre carboidrato no esporte, 2014', PUBMED(24791914)]]]] : [])
  ];
}
function vCiencia() {
  return `<button class="volta" data-a="volta" aria-label="Voltar">${VOLTA}</button><header class="campo quiz passo-topo pag"><h1>Por que o plano é assim</h1><p class="sub">O que ele faz, e o estudo por trás de cada regra.</p></header><section class="papel"><div class="dobras">${regrasC().map(([t, s, ps, l], i) => dobraH('c-' + i, t, esc(s), `${ps.map(p => `<p>${esc(p)}</p>`).join('')}<ul class="fontes">${l.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul>`, !i)).join('')}</div>
  <h2>O que nenhum estudo diz</h2><p>Se vai funcionar em você. Eles olham milhares de pessoas e mostram a tendência, não a garantia. Por isso o plano muda com o que você corre e com o que você conta.</p><p class="mudo">Nada aqui substitui médico, fisioterapeuta ou treinador. Dor que muda a passada, tontura ou aperto no peito é pra parar e procurar um.</p></section>`;
}
const ACOES_T = {livros: () => { T.todos = true; pintaTreino(); }, poe: poeDoLivro, abrelivro: () => abrePag('livro'), abreciencia: () => abrePag('ciencia')};
