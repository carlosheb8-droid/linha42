/* viagem.js: cada corrida anda na linha de verdade, cidade por cidade, até a prova */
const CEU = '#7cbcea';
/* os desenhos: brancos, pousados na linha, numa caixa de 120 por 80 */
const DES = {
  predios: '<path d="M8 80V44h16v36zM28 80V26h18v54zM50 80V52h14v28zM68 80V18h16v62zM88 80V40h20v40z"/><path d="M33 34h8M33 42h8M33 50h8M33 58h8M73 27h6M73 36h6M73 45h6M73 54h6M93 49h10M93 57h10M12 53h8M12 61h8" class="v"/>',
  sampa: '<path d="M46 80V36h5V24h5V13h3V2h2v11h3v11h5v12h5v44zM14 80V48h14v32zM30 80V40h12v40zM80 46h40v13H80zM84 59h5v21h-5zM111 59h5v21h-5z"/><path d="M54 44h12M54 52h12M54 60h12M54 68h12M19 56h5M19 64h5M34 48h4M34 56h4M34 64h4" class="v"/>',
  camboriu: '<path d="M16 80V24l6-7 6 7v56zM32 80V34h11v46zM47 80V8l5-6 5 6v72zM61 80V26h11v54zM76 80V12h10v68zM90 80V40l7-6 7 6v40z"/><path d="M22 28v44M37 40v34M52 14v60M66 32v42M81 18v56M97 44v30" class="v"/>',
  farol: '<path d="M6 80q50-13 108 0zM52 74l4-44h12l4 44zM53 30h18v-4H53zM57 26h10V16H57zM55 16l7-8 7 8zM20 76V60l9-8 9 8v16z"/><path d="M55 42h14M54 54h16M27 76v-9h4v9" class="v g"/><path d="M50 20L30 13M50 21L28 24M74 20l20-7M74 21l22 3" class="l"/>',
  hercilio: '<path d="M-4 60h128v5H-4zM32 14h6v66h-6zM82 14h6v66h-6z"/><path d="M28 80h14v-6H28zM78 80h14v-6H78z"/><path d="M-4 52Q22 44 35 15Q60 66 85 15Q98 44 124 52M44 60V34M52 60V44M60 60V48M68 60V44M76 60V34M24 60V38M14 60V47M96 60V38M106 60V47" class="l"/>',
  ponte: '<path d="M-4 58h128v5H-4zM57 8h7v72h-7z"/><path d="M60 11L4 58M60 18L20 58M60 27L37 58M61 11l56 47M61 18l40 40M61 27l23 31" class="l"/>',
  serra: '<path d="M-4 80Q14 40 34 48Q50 18 70 42Q88 30 124 80z"/><path d="M16 60h3V38h-3zM4 38q6-8 13.500-6q8-2 13.500 6q-13 3-27 0z"/><path d="M34 60q14-22 28-8M72 58q10-10 22 6" class="v"/>',
  banana: '<path d="M-4 80q60-18 128 0zM34 76l3-34h5l2 34zM80 76l2-28h5l3 28z"/><path d="M39 44Q24 26 8 38Q26 36 39 46Q32 20 22 14Q38 20 41 44Q48 18 62 18Q46 28 42 46Q58 34 70 44Q54 42 41 50zM84 50Q74 34 62 44Q74 42 84 52Q82 30 92 24Q90 36 87 50Q98 38 110 46Q98 44 86 54z"/>',
  coqueiros: '<path d="M-4 80q56-16 128 0zM42 76q-2-26 6-44l4 1q-7 20-4 43zM78 76q2-20-4-34l3-1q7 14 6 35z"/><path d="M50 33Q36 20 24 30Q36 28 48 35Q34 34 28 46Q40 38 50 36Q50 46 58 52Q56 42 53 35Q66 36 72 44Q68 32 54 32Q62 20 50 14Q50 24 50 33zM75 42Q64 32 56 38Q66 38 74 44Q66 46 64 54Q72 48 76 45Q82 50 90 50Q84 44 78 42Q88 38 94 42Q88 34 77 39Q78 30 70 26Q74 34 75 42z"/>',
  dunas: '<path d="M-4 80Q24 40 58 58Q88 28 124 80z"/><path d="M58 58Q72 64 80 80M92 26q4-3 8 0q4-3 8 0M76 18q3-3 7 0q4-3 7 0" class="v"/><path d="M92 26q4-3 8 0q4-3 8 0M74 18q4-3 7 0q4-3 7 0" class="l"/>',
  igreja: '<path d="M28 80V42q6-3 8-11q10-3 13 0q2 8 8 11v38zM60 80V34h16v46zM60 34q8-14 16 0zM80 80V58h18v22z"/><path d="M39 80V64q4-6 8 0v16M65 48v-6q3-4 6 0v6M86 80V68h6v12" class="v g"/><circle cx="43" cy="50" r="4" fill="#7cbcea"/><path d="M67 30h2V12h-2zM63.500 18h9v-2.400h-9z"/>',
  barco: '<path d="M26 62h66l-9 13H36zM58 58V10l28 48zM53 58V22L32 58z"/><path d="M-4 78q8-5 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0" class="l"/>',
  baleia: '<path d="M57 78q1-20-1-31q-20 0-29-19q18-3 32 9q14-12 33-9q-9 19-29 19q-1 12 1 31z"/><path d="M8 78q8-5 16 0t16 0t16 0t16 0t16 0t16 0" class="l"/>',
  golfinho: '<path d="M14 62Q34 18 76 30Q88 33 96 44l10 3q-6 5-14 4Q70 44 52 52Q38 58 26 68l2 10q-9-2-12-9q-7 1-11-3q5-4 9-4zM58 28q2-12 14-14q-3 8 0 17z"/><path d="M30 78q8-5 16 0t16 0t16 0t16 0" class="l"/><circle cx="87" cy="41" r="1.800" fill="#7cbcea"/>',
  ventos: '<path d="M27 80l2-46h3l2 46zM63 80l2-56h3l2 56zM97 80l1-38h3l2 38z"/><path d="M30.500 33V9M30.500 33L51 45M30.500 33L10 45M66.500 23L84 6M66.500 23L73 46M66.500 23L43 17M99.500 41L99 20M99.500 41L117 52M99.500 41L81 51" class="l f"/>',
  moinho: '<path d="M42 80l6-40h24l6 40zM46 40q14-22 28 0zM8 80V62h28v18zM84 80V60h26v20z"/><path d="M60 34L36 10M60 34L84 10M60 34L38 56M60 34L82 56" class="l f"/><path d="M57 80V66h6v14M14 80v-9h5v9M92 70h10" class="v g"/>',
  falesia: '<path d="M6 80V36q6-9 16-6l8 3 7-5 14 4 3 48zM62 80l3-28 9-5 13 3 5 30z"/><path d="M18 40v34M30 42v32M42 40v34M76 56v20" class="v"/><path d="M50 79q8-5 16 0t16 0t16 0t16 0" class="l"/><path d="M20.500 35l2-20h5l2 20zM20 15h10l-5-6z"/>',
  gasometro: '<path d="M12 80V46h58v34zM8 46h66v-5H8zM80 80l3-74h8l3 74zM100 80V60h14v20z"/><path d="M20 80V60q4-5 8 0v20M36 80V60q4-5 8 0v20M52 80V60q4-5 8 0v20M83 18h8M82.500 28h9" class="v g"/>',
  casarao: '<path d="M12 80V46h96v34zM8 46h104v-5H8zM38 41l22-14 22 14z"/><path d="M20 72V54h7v18M34 72V54h7v18M56 80V56q4-5 8 0v24M79 72V54h7v18M93 72V54h7v18" class="v g"/>',
  foguete: '<path d="M49 60V30q0-14 8-22q8 8 8 22v30zM49 48l-8 12h8zM65 48l8 12h-8zM30 80q-6-14 10-14q4-8 17-7q13-1 17 7q16 0 10 14z"/><circle cx="57" cy="30" r="3.500" fill="#7cbcea"/><circle cx="100" cy="20" r="10" class="l" fill="none"/><circle cx="100" cy="20" r="7"/>',
  navio: '<path d="M-4 80q60-9 128 0z"/><g transform="rotate(-8 60 66)"><path d="M10 54h94l-12 20H22zM72 54V36h20v18zM76 36v-8h12v8zM30 54V26h3v28z"/><path d="M32 28l34 25M20 62h72" class="v"/><path d="M32 28l34 25" class="l"/></g>',
  capivara: '<path d="M16 78V58q0-20 22-21h26q7 0 11-5l3-6 4 5h9q9 2 9 11v6q0 5-7 5h-10q-3 8-9 10v15h-7V68H36v10h-7V66l-5 4v8zM90 80v-9q0-8 9-8h6l2-4 2 3h4q4 1 4 6q0 4-5 4h-3v8h-3v-6h-8v6z"/><circle cx="88" cy="40" r="1.600" fill="#7cbcea"/>',
  forte: '<path d="M6 80l4-30h9v-6h7v6h9v-6h7v6h36v-6h7v6h9v-6h7v6h9l4 30zM59 44V16h2v28zM61 17l18 6-18 6z"/><path d="M53 80V66q7-9 14 0v14M22 60h10M88 60h10" class="v g"/>',
  salvo: '<path d="M22 80V48h20v32zM78 80V48h20v32zM42 80V32h36v48zM47 32V20h26v12zM52 20V10h16v10zM52 10q8-13 16 0zM24 48q8-14 16 0zM80 48q8-14 16 0zM59 4V-2h2v6z"/><path d="M50 42h20M50 52h20M50 62h20M50 72h20M28 57h8M28 67h8M84 57h8M84 67h8M54 26h12" class="v"/>',
  obelisco: '<path d="M54 74V16l6-13 6 13v58zM46 80v-6h28v6zM6 80V46h15v34zM24 80V56h14v24zM82 80V52h13v28zM99 80V40h16v40z"/><path d="M10 54h7M10 62h7M28 64h6M86 60h5M103 49h8M103 58h8M103 67h8" class="v"/>',
  pao: '<path d="M10 80Q16 20 36 17Q54 18 58 66Q66 50 78 52Q96 56 106 80z"/><path d="M36 17L-4 40M36 17L78 52" class="l"/><path d="M12 27h9v7h-9z"/>',
  elevador: '<path d="M-4 80V28H14v52zM14 26h58v8H14zM72 80V10h12v70zM88 80V22h7v58zM102 80V58h16v22z"/><path d="M20 30h48M76 18h4M76 28h4M76 38h4M76 48h4M76 58h4M76 68h4" class="v"/>',
  chegada: '<path d="M12 80V18h96v62h-9V42H21v38z"/><path d="M20 23h8v7h-8zM36 23h8v7h-8zM52 23h8v7h-8zM68 23h8v7h-8zM84 23h8v7h-8zM28 30h8v7h-8zM44 30h8v7h-8zM60 30h8v7h-8zM76 30h8v7h-8zM92 30h8v7h-8z" class="v g"/>'
};
const desenho = d => `<g class="des">${DES[d] || DES.predios}</g>`;
const TREM = '<path d="M-60 0q-4 0-4-4v-13q0-5 5-5H-14Q-3-22 0-7V0z"/><path d="M-58-17h11v8h-11zM-43-17h11v8h-11zM-28-17h11v8h-11zM-13-17q8 0 9.500 8H-13z" fill="#fff"/><path d="M-64-4.500H-.2" stroke="#f6b40e" stroke-width="2.600"/>';

