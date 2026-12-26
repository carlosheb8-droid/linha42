/* prova.js: a página de cada prova. O tempo, a passagem estação por estação, a comida, a semana, a manhã e a mala */
const MALA = 'linha42-prova';
let provaId = null;
const provaAberta = () => pl.provas.find(p => p.id === provaId) || pl.alvo, ehTreinoP = p => modoDa(p, pl.alvo) === 'treino';
/* o que é de cada prova vai pela data e pela distância: refazer o plano não perde nada */
const chaveP = p => idNovo(p.data, p.km), guardaP = p => ({h: 420, l: [], ...le(MALA, {})[chaveP(p)]}), poeP = (p, o) => { const t = le(MALA, {}); t[chaveP(p)] = {...guardaP(p), ...o}; grava(MALA, t); };
const horaM = m => { const n = (Math.round(m) % 1440 + 1440) % 1440; return `${Math.floor(n / 60)}:${p2(n % 60)}`; }, perto5 = m => Math.round(m / 5) * 5;

/* ---------- o tempo ---------- */
/* o que cabe hoje, da mesma conta que aparece em Plano */
function cabeP(km, r = pl.r) {
  if (!r) return 0; const eh = k => Math.abs(km - k) < .6;
  return eh(42.195) ? r.t42 : eh(21.0975) ? r.t21 : eh(10) ? r.t10 : eh(5) ? r.t5 : tempoDe(r.vd, km) * (km > 22 ? 1 + (r.t42 / tempoDe(r.vd, 42.195) - 1) * lim((km - 21) / 21, 0, 1) : 1);
}
const passoP = p => p.km > 30 ? 60 : 30, baseP = p => Math.round(cabeP(p.km) / passoP(p)) * passoP(p);
const alvoGuardado = p => E.cfg.alvos?.[chaveP(p)] || E.cfg.alvos?.[p.id] || 0, alvoP = p => pl.r ? alvoGuardado(p) || baseP(p) : 0;
const tempoP = s => s < 3600 ? cronom(s) : `${Math.floor(s / 3600)}h${p2(Math.floor(s % 3600 / 60))}${s % 60 ? `:${p2(Math.round(s % 60))}` : ''}`;
/* a largada sai um pouco mais lenta, e o resto divide a diferença: no fim, a soma dá o alvo certinho */
function ritmoP(km, T) {
  const k0 = km > 17 ? 5 : km > 12 ? 3 : km > 7 ? 2 : 1, a = km > 30 ? 8 : km > 17 ? 6 : 5, p1 = (T - k0 * a) / km, p0 = p1 + a;
  return {k0, p0, p1, ate: k => k <= k0 ? k * p0 : k0 * p0 + (k - k0) * p1, em: s => s <= k0 * p0 ? s / p0 : k0 + (s - k0 * p0) / p1};
}
const ESTACAO = km => km > 41 && km < 43 ? [5, 10, 15, 21.0975, 25, 30, 35, 40, km] : km > 20.5 && km < 21.6 ? [5, 10, 15, 18, km] : (() => { const s = km <= 6 ? 1 : km <= 12 ? 2 : km <= 17 ? 3 : 5, l = []; for (let k = s; k < km - s * .3; k += s) l.push(k); return [...l, km]; })();
const fimP = km => km > 30 ? 35 : km > 17 ? 18 : km > 12 ? 12 : km > 7 ? 8 : 4;
/* gel: um a cada 30 min, e nenhum colado na chegada. abaixo de 75 min de prova não precisa */
const geisP = T => { const m = T / 60, l = []; if (m >= 75) for (let t = 30; t <= m - (m > 150 ? 20 : 15); t += 30) l.push(t); return l; };
function maiorLongoP(p) { return Object.values(pl.dias).filter(x => x.tipo === 'longo' && x.data < p.data && !x.foi && !x.perdeu && !furou(x.data)).map(x => [faz(x.data) ? E.feitos[x.data].km : x.km, x.data]).sort((a, b) => b[0] - a[0])[0] || null; }
/* o que o alvo pede, dito com o mesmo tempo que a pessoa contou */
function dizAlvo(p) {
  const T = alvoP(p), h = cabeP(p.km), k = T / h, m = E.cfg.marca, dif = Math.abs(T - baseP(p)), falta = entre(hoje, p.data), quer = tempoP(T), r = pl.r;
  const base = `${nomeKm(m.km).replace('maratona', '42 km').replace('meia', '21 km')} em ${tempoC(m.seg)}`;
  if (!dif) return `É o que cabe hoje. Sai dos seus ${base}, e muda sozinho quando você marcar um tempo novo.`;
  const d = dif < 60 ? `${dif} s` : dif % 60 ? `${Math.floor(dif / 60)} min ${dif % 60} s` : dizMin(dif / 60);
  if (k > 1) return `${maiuscula(d)} acima do que cabe hoje. ${k > 1.08 ? 'Dá pra correr conversando.' : 'Dá pra largar sem pressa e chegar com sobra.'}`;
  const v = vdot(p.km, T / (Math.abs(p.km - 42.195) < .6 ? r.t42 / tempoDe(r.vd, 42.195) : 1)), pede = Math.abs(m.km - p.km) < .6 ? '' : ` Pra caber, seus ${nomeKm(m.km).replace('maratona', '42 km').replace('meia', '21 km')} precisam sair em ${tempoC(Math.round(tempoDe(v, m.km) / 5) * 5)}.`;
  if (falta < 21) return `${maiuscula(d)} abaixo do que cabe hoje, e em ${falta} dias o treino não muda mais isso. Largar nesse ritmo costuma cobrar no fim.`;
  return `${maiuscula(d)} abaixo do que cabe hoje. ${k > .95 ? 'Dá pra buscar com o plano.' : k > .9 ? 'É ambicioso. Pode acontecer, mas não conta com isso.' : `Tá longe pra esta vez. Eu miraria em ${tempoP(Math.round(h * .95 / passoP(p)) * passoP(p))}.`}${pede}`;
}

