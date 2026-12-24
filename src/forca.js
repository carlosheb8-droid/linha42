/* forca.js: força e aquecimento. O boneco mostra o movimento, e o plano da pessoa diz em que dia cabe */
const FORCA = 'linha42-forca';

/* ---------- o boneco ----------
   Osso não estica, e joelho e cotovelo só dobram pro lado certo. Cada movimento diz onde estão o quadril, os pés e as mãos
   em cada momento (t vai de 0, o começo, a 1, o fim), e o resto sai da conta. Ele olha pra direita, então a perna de cá é a direita */
const OSSO = {tronco: 34, coxa: 29, canela: 28, braco: 19, ante: 18, pe: 12, nuca: 19.5, cabeca: 9.8}, CHAO = 145;
const pontaB = (p, a, n) => [p[0] + Math.cos(a * Math.PI / 180) * n, p[1] - Math.sin(a * Math.PI / 180) * n], entreP = (a, b, t) => a.map((v, i) => mis(v, b[i], t)), rumoB = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]) * 180 / Math.PI;
/* duas pontas e dois ossos: acha a dobra do meio. lado 1 é joelho, -1 é cotovelo */
function dobraO(p, q, a, b, lado) {
  let dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || .01, e = q; const max = (a + b) * .99995;
  if (d > max) { e = [p[0] + dx / d * max, p[1] + dy / d * max]; d = max; dx = e[0] - p[0]; dy = e[1] - p[1]; }
  const k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)) * lado;
  return [[p[0] + dx / d * k + dy / d * h, p[1] + dy / d * k - dx / d * h], e];
}
const troncoB = (H, a, nuca = 0) => { const S = pontaB(H, a, OSSO.tronco); return {H, S, c: pontaB(S, a + nuca, OSSO.nuca)}; };
/* perna com o pé num lugar certo, perna solta no ar, e perna reta vista de frente, com o pé apontado pra quem olha */
const pernaEm = (H, A, pe = 0) => { const [K, e] = dobraO(H, A, OSSO.coxa, OSSO.canela, 1); return [H, K, e, pontaB(e, pe, OSSO.pe)]; };
const pernaSolta = (H, coxa, canela, pe = canela + 90) => { const K = pontaB(H, coxa, OSSO.coxa), A = pontaB(K, canela, OSSO.canela); return [H, K, A, pontaB(A, pe, OSSO.pe)]; };
const pernaReta = (H, a) => [H, pontaB(H, a, OSSO.coxa), pontaB(H, a, OSSO.coxa + OSSO.canela)];
const maoEm = (S, M, lado = -1) => { const [C, e] = dobraO(S, M, OSSO.braco, OSSO.ante, lado); return [S, C, e]; }, bracoB = (S, a, b) => { const C = pontaB(S, a, OSSO.braco); return [S, C, pontaB(C, b, OSSO.ante)]; };
/* o que fica parado em volta: degrau, parede, poste */
const degrauB = (x, l, y) => `<path d="M${x} 150V${y}h${l}V150z"/>`, paredeB = '<path d="M132 150V12h9v138z"/>';
/* a ponta do pé fica no degrau e o calcanhar sobe e desce. a perna que descansa dobra a partir do mesmo joelho */
function panturrilhaB(t, reta) {
  const T = [104, 131], f = mis(-22, reta ? 50 : 47, t), A = pontaB(T, 180 - f, OSSO.pe), H = [mis(reta ? 96 : 90, reta ? 101 : 94, t), A[1] - (reta ? 56.6 : 50.5)], c = troncoB(H, reta ? 88 : 84, -4), p = pernaEm(H, A), K = p[1], L = pontaB(K, reta ? 203 : 197, OSSO.canela);
  return {...c, p: [[H, K, L, pontaB(L, reta ? 293 : 287, OSSO.pe)], [H, K, p[2], T]], b: [maoEm(c.S, [128, reta ? 50 : 53])], f: degrauB(97, 40, 136) + paredeB};
}
/* sobe um joelho, põe no chão, sobe o outro */
const trocaPe = t => [Math.max(0, 1 - 2 * t), Math.max(0, 2 * t - 1)], bracosCorre = (S, t) => [bracoB(S, mis(-128, -55, t), mis(-45, 42, t)), bracoB(S, mis(-55, -128, t), mis(42, -45, t))];
const POSE = {
  chega: () => { const H = [100, 88.3], c = troncoB(H, 90), S = c.S; return {...c, p: [pernaReta(H, -101), pernaReta(H, -79)], b: [bracoB([S[0] - 4, S[1] + 1], 128, 112), bracoB([S[0] + 4, S[1] + 1], 52, 68)]}; },
  corre: () => { const H = [96, 84], c = troncoB(H, 77, 4); return {...c, p: [pernaSolta(H, -118, -186), pernaSolta(H, -22, -84)], b: [bracoB(c.S, -52, 28), bracoB(c.S, -142, -58)]}; },
  agacha: t => { const H = entreP([95, 88.3], [76, 115.5], t), c = troncoB(H, mis(89, 50, t), mis(-4, 8, t)); return {...c, p: [pernaEm(H, [94, CHAO])], b: [bracoB(c.S, mis(-86, -4, t), mis(-76, 6, t))]}; },
  avanco: t => { const H = entreP([116, 88.3], [90, 116], t), c = troncoB(H, mis(89, 85, t), -4), A = entreP([116, CHAO], [56.6, 136.8], t); A[1] -= Math.sin(t * Math.PI) * 9; return {...c, p: [pernaEm(H, A, mis(0, -43, Math.min(1, t * 1.6))), pernaEm(H, [116, CHAO])], b: [maoEm(c.S, [H[0] + 5, H[1] - 7])]}; },
  ponte: t => { const S = [60, 142.5], H = pontaB(S, mis(0, 24.5, t), OSSO.tronco), p = pernaEm(H, [126, CHAO]), a = rumoB(H, p[1]); return {H, S, c: [40.5, 140.2], p: [pernaSolta(H, a, a, a + 84), p], b: [[S, [78, 146], [96, 146]]]}; },
  pantu: t => panturrilhaB(t, true),
  soleo: t => panturrilhaB(t, false),
  prancha: t => { const S = [137, 126.5], a = mis(-8.4, -4.6, t), H = pontaB(S, 180 - a, OSSO.tronco), A = entreP([50.8, 137.4], pontaB(H, 184.6, 57), t); return {H, S, c: pontaB(S, mis(6, 2, t), OSSO.nuca), p: [pernaEm(H, A, mis(-33, -62, t))], b: [[S, [137, 146], [154.5, 146]]]}; },
  lateral: t => { const S = entreP([126.8, 127.4], [134, 126], t), H = entreP([96.6, 142.2], [100.6, 132.9], t); return {H, S, c: pontaB(S, mis(30, 14, t), OSSO.nuca), p: [pernaReta(H, rumoB(H, [44.5, CHAO]))], b: [[S, [134, 146], [146, 146]], bracoB(S, mis(204, 94, t), mis(204, 92, t))]}; },
  toque: t => { const H = entreP([99, 88.4], [87, 96], t), c = troncoB(H, mis(89, -16, t), mis(-3, 10, t)); return {...c, p: [pernaSolta(H, mis(-97, -196, t), mis(-130, -196, t), mis(-28, -106, t)), pernaEm(H, [98, CHAO])], b: [bracoB(c.S, mis(-86, -90, t), mis(-76, -88, t))]}; },
  sobe: t => { const H = entreP([90, 89], [120, 66.4], t), c = troncoB(H, mis(80, 88, t), -4), A = entreP([84, CHAO], [142, 109], t); A[1] -= Math.sin(t * Math.PI) * 13; return {...c, p: [pernaEm(H, A, mis(0, -6, t)), pernaEm(H, [122, 123])], b: [bracoB(c.S, mis(-50, -133, t), mis(35, -62, t)), bracoB(c.S, mis(-122, -55, t), mis(-42, 40, t))], f: degrauB(110, 56, 128)}; },
  abre: t => { const H = [98, 142.5], S = [132, 141]; return {H, S, c: [151, 132], p: [pernaReta(H, 182.2), pernaReta(H, mis(180.5, 141, t))], b: [[S, [150, 146], [168, 146]], [S, [121, 127], [111, 145]]]}; },
  balanco: t => { const H = [100, 88.3], c = troncoB(H, mis(86, 95, t)); return {...c, p: [pernaEm(H, [100, CHAO]), pernaSolta(H, mis(-107, -32, t), mis(-132, -34, t), mis(-30, 56, t))], b: [maoEm(c.S, [66, 66], 1), bracoB(c.S, mis(-60, -118, t), mis(-20, -72, t))], f: '<path d="M60 150V34h7v116z"/>'}; },
  passada: t => { const H = entreP([60, 88.3], [95.7, 116], t), c = troncoB(H, mis(89, 86, t), -4), A = entreP([59.3, CHAO], [121.7, CHAO], t); A[1] -= Math.sin(t * Math.PI) * 14; return {...c, p: [pernaEm(H, entreP([59.3, CHAO], [62.5, 136.8], t), mis(0, -43, t)), pernaEm(H, A)], b: [maoEm(c.S, [H[0] + 5, H[1] - 7])]}; },
  joelho: t => { const H = [98, 86.5], c = troncoB(H, 86); return {...c, p: trocaPe(t).map(u => pernaEm(H, [mis(97, 123.5, u), mis(142.5, 111, u) - Math.sin(u * Math.PI) * 4], mis(-14, -6, u))), b: bracosCorre(c.S, t)}; },
  calcanhar: t => { const H = [98, 87.5], c = troncoB(H, 85); return {...c, p: trocaPe(t).map(u => u ? pernaSolta(H, mis(-88, -92, u), mis(-93, -238, u), mis(-93, -238, u) + 100) : pernaEm(H, [97, 143], -10)), b: bracosCorre(c.S, t)}; }
};
/* a pose vira traço. onde um braço ou uma perna passa na frente do corpo, um fio da cor do fundo separa os dois */
const riscoB = l => l ? 'M' + l.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') : '', saiDe = (l, n) => { const [a, b] = l, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [entreP(a, b, n / d), ...l.slice(1)]; };
function tracosB(q, t, troca) {
  const P = POSE[q](t), dois = l => l.length > 1 ? troca ? [l[1], l[0]] : l : [null, l[0]], [pl, pc] = dois(P.p), [bl, bc] = dois(P.b);
  return {d: [riscoB(bl), riscoB(pl), riscoB([P.H, P.S]), riscoB(saiDe(pc, 11)), riscoB(pc), riscoB(saiDe(bc, 9)), riscoB(bc)], c: P.c, f: P.f || ''};
}
const CAMADA = ['b-mao', 'b-pe', 'b-tr', 'b-pe b-fio', 'b-pe', 'b-mao b-fio', 'b-mao'];
function bonecoSVG(q, {t = 1, vira = false, anda = false, fica = false} = {}) {
  const um = (t, c = '') => { const o = tracosB(q, t); return `<g class="corpo-b${c}">${o.d.map((d, i) => `<path class="${CAMADA[i]}" d="${d}"/>`).join('')}<circle cx="${o.c[0].toFixed(1)}" cy="${o.c[1].toFixed(1)}" r="${OSSO.cabeca}"/></g>`; };
  return `<svg class="boneco" viewBox="20 0 160 160" ${anda ? `data-bo="${q}"${fica ? ' data-fica="1"' : ''}` : ''} aria-hidden="true"><g${vira ? ' transform="translate(200 0) scale(-1 1)"' : ''}>${parado && t === 1 ? um(0, ' antes-b') : ''}${um(anda && !parado && !fica ? 0 : t)}<g class="em-volta">${POSE[q](0).f || ''}<path d="M-400 150H600v5H-400z"/></g></g></svg>`;
}
/* em que ponto do movimento ele está. quem segura a posição sobe, fica e desce */
function faseB(q, ms, fica) {
  const x = EXERC[q], c = (x.seg / (x.rep || 1)) * 1000, onda = u => .5 - .5 * Math.cos(Math.PI * 2 * u);
  if (fica) return [1 - .05 * onda(ms / 3800 % 1), false];
  if (!x.rep) { const s = ms / 1000 % 6, sobe = u => .5 - .5 * Math.cos(Math.PI * lim(u, 0, 1)); return [s < 1.2 ? sobe(s / 1.2) : s < 4.4 ? 1 : 1 - sobe((s - 4.4) / 1), false]; }
  return [onda(ms % c / c), !!x.alterna && Math.floor(ms / c) % 2 === 1];
}
let quadroB = 0;
function mexeBonecos() {
  cancelAnimationFrame(quadroB); if (parado) return; const t0 = performance.now();
  const passo = t => {
    let tem = false;
    for (const s of $$('.boneco[data-bo]')) {
      const r = s.getBoundingClientRect(); tem = true; if (s.dataset.pausa || r.bottom < 0 || r.top > innerHeight) continue;
      const q = s.dataset.bo, o = tracosB(q, ...faseB(q, t - (+s.dataset.de || t0), s.dataset.fica)), l = s.querySelectorAll('.corpo-b>path'), c = s.querySelector('circle');
      o.d.forEach((d, i) => l[i].setAttribute('d', d)); c.setAttribute('cx', o.c[0].toFixed(1)); c.setAttribute('cy', o.c[1].toFixed(1));
    }
    if (tem) quadroB = requestAnimationFrame(passo);
  };
  quadroB = requestAnimationFrame(passo);
}