const FIM_BA = PARADAS[PARADAS.length - 1][0], INI = PARADAS[0][0], kmV = n => Math.round(n).toLocaleString('pt-BR'), kmC = n => n < 10 ? num(Math.max(.1, n)) : kmV(n);
const perto = km => PARADAS.reduce((m, p) => Math.abs(p[0] - km) < Math.abs(m[0] - km) ? p : m);
/* "no Chuí", "na Ilha do Mel", "em Torres" */
const ELE = /^(Rio |Chuí|Taim|Navio|Farol|Meio|Cabo)/, ELA = /^(Ilha|Lagoa|Praia|Foz)/, nomeF = n => n.replace(/^(Meio|Navio|Foz)/, t => t.toLowerCase());
const em = n => (ELE.test(n) ? 'no ' : ELA.test(n) ? 'na ' : 'em ') + nomeF(n), pra = n => (ELE.test(n) ? 'pro ' : 'pra ') + nomeF(n), deL = n => (ELE.test(n) ? 'do ' : ELA.test(n) ? 'da ' : 'de ') + nomeF(n);

/* ---------- a conta ----------
   A linha termina na cidade da prova e começa tão longe quanto os treinos somam. Só corrida anda: treino que fura não
   move o trem, e o que falta de estrada se reparte pelos treinos que sobram. Por isso ele nunca volta e sempre chega. */