/* ---------- estação por estação ---------- */
function linhaP(p) {
  const T = alvoP(p), e = T ? ritmoP(p.km, T) : null, g = T ? geisP(T).map(m => [e.em(m * 60), m]) : [], L = maiorLongoP(p), f = fimP(p.km), mt = p.km > 30, est = ESTACAO(p.km), nota = {}, k0 = ritmoP(p.km, 9999).k0;
  const poeN = (k, t) => { const s = est.find(q => q >= k - .05); if (s && s < p.km) (nota[s] ??= []).push(t); };
  nota[0] = [`Segura. ${k0 > 1 ? `Até o km ${k0}` : 'O primeiro km'} tem que parecer fácil demais.`];
  if (mt) poeN(21.0975, 'Se a respiração já pesou, solta 10 s por km agora, e não no 30.');
  if (L && p.km > 15 && L[0] < p.km - 1 && L[0] > p.km * .4) poeN(L[0], `Seu maior longão ${L[1] < hoje ? 'foi' : 'vai ser'} de ${num(L[0])} km, em ${porExtenso(L[1])}. Passou dele, é chão novo.`);
  poeN(f, mt ? 'Daqui pro fim, o que tiver. Conta uma estação de cada vez.' : 'Daqui pro fim, o que tiver.');
  /* as paradas na ordem em que aparecem: estação e gel */
  const l = [{k: 0}, ...[...est.filter(k => e || nota[k] || k === p.km).map(k => ({k})), ...g.map(([k, m]) => ({k, gel: m}))].sort((a, b) => a.k - b.k || (a.gel ? -1 : 1))];
  return `<table class="passagem" data-vivo="passagem"><caption class="so-voz">Ritmo e tempo em cada ponto da prova</caption><thead><tr><th scope="col"><span class="so-voz">Onde</span></th><th scope="col">${e ? 'Por km' : ''}</th><th scope="col">${e ? 'Relógio' : ''}</th></tr></thead><tbody>${l.map(({k, gel}) => {
    if (gel) return `<tr class="gel"><td>Gel no km ${semMeio(k)}</td><td></td><td>${dizMin(gel)}</td></tr>`;
    const u = k === p.km, n = nota[k];
    return `<tr class="${u ? 'fim' : ''}"><th scope="row">${!k ? 'Largada' : u ? 'Chegada' : k > 21 && k < 21.2 ? 'Metade, 21 km' : mt || k * 2 !== p.km ? `${num(k)} km` : `Metade, ${num(k)} km`}</th><td class="rit">${e && k ? pace(Math.round(k <= e.k0 ? e.p0 : e.p1)) : ''}</td><td>${e && k ? u ? tempoP(T) : tempoC(Math.round(e.ate(k))) : ''}</td></tr>${n ? `<tr class="nt"><td colspan="3">${n.join(' ')}</td></tr>` : ''}`;
  }).join('')}</tbody></table>`;
}
function comidaP(p) {
  const T = alvoP(p), g = T ? geisP(T) : [], longoG = Object.values(pl.dias).filter(x => x.tipo === 'longo' && x.data >= hoje && x.data < p.data && duraMais(x) > 4500 && !E.feitos[x.data]).sort((a, b) => a.data < b.data ? -1 : 1), t1 = longoG[0];
  const treina = t1 ? `<p>Estômago também treina. ${longoG.length > 1 ? `Até lá são ${longoG.length} longões com mais de 75 min, e o primeiro é em ${porExtenso(t1.data)}.` : `Ainda tem um longão com mais de 75 min, em ${porExtenso(t1.data)}.`} Usa neles o mesmo gel que vai na prova.</p>` : '';
  if (!T) return p.km < 12 ? '' : `<h2>Comida na prova</h2><p>Se passar de 75 min, entra gel: um a cada 30 min, o primeiro aos 30, sempre com água. Quando você tiver um tempo medido, o km de cada um aparece aqui.</p>${treina}`;
  if (!g.length) return `<h2>Comida na prova</h2><p>Dura menos de 75 min, então não precisa de gel. O que conta é o café da manhã. Água, só se der sede.</p>`;
  const gh = Math.round(g.length * 25 / (T / 3600) / 5) * 5;
  return `<h2>Comida na prova</h2><p>A faixa é de 30 a 60 g de carboidrato por hora. Seus ${g.length} géis de 25 g dão uns ${gh}.${T > 9000 ? ' Dá pra subir até 90, só se você treinou assim.' : ''}</p><p>Puxa cada gel pro posto de água mais perto. Sem água, ele pesa. Se gel não desce, uma bananinha ou um pedaço de rapadura dá no mesmo.</p>${treina}`;
}