/* ---------- os exercícios ----------
   seg é quanto dura cada vez, e rep quantas repetições cabem nela: é daí que sai o passo do boneco */
const EXERC = {
  agacha: {nome: 'Agachamento', seg: 40, rep: 12, como: 'Senta pra trás, como numa cadeira baixa, até a coxa ficar deitada. Sobe empurrando o chão.', erro: 'Tirar o calcanhar do chão. Se ele sair, desce menos.'},
  ponte: {nome: 'Ponte de uma perna', seg: 30, rep: 10, lado: 'perna', como: 'Um pé no chão e a outra perna esticada. Sobe o quadril até ombro, quadril e joelho ficarem em linha.', erro: 'Empurrar com a lombar. A força sai da nádega.'},
  pantu: {nome: 'Panturrilha reta', seg: 30, rep: 12, lado: 'perna', como: 'Meio pé num degrau, joelho esticado. Sobe até a ponta e desce até o calcanhar passar do degrau.', erro: 'Descer solto. A descida leva o dobro da subida.'},
  prancha: {nome: 'Prancha', seg: 40, como: 'Antebraço no chão, cotovelo embaixo do ombro, corpo reto até o calcanhar. Respira normal.', erro: 'Deixar o quadril cair. Se cair, apoia os joelhos e continua.'},
  toque: {nome: 'Equilíbrio com toque', seg: 30, rep: 8, lado: 'perna', como: 'Num pé só, inclina o tronco e leva a mão até perto do chão. A perna de trás sobe junto.', erro: 'Girar o quadril pra fora. Se balançar muito, toca na canela.'},
  avanco: {nome: 'Avanço', seg: 30, rep: 8, lado: 'perna', como: 'Um passo pra trás e desce até o joelho quase encostar no chão. Volta com a força da perna da frente.', erro: 'Passo curto, que joga o joelho da frente muito além do pé.'},
  sobe: {nome: 'Subida no banco', seg: 30, rep: 10, lado: 'perna', como: 'Pé inteiro num banco firme ou degrau alto. Sobe só com essa perna e desce devagar.', erro: 'Pegar impulso com o pé de baixo.'},
  soleo: {nome: 'Panturrilha dobrada', seg: 30, rep: 12, lado: 'perna', como: 'No degrau, com o joelho dobrado do começo ao fim. É a parte da panturrilha que mais segura a corrida.', erro: 'Esticar o joelho na hora de subir.'},
  lateral: {nome: 'Prancha lateral', seg: 30, lado: 'lado', como: 'De lado, cotovelo embaixo do ombro. Tira o quadril do chão até o corpo ficar reto.', erro: 'Jogar o quadril pra trás. Se pesar, apoia o joelho de baixo.'},
  abre: {nome: 'Perna de lado', seg: 30, rep: 12, lado: 'perna', como: 'De lado no chão, sobe a perna de cima esticada, com o pé apontado pra frente.', erro: 'Virar o pé pro teto. Aí quem trabalha é a coxa, não o quadril.'},
  balanco: {nome: 'Balanço de perna', seg: 30, rep: 15, lado: 'perna', como: 'Segura num poste e balança a perna solta, pra frente e pra trás, subindo um pouco mais a cada vez.', erro: 'Jogar o tronco junto. Só a perna mexe.'},
  passada: {nome: 'Avanço andando', seg: 60, rep: 15, alterna: true, como: 'Passo largo pra frente, desce, levanta e troca de perna.', erro: 'Pressa. Aqui é pra abrir o quadril, não pra cansar.'},
  joelho: {nome: 'Joelho alto', seg: 60, rep: 50, como: 'No lugar, sobe o joelho até a altura do quadril e pisa com a frente do pé.', erro: 'Cair pra trás. O peito fica em cima do quadril.'},
  calcanhar: {nome: 'Calcanhar no bumbum', seg: 60, rep: 60, como: 'No lugar, leva o calcanhar até o bumbum, com o joelho apontado pro chão.', erro: 'Pisar pesado. O pé mal encosta e já sobe.'}
};
const ROTINA = {
  a: {nome: 'Rotina A', l: ['agacha', 'ponte', 'pantu', 'prancha', 'toque'], voltas: 2, desc: 25, meio: 60},
  b: {nome: 'Rotina B', l: ['avanco', 'sobe', 'soleo', 'lateral', 'abre'], voltas: 2, desc: 25, meio: 60},
  q: {nome: 'Aquecimento', l: ['balanco', 'passada', 'joelho', 'calcanhar'], voltas: 1, desc: 10, meio: 0}
};
/* a rotina vira uma fila: exercício, troca de lado, descanso */
function filaF(k) {
  const r = ROTINA[k], l = [];
  for (let v = 0; v < r.voltas; v++) r.l.forEach((q, i) => {
    const x = EXERC[q], e = v * r.l.length + i;
    if (x.lado) l.push({q, e, v, lado: 0, seg: x.seg}, {q, e, v, lado: 1, seg: 6, pausa: 'troca'}, {q, e, v, lado: 1, seg: x.seg}); else l.push({q, e, v, seg: x.seg});
    const u = i === r.l.length - 1; if (!u || v < r.voltas - 1) l.push({q: r.l[(i + 1) % r.l.length], e: e + 1, v: u ? v + 1 : v, seg: u ? r.meio : r.desc, pausa: u ? 'volta' : 'desc'});
  });
  return l;
}
const minF = k => Math.round(filaF(k).reduce((a, p) => a + p.seg, 0) / 60), dizLado = p => p.lado == null ? '' : EXERC[p.q].lado === 'lado' ? ['lado esquerdo', 'lado direito'][p.lado] : ['perna direita', 'perna esquerda'][p.lado];
const serieF = (q, voltas) => { const x = EXERC[q]; return `${voltas > 1 ? `${voltas} × ` : ''}${x.rep && voltas > 1 ? x.rep : x.seg + ' s'}${x.lado ? x.lado === 'lado' ? ' de cada lado' : ' cada perna' : ''}`; };