const APELIDO = [[/floripa/, 'Florianópolis'], [/\bpoa\b/, 'Porto Alegre'], [/\brio\b/, 'Rio de Janeiro'], [/\bsp\b|sao paulo/, 'São Paulo'], [/\bba\b/, 'Buenos Aires']];
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function cidadeDa(a) {
  const n = semAcento(a.nome), c = PROVAS.find(q => q.data === a.data && (a.nome.includes(q.nome) || q.nome.includes(a.nome)))?.cidade || PARADAS.find(p => n.includes(semAcento(p[1])))?.[1] || APELIDO.find(([r]) => r.test(n))?.[1];
  return PARADAS.find(p => p[1] === c);
}
const espera = (d, x) => x && !x.foi && !x.perdeu && !E.feitos[d] && d <= pl.alvo.data && entre(d, hoje) <= 3;
const faltaCorrer = () => { let n = 0; for (const d in pl.dias) if (espera(d, pl.dias[d])) n += pl.dias[d].km; return n; };
const naViagem = () => Object.keys(E.feitos).filter(d => E.feitos[d].km && d <= pl.alvo.data && d >= E.cfg.inicio).sort();
/* quanto cada corrida nova andou no mapa. chamada toda vez que o plano é refeito */
function assenta() {
  const a = pl.alvo, q = a.data + a.km, l = naViagem(), novas = l.filter(d => !(E.feitos[d].m >= 0)), base = d => { const x = pl.dias[d]; return x && !x.foi && !x.perdeu ? x.km : 0; };
  let F = faltaCorrer() + novas.reduce((s, d) => s + base(d), 0), andou = l.reduce((s, d) => s + (E.feitos[d].m || 0), 0);
  const recomeca = () => { const c = cidadeDa(a), T = F + andou, fim = c ? c[0] : E.linha?.q === q ? E.linha.fim : Math.min(FIM_BA, Math.round(T)); E.linha = {q, fim, de: Math.max(INI, fim - T)}; };
  if (E.linha?.q !== q) recomeca();
  let R = E.linha.fim - E.linha.de - andou;
  /* ficou longe demais pra quilometragem que resta: dá um salto pra frente. pra trás, nunca */
  if (F > 1 && R / F > 2.2) { recomeca(); R = E.linha.fim - E.linha.de - andou; }
  for (const d of novas) { const f = E.feitos[d], k = F ? R / F : 1; f.m = d === a.data ? R : Math.max(0, Math.min(k * f.km, R - Math.min(a.km, R) * .9)); R -= f.m; F -= base(d); andou += f.m; }
}
function viagem() {
  const a = pl.alvo, l = naViagem(), F = faltaCorrer(), andou = l.reduce((s, d) => s + (E.feitos[d].m || 0), 0), {fim, de} = E.linha, c = cidadeDa(a), chegou = !!E.feitos[a.data]?.km, pos = chegou ? fim : Math.min(fim, de + andou), k = F > .1 ? Math.max(.05, (fim - pos) / F) : 1;
  const D = c || [fim, nomeRot(a), 'chegada'], na = [...PARADAS.filter(p => p[0] > de + 1 && p[0] < fim - (c ? .5 : 8)), D];
  return {a, D, c, fim, de, pos, k, falta: F, chegou, na, correu: l.reduce((s, d) => s + E.feitos[d].km, 0), ate: !c ? ate(a) : D[1] === 'Rio de Janeiro' ? 'o Rio de Janeiro' : D[1], em: p => (p[0] - pos) / k, ...vizinhas(pos, na, de)};
}
/* a parada de trás e a da frente */
function vizinhas(pos, na, de) { const i = na.findIndex(p => p[0] > pos + .05); return {prox: i < 0 ? na[na.length - 1] : na[i], ant: i < 0 ? na[na.length - 2] || [de, '', ''] : i ? na[i - 1] : [de, '', '']}; }