/* ---------- a semana, dia por dia ---------- */
/* quanto antes da largada: comer, água, chegar, aquecer, entrar na baia */
const antesP = p => p.km > 15 ? [180, 120, 75, 30, 15] : [120, 90, 60, 25, 10];
const cedoP = p => guardaP(p).h - antesP(p)[0] < 660, deitaP = p => cedoP(p) ? `deita até as ${horaM(guardaP(p).h - antesP(p)[0] - 450)}` : 'dorme sem despertador';
function tarefaP(p, n) {
  const m = p.km > 30, h = p.km > 15, tr = ehTreinoP(p), larga = horaM(guardaP(p).h);
  if (n === 0) return `Largada às ${larga}. Hora por hora, está em A manhã da prova.`;
  if (n === 1) return `${h ? `Pega o kit cedo e depois senta. ${m ? 'Janta o de sempre, sem salada nem fritura.' : 'Um prato a mais de arroz, macarrão ou batata, sem fritura.'}` : 'Come o de sempre.'} Prende o número na camiseta e ${deitaP(p)}.`;
  if (tr) return '';
  if (n === 2) return `${m ? `Carboidrato em toda refeição, ${DIAS[dsem(mais(p.data, -2))]} e ${DIAS[dsem(mais(p.data, -1))]}: arroz, macarrão, batata, pão, fruta. A faixa é de 8 a 12 g por kg de peso por dia.` : h ? 'Come normal, com arroz, macarrão ou pão em toda refeição.' : 'Come normal. Prova curta não pede comida a mais.'} Dorme cedo: a noite que conta é esta.`;
  if (n === 3) return `Separa a roupa e lava. Se for viajar, o tênis${h ? ' e o gel vão' : ' vai'} na mala de mão.`;
  if (n === 4) return `Olha o percurso: onde tem água e onde sobe.${m ? ' Marca o posto mais perto de cada gel.' : ''}`;
  if (n === 5) return `Corta as unhas do pé. Se machucar, ainda dá tempo de sarar.${h ? ' Confere se o tênis é o mesmo dos longões.' : ''}`;
  if (n === 6) return 'Nada de força nem treino a mais. O que faltou não entra mais, e agora só cansa.';
  return '';
}
const semanaP = p => Array.from({length: 7}, (_, i) => { const n = 6 - i, d = mais(p.data, -n), x = pl.dias[d], v = x && !x.foi && !x.perdeu ? x : null; return {n, d, x: v, t: tarefaP(p, n)}; });
function blocoSemana(p) { return `<ol class="passos semana-p" data-vivo="semana">${semanaP(p).map(({n, d, x, t}) => `<li class="${n ? x ? 'f' : '' : 'f fim'}"><b>${maiuscula(DIAS[dsem(d)])} ${dt(d).getDate()}: ${!n ? 'prova' : x ? esc(minusc(titulo(x))) + (x.sub && x.tipo !== 'leve' ? ` ${esc(x.sub)}` : '') : 'folga'}</b>${t ? `<span>${t}</span>` : ''}</li>`).join('')}</ol>`; }