/* ---------- em que dia cabe ----------
   nunca na véspera de longão, prova ou treino forte, nunca no dia do longão. de preferência longe dos dois lados */
const feitasF = () => le(FORCA, {}).d || {}, semF = seg => Object.keys(feitasF()).filter(d => d >= seg && d <= mais(seg, 6)).sort();
const vivoEm = d => { const x = pl.dias[d]; return x && !x.foi && !x.perdeu && !furou(d) ? x : null; }, pesaD = d => { const x = vivoEm(d); return !!x && (ehForte(x) || x.tipo === 'longo'); };
function cabeF(d) {
  const x = vivoEm(d), w = pl.semanas[dentro(d)], f = (E.cfg.fora || []).find(q => d >= q.de && d <= q.ate);
  if (!w || d < E.cfg.inicio || f && f.motivo !== 'viagem' || w.fase === 'prova' && w.modo === 'valendo') return false;
  /* depois de prova valendo, a perna descansa primeiro */
  if (pl.provas.some(p => p.data <= d && entre(p.data, d) < (p.km > 30 ? 8 : p.km > 15 ? 4 : 2) && modoDa(p, pl.alvo) === 'valendo')) return false;
  return !pesaD(mais(d, 1)) && !(x && (x.tipo === 'longo' || x.tipo === 'prova' || x.tipo === 'teste'));
}
const daquiF = (d, s) => { for (let i = 1; i < 5; i++) if (pesaD(mais(d, i * s))) return i; return 5; };
function diasF(seg) {
  const ja = semF(seg), w = pl.semanas[dentro(seg)] || pl.semanas[dentro(mais(seg, 6))]; if (!w) return ja;
  const falta = (w.fase === 'polimento' ? 1 : 2) - ja.length, l = [];
  for (let i = 0; i < 7; i++) { const d = mais(seg, i); if (d >= hoje && !ja.includes(d) && cabeF(d)) l.push(d); }
  const nota = d => { const x = vivoEm(d); return Math.min(daquiF(d, 1), 3) * 2 + Math.min(daquiF(d, -1), 2) + (!x ? .5 : ehForte(x) ? -3 : 1); }, longe = (a, b) => Math.abs(entre(a, b)) > 1;
  let bom = [], n = -99;
  const livres = l.filter(d => ja.every(j => longe(d, j)));
  if (falta > 1) for (const a of livres) for (const b of livres) if (a < b && longe(a, b)) { const v = nota(a) + nota(b) + Math.min(entre(a, b), 3); if (v > n) { n = v; bom = [a, b]; } }
  if (falta > 0 && !bom.length && livres.length) bom = [livres.reduce((m, d) => nota(d) > nota(m) ? d : m)];
  return [...ja, ...bom].sort();
}
/* a rotina da vez: sempre a outra */
const vezF = (antes = '9999') => { const f = feitasF(), u = Object.keys(f).filter(d => d < antes).sort().pop(); return u && f[u] === 'a' ? 'b' : 'a'; };
/* que rotina cai em cada dia da semana */
function letrasF(seg) { const f = feitasF(), o = {}; let u = vezF(seg); for (const d of diasF(seg)) { o[d] = f[d] || u; u = o[d] === 'a' ? 'b' : 'a'; } return o; }
const proxPesa = d => { for (let i = 1; i < 6; i++) if (pesaD(mais(d, i))) return mais(d, i); return null; };