/* ---------- a cena: o trem entre duas paradas ---------- */
function cenaSVG(ant, prox, t, W, alt, sol) {
  const y = alt - 14, k = (y - 6) / 84, gr = alt > 150, xP = 26, xN = Math.round(W - 60 * k - (gr ? 8 : 14)), e = gr ? 1.5 : 1, x = xP + 40 * e + lim(t, 0, 1) * (xN + 32 * e - xP - 40 * e);
  return `<svg viewBox="0 0 ${W} ${alt}" width="${W}" height="${alt}" aria-hidden="true"><g transform="translate(${xN - 60 * k} ${y - 4 - 80 * k}) scale(${k})">${desenho(prox[2])}</g><path d="M-10 ${y}H${W + 10}" stroke="#000" stroke-width="8"/><circle cx="${xP}" cy="${y}" r="7" class="e"/><circle cx="${xN}" cy="${y}" r="${gr ? 11 : 9}" class="e ${sol ? 'a' : ''}"/><g transform="translate(${x.toFixed(1)} ${y - 4}) scale(${e})">${TREM}</g></svg>`;
}
const largura = () => Math.min(innerWidth, 520), quantoAndou = (pos, a, b) => (pos - a[0]) / Math.max(.5, b[0] - a[0]);
/* o que a linha diz hoje */
function rotuloCena(v) {
  if (v.chegou) return ['Você chegou', v.D[1]];
  if (v.falta <= v.a.km + .1) return ['Agora só falta a prova', v.D[1]];
  const x = pl.dias[hoje], n = v.em(v.prox);
  return espera(hoje, x) && x.km >= n - .05 && hoje !== v.a.data ? ['O treino de hoje chega', em(v.prox[1])] : [`Próxima parada em ${kmC(n)} km`, v.prox[1]];
}
function cena() {
  const v = viagem(), [a, b] = rotuloCena(v), fim = v.chegou || v.falta <= v.a.km + .1, ant = fim ? v.na[v.na.length - 2] || v.ant : v.ant, prox = fim ? v.D : v.prox;
  return `<button class="cena" data-v="viagem" aria-label="${esc(`${a}: ${b}. Abrir o mapa`)}"><span><small>${esc(a)}</small><b>${esc(b)}</b></span>${cenaSVG(ant, prox, v.chegou ? 1 : fim ? .1 : quantoAndou(v.pos, ant, prox), largura(), 104, prox === v.D)}</button>`;
}