/* ---------- a manhã, hora por hora ---------- */
function manhaP(p) {
  const h = guardaP(p).h, [a, b, c, q, e] = antesP(p), long = p.km > 15, m = p.km > 30, tr = ehTreinoP(p), T = tr ? pl.r ? leveMedio(pl.r) * p.km : 0 : alvoP(p), R1 = T && !tr ? ritmoP(p.km, T) : null, l = [];
  l.push([h - a, cedoP(p) ? 'Acorda e come' : 'Última refeição', long ? `Pão com geleia, banana, café se você já toma: o mesmo dos longões. A faixa é de 1 a 4 g de carboidrato por kg de peso.` : 'Pouco e simples: pão com geleia ou uma banana.']);
  if (long) l.push([h - b, 'Água', 'De 300 a 600 ml, aos poucos. Daí até a largada, só uns goles.']);
  l.push([h - c, 'Chega no lugar', 'Guarda-volumes e banheiro têm fila.']);
  l.push([h - q, 'Aquece', tr ? '5 min de trote. O resto vem na prova.' : m ? '5 min de trote. Numa maratona, os primeiros km terminam o serviço.' : long ? '10 min de trote e 2 retas de 20 s.' : 'De 10 a 15 min de trote e 4 retas de 20 s. Não deixa esfriar.']);
  l.push([h - e, 'Entra na baia', `${tr ? 'Lá atrás, com quem vai devagar.' : R1 ? `Junto de quem corre a ${pace(Math.round(R1.p1))} por km.` : 'No meio, longe de quem larga forte.'}${T > 4500 && !tr ? ' Se já testou, um gel agora, com água.' : ''}`]);
  l.push([h, 'Largada', R1 ? `${R1.k0 > 1 ? `${R1.k0} km` : 'O primeiro km'} a ${pace(Math.round(R1.p0))}. O relógio liga no tapete.` : 'Mais devagar do que dá vontade. O relógio liga no tapete.', 'f']);
  if (R1) for (const k of m ? [10, 21.0975, 30] : long ? [10] : []) l.push([h + R1.ate(k) / 60, k > 21 && k < 22 ? 'Metade' : `${num(k)} km`, k === 10 && (m || long) ? 'Pra quem vai te esperar na rua.' : '']);
  if (T) l.push([h + T / 60, 'Chegada', long ? 'Anda uns 10 min antes de sentar. Come e bebe em até 1 hora.' : 'Trota ou anda uns 10 min antes de parar.', 'f fim']);
  return l;
}
function blocoManha(p) {
  const h = guardaP(p).h;
  return `<div class="feito"><strong>Largada</strong><button class="mm" data-a="largada" data-n="-15" aria-label="Largada 15 min mais cedo" ${h <= 240 ? 'disabled' : ''}>−</button><output data-vivo="o-larga">${horaM(h)}</output><button class="mm" data-a="largada" data-n="15" aria-label="Largada 15 min mais tarde" ${h >= 1260 ? 'disabled' : ''}>+</button></div><ol class="passos manha" data-vivo="manha">${manhaP(p).map(([m, t, s, c = '']) => `<li class="${c}"><i>${horaM(/f/.test(c) ? m : perto5(m))}</i><b>${t}</b>${s ? `<span>${s}</span>` : ''}</li>`).join('')}</ol>`;
}