/* ---------- nas outras telas ---------- */
const balaF = (k, feita) => `<i class="bala${feita ? '' : ' vaga'}">${k.toUpperCase()}</i>`, emDiaF = d => /^(hoje|amanhã|ontem)$/.test(quando(d)) ? quando(d) : (dsem(d) > 4 ? 'no ' : 'na ') + DIAS[dsem(d)];
const linhaPlaca = (x, q, t, tit, sub) => `<li><button data-a="forca" data-x="${x}"><span class="placa mini-b">${bonecoSVG(q, {t})}</span><span><b>${tit}</b><small>${sub}</small></span>${SETA}</button></li>`;
/* em Hoje: só na folga ou no leve, e só quando cabe */
function linhaForca(d) {
  const f = feitasF()[d]; if (f) return linhaPlaca(f, ROTINA[f].l[0], .999, 'Força feita', `${ROTINA[f].nome}, ${minF(f)} min`);
  const x = vivoEm(d), seg = segunda(d), l = letrasF(seg), dias = Object.keys(l).filter(z => z >= hoje), k = l[d] || vezF(d), p = proxPesa(d);
  /* em dia de treino forte ela só aparece pra quem corre tantos dias que não sobra outro lugar */
  if (d < hoje || !cabeF(d) || x && !/leve|anda/.test(x.tipo) && !l[d] || semF(seg).length > 1 || !dias.length) return '';
  return linhaPlaca(k, ROTINA[k].l[0], .999, `Força, ${minF(k)} min`, l[d] ? `${ROTINA[k].nome}${x ? ', depois de correr' : ''}. ${p ? `Treino que pesa, só ${emDiaF(p)}.` : 'Não tem treino forte por perto.'}` : `Também cabe, mas ${emDiaF(dias[0])} é melhor.`);
}
/* antes de tiro, ritmo e subida */
const linhaAquece = x => linhaPlaca('q', 'joelho', .001, `Aquecimento, ${minF('q')} min`, `4 movimentos, depois ${x.passos[0]?.fase === 'aquece' ? `do trote de ${quanto(x.passos[0])}` : 'de um trote leve'}`);
function secaoForca() {
  const l = letrasF(segunda(hoje)), n = Object.keys(l);
  return `<h2>Além de correr</h2><ul class="linhas">${linhaPlaca(l[hoje] || vezF(), 'agacha', .999, 'Força', `${n.length ? `Nesta semana, ${lista(n.map(d => DIAS[dsem(d)]))}` : 'Nesta semana, melhor não'}. ${minF('a')} min`)}${linhaPlaca('q', 'joelho', .001, 'Aquecimento', `Antes de tiro e de ritmo. ${minF('q')} min`)}</ul>`;
}