/* ---------- a chegada: o treino foi marcado, ou o relógio trouxe a corrida ---------- */
let C = null;
function abreChegada(d, antes, pronta) {
  const v = viagem(), novas = v.na.filter(p => p[0] > antes + .05 && p[0] <= v.pos + .05), u = novas[novas.length - 1], i = v.na.indexOf(u || v.prox), ant = i > 0 ? v.na[i - 1] : [v.de, '', ''];
  C = {d, antes, vi: pronta, novas, u, ant, alvo: u || v.prox, a: Math.max(antes, ant[0]), b: u ? u[0] : v.pos};
  const q = $('#chegada'), y = q.scrollTop; pintaChegada(); pedeAchou(d); if (!q.open) q.showModal(); q.scrollTop = pronta ? y : 0; if (!pronta) andaTrem();
}
/* o que vale comemorar nesta corrida */
function brilho(d) {
  const f = E.feitos[d], outras = naViagem().filter(x => x !== d), w = pl.semanas[dentro(d)], s = (w?.ses || []).filter(x => !x.foi && !x.perdeu), fez = s.filter(x => faz(x.data));
  if (!outras.length) return 'A primeira do plano.';
  if (f.km >= 5 && f.km > Math.max(E.cfg.maior, ...outras.map(x => E.feitos[x].km))) return 'Sua corrida mais longa até aqui.';
  if (s.length > 1 && fez.length === s.length) return `Semana completa: ${s.length} de ${s.length} treinos.`;
  const km = fez.reduce((n, x) => n + E.feitos[x.data].km, 0), tot = s.reduce((n, x) => n + x.km, 0);
  return fez.length ? `Nesta semana, ${num(km)} de ${num(Math.round(tot))} km.` : '';
}
function pintaChegada() {
  const v = viagem(), f = E.feitos[C.d], {u, novas} = C, W = largura(), alt = lim(innerHeight * .25, 140, 240) | 0;
  C.alt = alt;
  $('#chegada').innerHTML = gruda(`<div class="ch"><p class="mais"><b class="grande">+${num(f.km)}</b> km</p><div class="palco">${cenaSVG(C.ant, C.alvo, quantoAndou(C.vi ? C.b : C.a, C.ant, C.alvo), W, alt, C.vi && u || C.alvo === v.D)}</div>
  <div class="conta"><h2 id="ch-h">${esc(v.chegou ? 'Você chegou' : u ? `Você chegou ${em(u[1])}` : `${kmC(v.em(v.prox))} km ${pra(v.prox[1])}`)}</h2>${u?.[3] ? `<p class="hist">${esc(u[3])}</p>` : ''}${novas.length > 1 ? `<p>Passou também por ${esc(lista(novas.slice(0, -1).map(p => nomeF(p[1]))))}.</p>` : ''}
  <p>${v.chegou ? `Foram ${kmV(v.correu)} km correndo até aqui.` : `${esc(brilho(C.d))} Faltam ${kmV(v.falta)} km até ${esc(v.ate)}.`}</p>
  ${f.rel ? `<p>${esc(R.disp || 'Lido do relógio')}${f.seg ? `, ${relogioDe(f.seg)}` : ''}.</p>` : ''}${achouH(C.d)}</div>
  <div class="ch-pe">${f.rel ? '' : `<div class="feito"><strong>Quanto deu?</strong><button class="mm" data-a="chkm" data-n="-.5" aria-label="Menos meio km">−</button><output>${num(f.km)} km</output><button class="mm" data-a="chkm" data-n=".5" aria-label="Mais meio km">+</button></div>`}<button class="cheio largo" data-a="chfecha" autofocus>Continuar</button>${f.rel ? '' : '<button class="texto meio" data-a="chdesfaz">Desfazer</button>'}</div></div>`);
}
/* o trem anda do ponto antigo até o novo */
function andaTrem() {
  const {ant, alvo, a, b, u, alt} = C, W = largura(), D = viagem().D, quem = C, palco = () => $('#chegada .palco'), fim = () => { quem.vi = true; const p = palco(); if (C !== quem || !p) return; p.innerHTML = cenaSVG(ant, alvo, quantoAndou(b, ant, alvo), W, alt, u || alvo === D); if (u) p.classList.add('oi'); };
  if (parado || b - a < .05) return fim();
  const t0 = performance.now() + 420, dur = lim(1000 + (b - a) * 30, 1200, 2400), passo = t => { if (C !== quem || !palco()) return; const k = lim((t - t0) / dur, 0, 1), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; palco().innerHTML = cenaSVG(ant, alvo, quantoAndou(a + (b - a) * e, ant, alvo), W, alt, alvo === D); k < 1 ? requestAnimationFrame(passo) : fim(); };
  requestAnimationFrame(passo);
}
function fechaChegada() { C = null; const q = $('#chegada'); if (q.open) q.close(); }
/* acertou os km depois de marcar: o trem acompanha */
function acertaKm(d, n) { const f = E.feitos[d], km = Math.max(.5, Math.round((f.km + n) * 2) / 2); if (f.m && d !== pl.alvo.data) f.m *= km / f.km; f.km = km; delete f.rel; muda(); }
/* marca a corrida e mostra até onde ela levou */
function marcaCorrida(d, f) { const antes = viagem().pos; anota(E, pl, d, f, hoje); muda(); if (d <= pl.alvo.data) abreChegada(d, antes); }