/* ---------- o que levar ---------- */
function malaP(p) {
  const long = p.km > 15, T = alvoP(p), tr = ehTreinoP(p), g = pl.r ? geisP(tr ? leveMedio(pl.r) * p.km : T).length : long ? -1 : 0, ba = /Buenos Aires/.test(p.nome) || naLista(p)?.cidade === 'Buenos Aires';
  return [['numero', 'Número e 4 alfinetes'], !tr && ['chip', 'Chip, se vier solto no kit'], ['tenis', long ? 'O tênis dos longões' : 'Tênis que você já usa'], ['meia', long ? 'Meia que já correu longe' : 'Meia já usada'], ['roupa', 'Camiseta e short já testados'], g && ['gel', g < 0 ? 'Um gel pra cada 30 min de prova, e mais 1' : `${g} ${g > 1 ? 'géis' : 'gel'}, e mais 1 de reserva`], ['relogio', 'Relógio carregado'], long && ['vaselina', 'Vaselina na virilha, na axila e no mamilo'], long && ['sol', 'Protetor solar e boné'], !tr && ['blusa', 'Blusa velha pra espera da largada'], ['doc', ba ? 'RG ou passaporte. Pra Argentina, CNH não serve' : 'Documento com foto'], !tr && ['seca', 'Roupa seca e chinelo pra depois']].filter(Boolean);
}
function blocoMala(p) { const l = guardaP(p).l; return `<ul class="mala" data-vivo="mala">${malaP(p).map(([k, t]) => `<li><button role="checkbox" aria-checked="${l.includes(k)}" data-a="mala" data-x="${k}"><i>${OK}</i><span>${t}</span></button></li>`).join('')}</ul>`; }
const contaMala = p => { const t = malaP(p), n = t.filter(([k]) => guardaP(p).l.includes(k)).length; return n ? n === t.length ? 'Tudo separado' : `${n} de ${t.length} separados` : `${t.length} coisas`; };

/* ---------- depois dela ---------- */
/* a perna leva dias, e quantos dias depende da distância. se o plano segue, é ele que diz */
function depoisP(p) {
  const n = entre(p.data, hoje), m = p.km > 30, h = p.km > 15, fim = m ? 21 : h ? 10 : 5; if (n > fim + 7) return '';
  const px = Object.keys(pl.dias).filter(d => d > p.data && d >= hoje && vivoEm(d)).sort()[0], x = pl.dias[px];
  if (x) return n > 7 ? '' : `<h2>E agora</h2><p>O plano já conta com esta prova. A próxima corrida é ${/^(hoje|amanhã)$/.test(quando(px)) ? quando(px) : `${DIAS[dsem(px)]}, ${porExtenso(px)}`}: ${esc(minusc(titulo(x)))}.</p>`;
  const l = corridasD().filter(d => d < mais(p.data, -13) && d >= mais(p.data, -55)), meia = Math.round(l.reduce((s, d) => s + E.feitos[d].km, 0) / 12);
  const L = m ? [[0, 'Anda uns 10 min antes de sentar. Come e bebe em até 1 hora.'], [4, 'Sem corrida. Caminhar 20 min solta a perna. Descer escada dói por uns dias, e passa.'], [10, 'Se andar já não dói, trote de 20 a 30 min, dia sim, dia não.'], [fim, `Só leve${meia > 9 ? `, até uns ${meia} km por semana. É metade do que você vinha correndo.` : ', com metade do que você corria por semana.'}`]]
    : h ? [[0, 'Anda uns 10 min antes de sentar. Come e bebe em até 1 hora.'], [3, 'Sem corrida. Caminhar 20 min solta a perna.'], [fim, 'Trote de 20 a 40 min, dia sim, dia não.']]
      : [[0, 'Anda uns 10 min antes de sentar. Come normal.'], [2, 'Folga, ou trote bem leve de 20 a 30 min.'], [fim, 'Corrida leve, do tamanho que você já fazia.']];
  const ja = L.findIndex(([a]) => n <= a);
  return `<h2>Os próximos dias</h2><ol class="passos">${L.map(([a, t], i) => { const d = mais(p.data, a); return `<li class="${i === ja ? 'f' : ''}"><b>${a ? `Até ${DIAS[dsem(d)]}, ${porExtenso(d)}` : n ? 'No dia' : 'Hoje'}</b><span>${t}</span></li>`; }).join('')}<li class="${ja < 0 ? 'f' : ''}"><b>Depois</b><span>Treino forte de novo, se a perna já esqueceu da prova.</span></li></ol><p>Dor num ponto só, que piora ao andar ou não passa em uma semana, é caso de médico.</p>`;
}
/* no fim da linha ainda dá pra abrir o resultado, os próximos dias e tudo o que foi corrido */
function linhasDoFim(p) {
  const l = corridasD(); if (!l.length) return '';
  return `<ul class="linhas">${faz(p.data) ? `<li><button data-a="prova" data-id="${esc(p.id)}"><span><b>Os próximos dias</b><small>Quando voltar a correr, e quanto</small></span>${SETA}</button></li>` : ''}<li><button data-v="viagem"><span><b>O que você correu</b><small>${l.length > 1 ? `As ${l.length} corridas, semana por semana` : 'A sua corrida'}</small></span>${SETA}</button></li></ul>`;
}