/* ---------- a página ---------- */
let rotF = 'a';
/* o próximo dia de treino forte, pra dizer onde o aquecimento entra */
const proxForte = () => Object.values(pl.dias).filter(x => x.data >= hoje && FORTES.includes(x.tipo) && vivoEm(x.data) && !E.feitos[x.data]).sort((a, b) => a.data < b.data ? -1 : 1)[0];
/* cabe hoje? a resposta olha o treino de hoje, o de amanhã e o que já foi feito */
function porqueF(l) {
  const x = vivoEm(hoje), w = pl.semanas[dentro(hoje)], p = proxPesa(hoje), px = Object.keys(l).find(d => d > hoje), fica = px ? ` Fica pra ${DIAS[dsem(px)]}.` : '';
  if (hoje < E.cfg.inicio) return `Começa junto com o plano, ${emDiaF(E.cfg.inicio)}.`;
  if (w?.fase === 'prova' && w.modo === 'valendo') return 'Semana da prova não tem força. A perna chega descansada, e isto volta depois.';
  if (feitasF()[hoje]) return `Você já fez hoje.${px ? ` A próxima é ${emDiaF(px)}.` : ''}`;
  if (semF(segunda(hoje)).length > 1) return 'As duas desta semana já foram. Descansa delas até segunda.';
  if (pesaD(mais(hoje, 1))) return `Hoje não: amanhã tem ${oTreino(pl.dias[mais(hoje, 1)])}, e a perna precisa chegar inteira.${fica}`;
  if (!cabeF(hoje)) return x ? `Hoje a perna já trabalha com ${comArtigo(x)}.${fica}` : `Hoje é dia de recuperar.${fica}`;
  if (x && ehForte(x)) return `Hoje tem ${oTreino(x)}. ${l[hoje] ? 'Com tantos dias de corrida, juntar é o melhor: a' : 'Se quiser juntar, a'} força vem depois do treino, nunca antes.`;
  return l[hoje] ? `Hoje cabe${x ? ', depois de correr' : ''}. ${p ? `O próximo treino que pesa é só ${emDiaF(p)}.` : 'Não tem treino forte por perto.'}` : `Hoje também dá.${px ? ` O melhor desta semana é ${lista(Object.keys(l).filter(d => d > hoje).map(emDiaF))}.` : ''}`;
}
function vForca() {
  const seg = segunda(hoje), l = letrasF(seg), r = ROTINA[rotF], q = rotF === 'q', f = q && proxForte(), hj = feitasF()[hoje];
  return `<button class="volta" data-a="voltac" aria-label="Voltar">${VOLTA}</button><header class="campo quiz passo-topo pag"><h1>${q ? 'Aquecimento' : 'Força'}</h1><p class="sub">${q ? 'Quatro movimentos antes de tiro e de treino de ritmo. Entra depois do trote, com o corpo já quente.' : 'Perna mais forte gasta menos no mesmo ritmo. Duas vezes por semana, sem aparelho.'}</p>
  ${q ? '' : `${faixaSemana(seg)}<div class="dias-f" role="img" aria-label="Força nesta semana: ${esc(lista(Object.keys(l).map(d => `${DIAS[dsem(d)]}, rotina ${l[d].toUpperCase()}`)) || 'nenhum dia')}">${DIAC.map((_, i) => { const d = mais(seg, i), k = l[d]; return `<span>${k ? balaF(k, !!feitasF()[d]) : ''}</span>`; }).join('')}</div>`}</header>
  <section class="papel"><div class="fichas tres-f" role="radiogroup" aria-label="Rotina">${Object.entries(ROTINA).map(([k, x]) => `<button role="radio" aria-checked="${k === rotF}" data-a="fqual" data-x="${k}">${x.nome}</button>`).join('')}</div>
  <p>${q ? f ? `O próximo treino que pede isto é ${f.data === hoje ? 'o de hoje' : `o de ${quando(f.data)}`}: ${oTreino(f)}.` : 'Não tem treino forte pela frente no plano. Serve também antes de prova curta.' : porqueF(l)}</p><button class="cheio largo" data-a="fcomeca">Começar, ${minF(rotF)} min</button>
  <ol class="exerc">${r.l.map(k => { const x = EXERC[k]; return `<li><div class="placa">${bonecoSVG(k, {anda: true})}</div><div><h3>${x.nome}</h3><p class="qt">${serieF(k, r.voltas)}</p><p>${x.como}</p></div><p class="mudo erro-f"><b>Erro comum:</b> ${x.erro[0].toLowerCase() + x.erro.slice(1)}</p></li>`; }).join('')}</ol>
  ${q ? '<p>No fim, 2 ou 3 retas de 20 s acelerando solto, e começa o treino.</p>' : `<p>Ficou fácil? Primeiro desce mais devagar. Depois, põe uma mochila com livros nas costas.</p><p>Músculo ardendo é normal. Dor na articulação não é: pula esse exercício.</p>${hj ? '<button class="texto" data-a="fmarca">Desmarcar a de hoje</button>' : hoje >= E.cfg.inicio ? `<button class="texto" data-a="fmarca">Já fiz a rotina ${rotF.toUpperCase()} hoje</button>` : ''}`}</section>`;
}
function marcaF(k) { const g = le(FORCA, {}), d = {...g.d}; if (k) d[hoje] = k; else delete d[hoje]; grava(FORCA, {...g, d}); }