/* ---------- o mapa e as paradas ---------- */
const noMapa = km => { let i = 1; while (i < ROTA_XY.length - 1 && ROTA_XY[i][0] < km) i++; const [a, x, y] = ROTA_XY[i - 1], [b, u, w] = ROTA_XY[i], t = lim((km - a) / (b - a), 0, 1); return [x + (u - x) * t, y + (w - y) * t]; };
const trecho = (a, b) => 'M' + [noMapa(a), ...ROTA_XY.filter(r => r[0] > a && r[0] < b).map(r => [r[1], r[2]]), noMapa(b)].map(p => p.map(n => n.toFixed(1)).join(' ')).join('L');
/* as outras provas do plano, no ponto em que o trem vai estar no dia */
const provasNaLinha = v => pl.provas.filter(p => p.id !== v.a.id && p.data >= hoje && p.data < v.a.data && !E.feitos[p.data]).map(p => { let n = 0; for (const d in pl.dias) if (d <= p.data && espera(d, pl.dias[d])) n += pl.dias[d].km; return [v.pos + n * v.k, nomeRot(p), 'chegada', '', n]; });
function mapaSVG(v) {
  const cid = ROTA_XY.filter(r => r[0] > v.de && r[0] < v.fim), pts = [noMapa(v.de), ...cid.map(r => [r[1], r[2]]), noMapa(v.fim)], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), W = largura(), H = Math.round(lim(innerHeight * .44, 250, W * .95));
  const e = Math.max((Math.max(...xs) - Math.min(...xs)) / (W - 150), (Math.max(...ys) - Math.min(...ys)) / (H - 76), .06), x0 = (Math.max(...xs) + Math.min(...xs)) / 2 - W * e / 2, y0 = (Math.max(...ys) + Math.min(...ys)) / 2 - H * e / 2, q = km => { const [x, y] = noMapa(km); return [(x - x0) / e, (y - y0) / e]; }, f = n => n.toFixed(1);
  /* os nomes que cabem, sem um em cima do outro: a chegada, a saída, as provas e as cidades */
  const usa = [], risco = []; for (let i = 0; i <= 160; i++) risco.push(q(v.de + (v.fim - v.de) * i / 160));
  const nome = (km, n, cl = '') => {
    if (!n) return ''; const [x, y] = q(km), l = n.length * (cl ? 8.3 : 7.5), lugares = [[x + 13, y + 5], [x - 13 - l, y + 5], [x - l / 2, y - 15], [x - l / 2, y + 26], [x + 8, y - 12], [x + 8, y + 22]];
    for (const [a, b] of lugares) { if (a < 6 || a + l > W - 6 || b < 14 || b > H - 6) continue; const bate = r => r[0] > a - 4 && r[0] < a + l + 4 && r[1] > b - 14 && r[1] < b + 6; if (usa.some(u => a < u[0] + u[2] + 8 && a + l > u[0] - 8 && Math.abs(u[1] - b) < 17) || risco.some(bate)) continue; usa.push([a, b, l]); return `<text x="${f(a)}" y="${f(b)}" class="${cl}">${esc(n)}</text>`; }
    return '';
  };
  const pr = provasNaLinha(v), t = [nome(v.fim, v.D[1], 'n'), ...pr.map(p => nome(p[0], p[1], 'n')), nome(v.de, perto(v.de)[1]), ...cid.map(r => nome(r[0], PARADAS.find(p => Math.abs(p[0] - r[0]) < 2)?.[1] || '')).filter(Boolean)].join('');
  const b = (km, r, c) => { const [x, y] = q(km); return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" class="e ${c}"/>`; }, [px, py] = q(v.pos);
  return `<svg class="mapa" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Mapa: o trem está perto ${esc(deL(perto(v.pos)[1]))}, a caminho ${esc(v.c ? deL(v.D[1]) : 'da prova')}"><g transform="scale(${1 / e}) translate(${-x0} ${-y0})"><path d="M-900-400H1V349H-900z" fill="#fff"/><path d="${MAPA.terra}" fill="#fff"/><path d="${MAPA.fronteira}" fill="none" stroke="${CEU}" stroke-width="${1.3 * e}"/><path d="${trecho(v.pos, v.fim)}" fill="none" stroke="#000" stroke-width="${3.2 * e}" stroke-dasharray="${.1 * e} ${6.4 * e}" stroke-linecap="round"/><path d="${trecho(v.de, Math.max(v.pos, v.de + .5))}" fill="none" stroke="#000" stroke-width="${6.5 * e}" stroke-linejoin="round" stroke-linecap="round"/></g>${cid.map(r => b(r[0], 4, r[0] <= v.pos ? 'j' : '')).join('')}${pr.map(p => b(p[0], 6.5, 'a')).join('')}${b(v.fim, 8, 'a')}${t}<circle cx="${f(px)}" cy="${f(py)}" r="10" fill="#000"/><circle cx="${f(px)}" cy="${f(py)}" r="4" fill="#fff"/></svg>`;
}
const selo = (p, longe) => `<svg class="selo${longe ? ' longe' : ''}" viewBox="-6 -8 132 96" aria-hidden="true">${desenho(p[2])}</svg>`;
let todas = false;
function vViagem() {
  const v = viagem(), pr = provasNaLinha(v), frente = [...v.na.filter(p => p[0] > v.pos + .05), ...pr].sort((a, b) => a[0] - b[0]), atras = v.na.filter(p => p[0] <= v.pos + .05).reverse(), n = v.na.length, l = todas ? frente : frente.slice(0, 5);
  return `<header class="campo viagem"><h1>${v.chegou ? 'Você chegou' : `Faltam ${kmV(v.falta)} km`}</h1><p class="sub">${v.chegou ? `${kmV(v.correu)} km correndo até ${esc(v.ate)}.` : v.correu ? `Você já correu ${kmV(v.correu)}, e está ${esc(v.pos - v.ant[0] < 4 && v.ant[1] ? em(v.ant[1]) : `chegando ${em(v.prox[1])}`)}.` : `É o que os seus treinos somam. A mesma distância ${esc(deL(perto(v.de)[1]))} até ${esc(v.c ? v.ate : perto(v.fim)[1])}.`}</p>${mapaSVG(v)}</header><section class="papel">
  ${frente.length ? `<h2 class="um">A seguir</h2><ul class="par">${l.map((p, i) => `<li>${selo(p, i)}<span><b>${esc(p[1])}</b><small>em ${kmC(p[4] ?? v.em(p))} km</small></span></li>`).join('')}</ul>${l.length < frente.length ? `<button class="texto" data-a="todas">Ver as ${frente.length} paradas</button>` : ''}` : ''}
  <h2${frente.length ? '' : ' class="um"'}>${atras.length ? `Você já passou por ${atras.length} de ${n}` : 'Por onde você passou'}</h2>${atras.length ? `<ul class="par">${atras.map(p => `<li>${selo(p)}<span><b>${esc(p[1])}</b>${p[3] ? `<small>${esc(p[3])}</small>` : ''}</span></li>`).join('')}</ul>` : '<p class="mudo">Cada cidade abre uma história quando o trem passa.</p>'}</section>`;
}