/* ---------- a página ---------- */
function contagemP(p) { const n = entre(hoje, p.data); return n > 1 ? `Faltam ${n} dias.` : n === 1 ? 'É amanhã.' : n === 0 ? 'É hoje.' : `Foi há ${-n} ${n === -1 ? 'dia' : 'dias'}.`; }
function topoP(p) {
  const c = naLista(p), W = largura(), t = lim(entre(E.cfg.inicio, hoje) / Math.max(1, entre(E.cfg.inicio, p.data)), 0, 1), D = cidadeDa(p) || [0, '', 'chegada'];
  return `<button class="volta" data-a="volta" aria-label="Voltar">${VOLTA}</button><header class="campo quiz pag prova-t"><h1>${esc(p.nome)}</h1><p class="sub">${maiuscula(DIAS[dsem(p.data)])}, ${porExtenso(p.data)}${c && !p.nome.includes(c.cidade) && !/Rio/.test(p.nome) ? `, em ${c.cidade}` : ''}. ${contagemP(p)}</p><div class="cena-p">${cenaSVG(['', '', ''], D, t, W, 128, true)}</div></header>`;
}
function vProva() {
  const p = provaAberta(), r = pl.r, falta = entre(hoje, p.data), tr = ehTreinoP(p), c = naLista(p), site = p.site || c?.site, a = pl.alvo;
  let h = '';
  /* já correu, ou já passou: a página vira o resultado */
  if (falta < 0 || !falta && faz(p.data)) {
    const f = E.feitos[p.data], s = f?.seg || (E.cfg.marca?.em === p.data ? E.cfg.marca.seg : 0), G = alvoGuardado(p);
    h = f?.km ? `<h2 class="um">${s ? `Você fez em ${tempoP(s)}` : `Você correu ${num(f.km)} km`}</h2><p>${s ? `${pace(Math.round(s / p.km))} por km.${G ? ` O alvo era ${tempoP(G)}.` : ''}` : 'Não tem tempo marcado. No dia da prova dá pra pôr.'}</p>` : `<h2 class="um">Esta já passou</h2><p>${f?.nao ? 'Você marcou que não deu.' : 'Você ainda não marcou se correu.'}</p>`;
    return topoP(p) + `<section class="papel">${h}<button class="vazio largo" data-dia="${p.data}">Abrir o dia da prova</button>${f?.km ? depoisP(p) : ''}</section>`;
  }
  if (tr) {
    const L = r && [r.leve[0] * p.km, r.leve[1] * p.km];
    h = `<h2 class="um">Esta é treino</h2><p>Fica ${entre(p.data, a.data)} dias antes ${esc(a.nome.replace(/^(\d)/, 'dos $1').replace(/^(Maratona|Meia)/, 'da $1').replace(/^(?!da |dos )/, 'da '))}. Entra no lugar do longão: corre leve e guarda a perna.</p>${L ? `<p>De ${pace(r.leve[0])} a ${pace(r.leve[1])} por km, dá de ${tempoP(Math.round(L[0] / 60) * 60)} a ${tempoP(Math.round(L[1] / 60) * 60)}.</p>` : ''}<h2>O que testar nela</h2><ul class="mudou"><li>O café da manhã, na mesma hora em que você vai comer na prova principal.</li>${p.km > 12 ? '<li>O gel, com a água do posto, sem parar de correr.</li>' : ''}<li>A roupa e o tênis, do começo ao fim. O que incomodar aqui, não vai.</li></ul>`;
  } else {
    const T = alvoP(p), t = Object.values(pl.dias).find(x => x.tipo === 'teste' && x.data >= hoje && x.data < p.data), e = T && ritmoP(p.km, T);
    h = T ? `<div class="alvo"><div class="feito"><strong>Seu alvo</strong><button class="mm" data-a="alvo" data-n="-1" aria-label="Alvo mais rápido" ${T <= baseP(p) * .8 ? 'disabled' : ''}>−</button><output data-vivo="o-alvo"${passoP(p) < 60 && T > 3400 ? ' class="lg"' : ''}>${tempoP(T)}</output><button class="mm" data-a="alvo" data-n="1" aria-label="Alvo mais lento" ${T >= baseP(p) * 1.4 ? 'disabled' : ''}>+</button></div><div data-vivo="alvo"><p><b>${pace(Math.round(T / p.km))} por km.</b> ${dizAlvo(p)}</p>${T !== baseP(p) ? `<button class="texto" data-a="alvo" data-n="0">Voltar pra ${tempoP(baseP(p))}</button>` : ''}</div></div>`
      : `<h2 class="um">O seu tempo</h2><p>${t ? `Sai do teste de 5 km, em ${porExtenso(t.data)}.` : 'Sai de um tempo seu.'} Se já tem um de 5 km pra cima, dos últimos meses, me conta e ele aparece aqui.</p><button class="vazio largo" data-a="qmuda" data-x="tempo">Contar um tempo</button>`;
    h += `<h2>Estação por estação</h2>${e ? '' : '<p class="mudo">Sem ritmo medido, vai pelo esforço.</p>'}${linhaP(p)}<div class="comida-p" data-vivo="comida">${comidaP(p)}</div>`;
  }
  const S = semanaP(p), n = S.filter(q => q.x && q.n).length, km = S.reduce((s, q) => s + (q.x && q.n ? q.x.km : 0), 0), g = guardaP(p), [an] = antesP(p);
  return topoP(p) + `<section class="papel">${h}<div class="dobras">${tr ? '' : dobraH('psem', 'A semana da prova', n ? `Dia por dia: ${n} ${n > 1 ? 'corridas curtas' : 'corrida curta'}, ${num(Math.round(km))} km` : 'O que fazer em cada dia', blocoSemana(p), falta < 14)}${dobraH('pman', 'A manhã da prova', `<span data-vivo="pman">${cedoP(p) ? 'Acorda' : 'Come'} às ${horaM(g.h - an)}, larga às ${horaM(g.h)}</span>`, blocoManha(p), falta < 4)}${dobraH('pmala', 'O que levar', `<span id="mala-n">${contaMala(p)}</span>`, blocoMala(p), falta < 7)}</div>${site ? `<ul class="linhas"><li><a href="${esc(site)}" target="_blank" rel="noopener"><span><b>Site oficial</b><small>Percurso, retirada do kit e horário da largada</small></span>${SETA}</a></li></ul>` : ''}${p.id !== a.id ? '<button class="texto" data-a="tiraprova">Tirar do caminho</button>' : ''}</section>`;
}
/* na semana da prova, Hoje também diz o que fazer */
function linhaProvaPerto(d) {
  const p = pl.provas.find(q => q.data > d && entre(d, q.data) < 7 && !ehTreinoP(q)); if (!p || d < hoje) return ''; const n = entre(d, p.data), t = tarefaP(p, n);
  return `<li><button data-a="prova" data-id="${esc(p.id)}"><i class="bola a"></i><span><b>${d === hoje ? n === 1 ? 'A prova é amanhã' : `Faltam ${n} dias pra prova` : n === 1 ? 'Véspera da prova' : `${n} dias antes da prova`}</b><small>${t}</small></span>${SETA}</button></li>`;
}