/* ---------- um exercício por vez, com relógio ---------- */
let exeF = null, travaT = null, somF = null;
const semSono = async () => { try { travaT = await navigator.wakeLock?.request('screen'); } catch {} }, podeSono = () => { try { travaT?.release(); } catch {} travaT = null; };
/* um toque quando troca, porque na prancha ninguém está olhando a tela. não para a música de quem está ouvindo */
function apita(f, s = .14) {
  if (le(FORCA, {}).mudo) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; somF ??= new (window.AudioContext || window.webkitAudioContext)(); somF.resume?.(); const o = somF.createOscillator(), g = somF.createGain(), t = somF.currentTime; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + s); o.connect(g).connect(somF.destination); o.start(t); o.stop(t + s + .03); } catch {}
}
function telaF() { let d = $('#execucao'); if (!d) { d = document.createElement('dialog'); d.id = 'execucao'; d.setAttribute('aria-labelledby', 'tf-h'); d.innerHTML = '<p class="so-voz" role="status"></p><div class="tf-tudo"></div>'; document.body.append(d); d.addEventListener('close', () => { if (exeF) { clearInterval(exeF.bate); exeF = null; podeSono(); if (vista === 'forca') pinta(); } }); d.addEventListener('cancel', e => { if (exeF && !exeF.fim) { e.preventDefault(); pausaF(true); } }); } return d; }
function comecaF(k) { exeF = {k, l: filaF(k), i: -1, resta: 0, ate: 0, bate: 0, pausa: false}; const d = telaF(); if (!d.open) d.showModal(); semSono(); exeF.bate = setInterval(contaF, 200); passaF(1); }
function passaF(n) {
  const x = exeF; if (!x || x.fim) return; x.i = Math.max(0, x.i + n); const p = x.l[x.i];
  if (!p) { x.fim = true; clearInterval(x.bate); podeSono(); if (x.k !== 'q') marcaF(x.k); apita(660, .5); return pintaF(); }
  x.ate = Date.now() + p.seg * 1000; x.resta = p.seg * 1000; apita(p.pausa ? 520 : 880); pintaF();
}
/* quem sai do app no meio volta de onde parou */
function pausaF(sim = !exeF.pausa) { if (!exeF || exeF.fim) return; if (sim === exeF.pausa) return; exeF.pausa = sim; if (sim) { exeF.resta = Math.max(0, exeF.ate - Date.now()); podeSono(); } else { exeF.ate = Date.now() + exeF.resta; semSono(); } pintaF(); }
function contaF() { const x = exeF; if (!x || x.pausa || x.fim) return; const s = Math.ceil((x.ate - Date.now()) / 1000); if (s <= 0) return passaF(1); const o = $('#tf-n'); if (o && +o.textContent !== s) o.textContent = s; }
function pintaF() {
  const x = exeF, tela = telaF(), d = $('.tf-tudo', tela), voz = $('.so-voz', tela), r = ROTINA[x.k], p = x.l[x.i], tot = r.l.length * r.voltas, onde = x.fim ? tot : p.e, mudo = !!le(FORCA, {}).mudo, foco = document.activeElement?.dataset?.a;
  const linha = `<div class="tf-topo"><button class="fecha" data-a="fsai" aria-label="Sair">${XIS}</button><div class="tf-linha" role="img" aria-label="Exercício ${Math.min(onde + 1, tot)} de ${tot}">${Array.from({length: tot}, (_, i) => `<i class="${i < onde ? 'ja' : i === onde && !x.fim ? 'agora' : ''}"></i>`).join('')}</div><button class="tf-som" data-a="fsom" aria-pressed="${!mudo}">${mudo ? 'Sem som' : 'Com som'}</button></div>`;
  if (x.fim) {
    const l = letrasF(segunda(hoje)), px = Object.keys(l).find(z => z > hoje), hj = pl.dias[hoje];
    d.innerHTML = gruda(`<div class="tf"><div class="tf-cima">${linha}<div class="tf-palco">${bonecoSVG(x.k === 'q' ? 'corre' : 'chega', {t: .999})}</div></div><div class="tf-meio"><h2 id="tf-h">${x.k === 'q' ? 'Corpo quente' : `${r.nome} feita`}</h2><p>${x.k === 'q' ? `Agora 2 ou 3 retas de 20 s, acelerando solto${vivoEm(hoje) && ehForte(hj) && hj.tipo !== 'prova' && !E.feitos[hoje] ? `, e começa: ${esc(titulo(hj).replace(/^L/, 'l'))}` : ''}.` : `Marcada em ${porExtenso(hoje)}. ${px ? `A próxima é a ${l[px].toUpperCase()}, ${emDiaF(px)}.` : 'A próxima fica pra semana que vem.'}`}</p></div><div class="ch-pe"><button class="cheio largo" data-a="fsai">${x.k === 'q' ? 'Voltar pro treino' : 'Pronto'}</button></div></div>`);
    voz.textContent = 'Terminou.'; return $('#execucao .cheio').focus({preventScroll: true});
  }
  const e = EXERC[p.q], lado = dizLado(p), desc = p.pausa && p.pausa !== 'troca';
  d.innerHTML = gruda(`<div class="tf${p.pausa ? ' descansa' : ''}"><div class="tf-cima">${linha}<div class="tf-palco">${bonecoSVG(p.q, {anda: !p.pausa, fica: !p.pausa && !e.rep, t: p.pausa ? 0 : 1, vira: p.lado === 1})}</div></div>
  <div class="tf-meio"><p class="tf-v">${[r.voltas > 1 && `Volta ${p.v + 1} de ${r.voltas}`, !desc && lado].filter(Boolean).join(', ') || r.nome}</p><h2 id="tf-h">${p.pausa === 'troca' ? 'Troca de lado' : desc ? 'Descansa' : e.nome}</h2><output id="tf-n" class="tf-n" role="timer">${Math.max(1, Math.ceil(x.resta / 1000))}</output><p class="tf-d">${desc ? `<b>Depois: ${e.nome.toLowerCase()}${e.lado ? `, começando ${e.lado === 'lado' ? 'pelo lado esquerdo' : 'pela direita'}` : ''}.</b> ${e.como}` : p.pausa ? `<b>Agora, ${lado}.</b> Erro comum: ${e.erro[0].toLowerCase() + e.erro.slice(1)}` : e.rep ? `<b>${x.k === 'q' ? 'No ritmo do boneco.' : `${e.rep} repetições, no ritmo do boneco.`}</b> ${e.como}` : `<b>Segura até zerar.</b> ${e.como}`}</p></div>
  <div class="ch-pe"><div class="dupla"><button class="cheio" data-a="fprox">${p.pausa ? 'Pular descanso' : 'Próximo'}</button><button class="vazio" data-a="fpausa">${x.pausa ? 'Continuar' : 'Pausar'}</button></div></div></div>`);
  /* quem usa leitor de tela ouve o passo novo */
  const diz = desc ? `Descansa. Depois, ${e.nome.toLowerCase()}` : p.pausa ? `Troca de lado. ${maiuscula(lado)}` : `${e.nome}${lado ? `, ${lado}` : ''}, ${p.seg} segundos`; if (voz.textContent !== diz) voz.textContent = diz;
  const b = $('.boneco', d); if (b) { b.dataset.de = performance.now() - (p.seg * 1000 - x.resta); if (x.pausa) b.dataset.pausa = 1; } if (foco && /^f/.test(foco)) $(`#execucao [data-a=${foco}]`)?.focus({preventScroll: true}); mexeBonecos();
}
function fechaF() { const d = $('#execucao'); if (d?.open) d.close(); }
document.addEventListener('visibilitychange', () => { if (exeF && !exeF.fim && document.hidden) pausaF(true); });
addEventListener('popstate', fechaF);
const ACOES_F = {
  forca: b => { rotF = b.dataset.x || 'a'; abrePag('forca'); },
  fqual: b => { rotF = b.dataset.x; const y = scrollY; pinta(); scrollTo(0, y); $(`[data-a=fqual][data-x=${rotF}]`)?.focus({preventScroll: true}); },
  fcomeca: () => comecaF(rotF),
  fmarca: () => { marcaF(feitasF()[hoje] ? null : rotF); const y = scrollY; pinta(); scrollTo(0, y); avisa(feitasF()[hoje] ? 'Marcada.' : 'Desmarcada.'); },
  fprox: () => { if (exeF?.pausa) { exeF.pausa = false; semSono(); } passaF(1); },
  fpausa: () => pausaF(),
  fsai: fechaF,
  fsom: () => { const g = le(FORCA, {}); grava(FORCA, {...g, mudo: !g.mudo}); pintaF(); apita(880); }
};