/* quem escolheu um alvo vê o alvo no topo do dia da prova, e não o que caberia hoje */
function comAlvo(x, r) {
  const p = x.tipo === 'prova' && x.passos[0].z !== 'leve' && pl.r && pl.provas.find(q => q.data === x.data), T = p && alvoGuardado(p);
  return T ? {...r, sub: `${num(x.km)} km a ${pace(Math.round(T / p.km))} por km`, t: `Seu alvo: ${tempoP(T)}`} : r;
}

/* ---------- os botões ---------- */
function mexeAlvo(n) {
  const p = provaAberta(), b = baseP(p), k = chaveP(p), a = {...E.cfg.alvos}, T = n ? lim(alvoP(p) + n * passoP(p), Math.ceil(b * .8 / passoP(p)) * passoP(p), Math.floor(b * 1.4 / passoP(p)) * passoP(p)) : b;
  delete a[p.id]; if (T === b) delete a[k]; else a[k] = T; if (Object.keys(a).length) E.cfg.alvos = a; else delete E.cfg.alvos;
  salva(); trocaP();
}
/* troca só os pedaços que mudaram. o botão que a pessoa está apertando continua o mesmo, e o dedo não se perde */
function trocaP() {
  const nova = document.createElement('div'), foco = document.activeElement; nova.innerHTML = gruda(vProva());
  for (const b of $$('[data-vivo]', nova)) { const a = $(`#tela [data-vivo="${b.dataset.vivo}"]`); if (!a) continue; if (a.tagName === 'OUTPUT') a.textContent = b.textContent; else a.replaceWith(b); }
  for (const b of $$('.mm[data-a]', nova)) { const a = $(`#tela .mm[data-a="${b.dataset.a}"][data-n="${b.dataset.n}"]`); if (a) a.disabled = b.disabled; }
  /* o botão de voltar pro de hoje some depois do toque: o foco vai pro vizinho */
  if (foco && !foco.isConnected) $('#tela .alvo .mm')?.focus({preventScroll: true});
}
/* segurar o dedo no mais ou no menos anda mais rápido */
let seguraP = 0, andouP = false;
const soltaP = () => { clearInterval(seguraP); clearTimeout(seguraP); seguraP = 0; };
document.addEventListener('pointerdown', e => { const b = e.target.closest?.('.mm[data-a=alvo],.mm[data-a=largada]'); if (!b || b.disabled) return; soltaP(); andouP = false; seguraP = setTimeout(() => { andouP = true; seguraP = setInterval(() => { if (!b.isConnected || b.disabled) return soltaP(); ACOES_P[b.dataset.a](b, true); }, 95); }, 420); });
/* o clique que vem de soltar o dedo não conta. se o dedo saiu do botão, ele nem vem, e o próximo tem que valer */
for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, () => { soltaP(); if (andouP) setTimeout(() => { andouP = false; }, 400); });
const ACOES_P = {
  prova: b => { provaId = b.dataset.id; abrePag('prova'); },
  tiraprova: () => { const p = provaAberta(), c = copia(E.cfg), de = trilhoDe(pl); c.provas = c.provas.filter(q => q.id !== p.id); guardaAntes(`${p.nome} fora do caminho`, c, E.feitos); E.cfg = c; calcula(); salva(); marcaEnvio(); veioDe = de; pilha = []; vai('caminho'); avisa(`${p.nome} saiu do caminho.`, 'Desfazer', desfaz); },
  alvo: (b, seguro) => { if (andouP && !seguro) { andouP = false; return; } mexeAlvo(+b.dataset.n); },
  largada: (b, seguro) => { if (andouP && !seguro) { andouP = false; return; } const p = provaAberta(); poeP(p, {h: lim(guardaP(p).h + +b.dataset.n, 240, 1260)}); trocaP(); },
  mala: b => { const p = provaAberta(), k = b.dataset.x, l = guardaP(p).l, sim = !l.includes(k); poeP(p, {l: sim ? [...l, k] : l.filter(x => x !== k)}); b.setAttribute('aria-checked', sim); $('#mala-n').textContent = contaMala(p); }
};
