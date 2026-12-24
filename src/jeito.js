/* jeito.js: como fazer o treino de um dia, e o que comer antes dele. Cada linha sai dos números do próprio treino */

/* ---------- as páginas de dentro abrem por cima, e a volta cai no mesmo lugar ---------- */
let pagDe = null;
const PAGS = /^(prova|forca|livro|ciencia)$/;
function abrePag(v) { if (!PAGS.test(vista)) pagDe = {v: vista, y: scrollY, dia, sem: semSel}; vai(v); }
function voltaPag() {
  const o = pagDe || {v: 'caminho', y: 0}; pagDe = null; vai(o.v);
  if (o.v === 'hoje' && o.dia !== dia) { dia = o.dia; pinta(); } if (o.v === 'caminho' && o.sem >= 0) mostraSemana(o.sem);
  scrollTo(0, o.y);
}
/* a dobra guarda se a pessoa abriu ou fechou, enquanto o app estiver aberto */
const dobrasA = {};
const dobraH = (k, tit, sub, corpo, aberta) => `<details class="dobra" data-dobra="${k}"${dobrasA[k] ?? aberta ? ' open' : ''}><summary><span><b>${tit}</b>${sub ? `<small>${sub}</small>` : ''}</span></summary><div class="dobra-c">${corpo}</div></details>`;
document.addEventListener('click', e => { const d = e.target.closest?.('summary')?.parentElement; if (d?.dataset.dobra) dobrasA[d.dataset.dobra] = !d.open; });

/* ---------- contas pequenas ---------- */
const minusc = t => t.replace(/^[LTFVC]/, m => m.toLowerCase()), semMeio = k => num(Math.round(k * 2) / 2), dizM = km => km < 1 ? `${Math.round(km * 1000)} m` : `${num(km)} km`;
const cronom = s => s < 59.5 ? `${Math.round(s)} s` : tempoC(Math.round(s)), dizMin = m => m < 60 ? `${m} min` : comHora(m), ordinal = (n, f) => `${n}${f ? 'ª' : 'º'}`;
/* quanto dura, em segundos. sem ritmo medido, a conta usa um corredor médio e serve só pra decidir, nunca pra mostrar */
const duraT = x => duracao(x), duraMais = x => { const d = duracao(x); return Number.isFinite(d) ? d : tempoT(x.passos, null); };
const leveMedio = r => Math.round((r.leve[0] + r.leve[1]) / 2);
/* ritmo do jeito que a pessoa lê: por km na rua, km/h na esteira, nada na trilha */
const ritmoLido = (s, x) => x.onde === 'esteira' ? `${kmh(s)} km/h` : `${pace(Math.round(s))} por km`;
/* gel no treino: um a cada 40 min, e nenhum colado no fim */
const geisT = seg => { const l = []; for (let m = 40; m <= seg / 60 - 15; m += 40) l.push(m); return l; };
function geisDoTreino(x) {
  const d = duraT(x), r = pl.r; if (!(d > 4500)) return ''; const l = geisT(d), km = m => semMeio(m * 60 / leveMedio(r)), onde = m => !r || x.onde === 'esteira' || x.tipo !== 'longo' && x.tipo !== 'leve' ? `aos ${dizMin(m)}` : `no km ${km(m)}`;
  return l.length ? `Passa de 75 min: leva ${l.length > 1 ? `${l.length} géis` : 'um gel'}, ${lista(l.map(onde))}, sempre com água.` : '';
}
const antesD = d => vivoEm(mais(d, -1)) && (ehForte(pl.dias[mais(d, -1)]) || pl.dias[mais(d, -1)].tipo === 'longo') ? pl.dias[mais(d, -1)] : null;
const depoisD = d => pesaD(mais(d, 1)) ? pl.dias[mais(d, 1)] : null;
const naProva = p => /^Maratona de Buenos Aires$/.test(p.nome) ? 'em Buenos Aires' : `${/^\d/.test(p.nome) ? 'nos' : 'na'} ${esc(p.nome)}`, praProva = p => `${/^\d/.test(p.nome) ? 'pros' : 'pra'} ${esc(p.nome)}`, cadaUm = km => km === 1 ? 'Cada km' : `Cada ${dizM(km)}`;
/* a tela pode estar num dia que não é hoje: aí ontem é o dia anterior */
const ontemFoi = (d, a) => `${d === hoje ? 'Ontem' : 'No dia anterior'} ${d > hoje ? 'tem' : 'foi'} ${oTreino(a)}`, amanhaTem = (d, z) => `${d === hoje ? 'Amanhã' : 'No dia seguinte'} ${d < hoje ? 'tinha' : 'tem'} ${oTreino(z)}`;
const oTreino = x => x.tipo === 'prova' ? `a ${esc(x.nome)}`.replace(/^a (\d|21K)/, 'os $1') : esc(minusc(titulo(x))).replace(/ × /g, '\u00a0×\u00a0');

const comArtigo = x => (/longo|teste/.test(x.tipo) ? 'o ' : '') + oTreino(x);

/* ---------- o que o último treino do mesmo tipo ensinou ---------- */
const familiaT = t => FORTES.includes(t) ? 'forte' : t;
const ultimoIgual = (tipo, ate) => Object.keys(E.feitos).filter(d => d < ate && faz(d) && pl.dias[d] && familiaT(pl.dias[d].tipo) === familiaT(tipo)).sort().pop();
function daUltima(x) {
  const d = ultimoIgual(x.tipo, x.data), s = d && E.feitos[d].sente, r = pl.r, k = familiaT(x.tipo); if (!s || s === 'medida' || entre(d, x.data) > 28) return '';
  const q = `${DIAS[dsem(d)]}, dia ${dt(d).getDate()},`;
  if (s === 'sofrido') return k === 'leve' ? `O leve de ${q} foi sofrido. ${r ? `Desta vez, fica em ${ritmoLido(r.leve[1], x)}` : 'Desta vez, vai mais devagar'}, mesmo que pareça lento.` : k === 'longo' ? `O longão de ${q} foi sofrido. Desta vez, sai ainda mais devagar e come antes.` : k === 'forte' ? `O treino forte de ${q} foi sofrido. Se pesar desta vez, tira um ou dois do fim.` : '';
  return k === 'forte' ? `O treino forte de ${q} sobrou. Não acelera por isso: o plano já sobe sozinho.` : '';
}
/* a maior corrida antes deste dia, feita ou marcada no plano */
function maiorAntes(d) { let m = {km: E.cfg.maior || 0, d: null}; for (const z in E.feitos) if (z < d && E.feitos[z].km > m.km) m = {km: E.feitos[z].km, d: z}; for (const z in pl.dias) if (z >= hoje && z < d && !E.feitos[z] && vivoEm(z) && pl.dias[z].km > m.km) m = {km: pl.dias[z].km, d: z}; return m; }

/* ---------- como fazer, treino por treino ---------- */
const FOLEGO = {p42: 'um pouco mais firme que o leve, e a frase já sai mais curta', p21: 'firme, só saem frases curtas', limiar: 'firme, só saem frases curtas', p10: 'forte e controlado, saem poucas palavras', p5: 'forte, saem duas ou três palavras', tiro: 'forte, saem duas ou três palavras'};
const JEITO = {
  /* firme sem parar */
  continuo(x, r) {
    const f = x.passos.find(p => p.fase === 'forte'), z = r && x.onde !== 'trilha' ? r[f.z] || r.limiar : 0, l = [];
    l.push(z ? `Trava em ${ritmoLido(z, x)} e fica. Os primeiros 5 min têm que parecer fáceis demais.` : 'Os primeiros 5 min têm que parecer fáceis demais. Firme é o ritmo em que só saem frases curtas.');
    if (z && x.onde !== 'esteira') l.push(`${quanto(f)} dão uns ${num(Math.round(f.min * 60 / z * 2) / 2)} km. Escolhe um trecho sem semáforo.`);
    l.push('Na metade, testa uma frase curta. Se só sai palavra solta, alivia uns 5 s por km.');
    l.push('Se quebrar antes do fim, trota 1 min e retoma. Vale quase igual.');
    return l;
  },
  /* firme e depois rápido */
  mistura(x, r) {
    const f = x.passos.find(p => p.fase === 'forte'), b = x.passos.find(p => p.x), t = b.de[0], z = r && x.onde !== 'trilha' ? r : null, l = [];
    l.push(z ? `Primeiro, ${quanto(f)} a ${ritmoLido(r.limiar, x)}, sem parar. Guarda um pouco: ainda tem os tiros.` : `Primeiro, ${quanto(f)} firme, sem parar. Guarda um pouco: ainda tem os tiros.`);
    l.push(z ? `Trota 3 min e faz os ${b.x} de ${quanto(t)}. Cada um sai em ${cronom(t.km * (r[t.z] || r.tiro))}.` : `Trota 3 min e faz os ${b.x} de ${quanto(t)}, forte e solto.`);
    l.push('A perna vai estar pesada no primeiro tiro. No segundo ela acorda.');
    l.push('Se a parte firme já foi no limite, para nela e volta trotando. Já valeu.');
    return l;
  },
  /* 1 km firme, 1 km leve */
  alternado(x, r) {
    const b = x.passos.find(p => p.x), z = r && x.onde !== 'trilha' ? r.p21 : 0, l = [];
    l.push(z ? `Cada km firme sai em ${cronom(z)}. O primeiro tem que parecer fácil: são ${b.x}.` : `O firme é o ritmo que você seguraria numa meia. O primeiro tem que parecer fácil: são ${b.x}.`);
    l.push(`O km leve é leve mesmo${r && x.onde !== 'trilha' ? `, de ${ritmoLido(leveMedio(r), x)} pra mais` : ''}, mas correndo. É nele que o corpo aprende a descansar sem parar.`);
    l.push('Se o leve não te devolver o fôlego, o firme passou do ponto. Alivia uns 5 s por km no próximo.');
    if (geisDoTreino(x)) l.push(geisDoTreino(x));
    return l;
  },
  /* 1, 2, 3, 2, 1 */
  escada(x, r) {
    const l = [];
    l.push('Os de 1 min são os mais rápidos. No de 3, segura: ele é o que cansa.');
    l.push('Na descida, os tempos são os mesmos da subida. Se saírem mais lentos, o começo foi forte demais.');
    l.push('O trote entre eles é corrida bem devagar. Se só der pra andar, tira o pé no próximo.');
    l.push(x.onde === 'esteira' ? 'Na esteira, deixa os três ritmos anotados antes de começar.' : 'Marca os minutos no relógio e esquece a distância.');
    return l;
  },
  leve(x, r) {
    const l = [], a = antesD(x.data), z = depoisD(x.data), p = z ? null : proxPesa(x.data), retas = x.passos.find(p => p.x && p.de[0].nome === 'Reta'), d = duraT(x), g = geisDoTreino(x);
    if (retas) {
      l.push(`Primeiro, ${quanto(x.passos[0])} leves de verdade. As retas são só no fim, num trecho plano${r && !/esteira|trilha/.test(x.onde) ? ` de uns ${Math.round(20 / (r.tiro * .92) * 100) * 10} m` : ''}.`);
      l.push('Cada reta: 5 s acelerando, 10 s rápido e solto, 5 s tirando o pé. Não é tiro.');
      l.push('Se a próxima começar com você ofegante, a anterior foi forte demais. Trota mais um pouco.');
    } else l.push(r && x.onde !== 'trilha' ? `De vez em quando, fala uma frase inteira em voz alta. Saiu picada, passa pra ${ritmoLido(r.leve[1], x)}.` : 'De vez em quando, fala uma frase inteira em voz alta. Saiu picada, tá rápido.');
    if (g) l.push(g); else if (d > 3600) l.push('Passa de 1 hora: leva água, ou passa por um bebedouro na metade.');
    if (z) l.push(`${amanhaTem(x.data, z)}. Termina com vontade de correr mais.`); else if (p && !retas) l.push(`O próximo treino que pesa é ${comArtigo(pl.dias[p])}, ${emDiaF(p)}. O que você acelerar aqui falta lá.`);
    if (a) l.push(`${ontemFoi(x.data, a)}. O primeiro km é o mais lento de todos, só pra perna soltar.`); else if (l.length < 2) l.push('O primeiro km é o mais lento de todos. A perna leva uns 10 min pra esquentar.');
    if (l.length < 3) l.push(x.onde === 'esteira' ? 'Muda a velocidade um pouquinho a cada 10 min. Perna parada no mesmo ritmo cansa mais cedo.' : 'Na subida, encurta o passo e deixa o ritmo cair. O esforço é que fica igual.');
    return l;
  },
  longo(x, r) {
    const l = [], n = x.km < 9 ? 2 : 3, bl = x.passos[1]?.x ? x.passos[1] : null, fim = bl ? null : x.passos[1], m = maiorAntes(x.data), d = duraT(x), ensaio = x.porque === PORQUE.ensaio;
    l.push(r && x.onde !== 'trilha' ? `Os primeiros ${n} km a ${ritmoLido(r.leve[1], x)}, os mais lentos do dia. Depois, deixa chegar em ${ritmoLido(leveMedio(r), x)}.` : `Os primeiros ${n} km têm que parecer lentos demais. O ritmo certo do resto é o que deixa conversar.`);
    if (bl) l.push(`${x.passos[0].km ? `Do km ${num(x.passos[0].km)} em diante` : `Depois de ${quanto(x.passos[0])}`} são ${bl.x} blocos de ${dizM(bl.de[0].km)}${r && x.onde !== 'trilha' ? ` a ${ritmoLido(r[bl.de[0].z], x)}` : ', um pouco mais firmes que o leve'}, com 1 km leve entre eles. Se o segundo não encaixar, termina leve.`);
    if (ensaio) l.push('Faz tudo como no dia: o que comer antes, o gel, a roupa e o tênis. Se algo incomodar, dá tempo de trocar.');
    if (fim) l.push(`No km ${num(x.km - fim.km)} troca pra ${r && x.onde !== 'trilha' ? ritmoLido(r[fim.z], x) : 'um ritmo um pouco mais firme'} e segura até o ${num(x.km)}. Se não encaixar em 1 km, volta pro leve e termina assim.`);
    const s = duraMais(x); l.push(d ? geisDoTreino(x) || 'Fica abaixo de 75 min, então gel não precisa. Água, se estiver calor.' : s > 5400 ? 'Passa de 75 min, então leva gel: o primeiro aos 40 min e outro a cada 40, sempre com água.' : s > 3600 ? 'Se passar de 75 min correndo, toma um gel aos 40, com água.' : `Com ${num(x.km)} km, gel não precisa. Água, se estiver calor.`);
    if (x.km > m.km + .4 && m.km) l.push(`Vai ser o seu maior até aqui, ${num(x.km - m.km)} km a mais${m.d ? ` que o de ${porExtenso(m.d)}` : ''}. Se pesar, anda 1 min e volta a correr. Conta igual.`);
    else if (!fim && !bl) l.push('Se cansar antes da metade, começou rápido. Anda 1 min, respira e recomeça mais lento.');
    return l;
  },
  limiar(x, r) {
    const b = x.passos.find(p => p.x), sobe = x.passos.find(p => p.nome === 'Sobe o ritmo'), l = [];
    if (sobe) {
      const a = x.passos[0].km, c = x.passos[2];
      l.push(`Troca de ritmo no km ${num(a)} e no km ${num(a + sobe.km)}. O começo tem que parecer lento demais.`);
      l.push(`O último trecho, ${dizM(c.km)}${r && x.onde !== 'trilha' ? ` a ${ritmoLido(r.limiar, x)}` : ''}, é o mais rápido do dia.`);
      l.push(`Se chegar nele já no limite, ${r && x.onde !== 'trilha' ? `fica em ${ritmoLido(r.p42, x)}` : 'fica no ritmo do meio'} até o fim. Também conta.`); return l;
    }
    if (!b) return JEITO.ritmo(x, r); const f = b.de[0], z = r && x.onde !== 'trilha' ? r[f.z] || r.limiar : 0, n = b.x, desc = b.de[1];
    if (f.km) l.push(z ? `${cadaUm(f.km)} sai em ${cronom(f.km * z)}. Se o primeiro der menos de ${cronom(f.km * (z - 8))}, foi rápido demais.` : `O primeiro bloco tem que terminar com sobra. Se ele já apertou, os outros ${n - 1} não saem.`);
    else l.push(z ? `Cada ${quanto(f)} dá uns ${Math.round(f.min * 60 / z * 100) * 10} m. O primeiro bloco tem que terminar com sobra.` : 'O primeiro bloco tem que terminar com sobra.');
    l.push('No meio do bloco, testa uma frase curta. Se só sai palavra solta, alivia uns 5 s por km.');
    if (n > 2) l.push(`Se no ${ordinal(Math.ceil(n / 2) + 1)} o ritmo fugir, faz o que falta ${z ? `a ${ritmoLido(r.p21, x)}, no ritmo de meia` : 'um pouco mais devagar'}. Vale quase igual.`);
    l.push(`Nos ${quanto(desc)} de descanso, trota. Se só der pra andar, o bloco saiu forte.`);
    return l;
  },
  tiro(x, r) {
    const b = x.passos.find(p => p.x); if (!b) return JEITO.ritmo(x, r);
    const f = b.de[0], z = r && x.onde !== 'trilha' ? r[f.z] || r.tiro : 0, n = b.x, desc = b.de[1], l = [];
    if (z && f.km) l.push(`${cadaUm(f.km)} sai em ${cronom(f.km * z)}${x.onde === 'pista' ? f.km > .4 ? `, ou ${cronom(.4 * z)} por volta` : '' : f.km >= .8 ? `, com ${cronom(f.km * z / 2)} na metade` : ''}.${/pista|esteira/.test(x.onde) ? '' : ' Mede o trecho uma vez, e vai e volta nele.'}`);
    l.push(`Os dois primeiros têm que parecer fáceis. Se o 1º já sair no limite, o ${ordinal(n)} não sai.`);
    if (z && f.km) l.push(`Se um passar de ${cronom(f.km * (z + 10))}, dá mais 1 min de descanso. Se o seguinte passar também, o treino acabou.`); else l.push('Se um sair bem mais lento que o anterior, dá mais 1 min de descanso. Se o seguinte também sair, o treino acabou.');
    l.push(`Os ${quanto(desc)} de descanso são de trote. Só sai pro próximo quando der pra falar uma frase.`);
    return l;
  },
  ritmo(x, r) {
    const b = x.passos.find(p => p.x), c = x.passos.find(p => p.fase === 'forte' && !p.x), f = b ? b.de[0] : c, z = r && x.onde !== 'trilha' && f ? r[f.z] : 0, l = [], p = pl.provas.find(q => q.data > x.data && modoDa(q, pl.alvo) === 'valendo') || pl.alvo, falta = entre(x.data, p.data);
    if (x.porque === PORQUE.afia) {
      l.push(z && f.km ? `${cadaUm(f.km)} sai em ${cronom(f.km * z)}, cravado. A perna vai pedir mais, e a resposta é não.` : 'No ritmo da prova, cravado. A perna vai pedir mais, e a resposta é não.');
      l.push(`Terminou querendo mais um? É sinal de que tá no ponto. ${b ? `São ${b.x} e acabou.` : ''}`.trim());
      l.push(`${falta === 1 ? 'Falta 1 dia' : `Faltam ${falta} dias`} ${praProva(p)}. Treino a mais agora não vira velocidade, só cansaço.`); return l;
    }
    if (b) l.push(z && f.km ? `${cadaUm(f.km)} sai em ${cronom(f.km * z)}. O primeiro vai parecer lento, e na prova vai ser igual.` : 'É o ritmo que você quer segurar na prova. O primeiro bloco vai parecer lento, e lá vai ser igual.');
    else l.push(z ? `Trava em ${ritmoLido(z, x)}. Os 2 primeiros km vão parecer lentos, e na prova vai ser igual.` : 'É o ritmo que você quer segurar na prova. Os 2 primeiros km vão parecer lentos, e lá vai ser igual.');
    l.push(x.onde === 'esteira' ? 'Na esteira o ritmo já vem travado. Presta atenção na respiração, que é ela que você vai reconhecer na rua.' : z ? 'Olha o relógio uma vez por km. Até 5 s pra cima ou pra baixo tá certo.' : `Sem tempo medido, quem manda é o fôlego: ${FOLEGO[f?.z] || FOLEGO.p21}.`);
    l.push(`Vai com o tênis, a meia e o short que você quer usar ${naProva(p)}.`);
    if (geisDoTreino(x)) l.push(geisDoTreino(x)); else if (b) l.push(`No descanso, trota os ${quanto(b.de[1])}. Parar de vez esfria a perna.`);
    return l;
  },
  subida(x, r) {
    const b = x.passos.find(p => p.x), f = b?.de[0], n = b?.x || 6, s = f?.seg || (f?.min || .5) * 60, m = Math.round(s * 1000 / (r ? r.tiro * 1.1 : 340) / 10) * 10, l = [];
    l.push(x.onde === 'esteira' ? 'Sobe a inclinação antes de acelerar, e solta a barra. Quem segura nela não faz força.' : `Acha uma subida de uns ${m} m que dê pra correr inteira. Viaduto serve, rampa de garagem é demais.`);
    l.push(`Marca onde parou na primeira. As outras ${n - 1} têm que chegar no mesmo ponto.`);
    l.push('Passo curto, braço puxando, olho uns 10 m na frente. Ritmo aqui não diz nada.');
    if (x.onde !== 'esteira') l.push('Volta andando. Descer correndo é o que deixa a coxa doída no dia seguinte.');
    return l;
  },
  variado(x, r) {
    const b = x.passos.find(p => p.x); if (!b) return JEITO.leve(x, r);
    const f = b.de[0], n = b.x, h = Math.floor(n / 2), s = f.seg || f.min * 60 || 0, l = [];
    if (f.km) return JEITO.tiro(x, r);
    l.push(r && !/trilha|esteira/.test(x.onde) ? `${maiuscula(quanto(f))} rápido dá uns ${Math.round(s / r.tiro * 100) * 10} m. Se preferir, vai de poste em poste, no esforço de uma prova de 5 km.` : 'O esforço do rápido é o de uma prova de 5 km: saem duas ou três palavras, não uma frase.');
    l.push('No trote, corre bem devagar, mas corre. Se precisar andar, o rápido passou do ponto.');
    if (n > 3) l.push(`Depois do ${ordinal(h)}, vê se dá pra fazer mais ${n - h} iguais. Se não der, alivia nos que faltam.`);
    return l;
  },
  teste(x, r) {
    return ['Escolhe um percurso plano e sem semáforo. Na pista, são 12 voltas e meia.', `O primeiro km sai mais lento do que a vontade pede${r ? `, perto de ${pace(Math.round(r.t5 / 5) + 5)}` : ''}. No km 3 aperta, e no último vai no que tiver.`, ...(r ? [`Hoje você faria perto de ${cronom(Math.round(r.t5 / 5) * 5)}. É o número a bater.`] : []), 'Na volta, toca em Corri. O app pergunta quanto deu, e os treinos seguintes já saem com ritmo.'];
  },
  anda(x) {
    const b = x.passos.find(p => p.x), l = [], fim = Object.values(pl.dias).filter(y => y.tipo === 'anda' && y.data > x.data && !y.passos.some(p => p.x)).sort((a, c) => a.data < c.data ? -1 : 1)[0];
    if (b) {
      const c = b.de[0], corre = b.x * (c.min || c.seg / 60);
      l.push(`Corre tão devagar que dê pra conversar. Cansou antes da ${ordinal(Math.min(3, b.x), 1)} volta, tá rápido.`);
      l.push(`Não pula a caminhada quando sobrar fôlego. São ${b.x} voltas, e é ela que leva até a última.`);
      l.push(`Somando, são ${num(corre)} min correndo.${fim ? ` Em ${porExtenso(fim.data)}, viram ${num(fim.passos[fim.passos.length - 1].min)} sem parar.` : ''}`);
    } else { l.push('Começa mais devagar do que nas semanas anteriores. Agora não tem caminhada pra descansar no meio.'); l.push('Se precisar andar, anda 1 min e volta. Conta igual.'); l.push('Os 5 min andando no começo não são opcionais: é ali que a perna acorda.'); }
    return l;
  },
  prova(x, r) {
    const p = pl.provas.find(q => q.data === x.data) || pl.alvo, a = pl.alvo, l = [];
    if (x.passos[0].z === 'leve') return [`Larga lá atrás e corre ${r ? `de ${pace(r.leve[0])} a ${pace(r.leve[1])} por km` : 'leve'}, como num longão.`, `Testa o café da manhã, o gel e a roupa que vão ${praProva(a)}.`, `Faltam ${entre(x.data, a.data)} dias pra ela. Passar gente aqui não vale nada.`];
    const T = alvoP(p), e = T && ritmoP(p.km, T), g = T ? geisP(T) : [];
    l.push(e ? `Os primeiros ${e.k0 > 1 ? `${e.k0} km saem` : '1.000 m saem'} a ${pace(Math.round(e.p0))} por km, mesmo que dê pra mais. Depois, ${pace(Math.round(e.p1))}.` : 'O primeiro quarto da prova tem que parecer fácil demais. Se não parecer, segura.');
    if (g.length) l.push(`${g.length} géis, um a cada 30 min, com água. O primeiro no km ${semMeio(e.em(1800))}.`); else if (!T && p.km > 15) l.push('Gel a cada 30 min, o primeiro aos 30, sempre com água.');
    if (p.km < 15) l.push('Aquece de verdade antes: de 10 a 15 min de trote e 4 retas de 20 s.');
    l.push('Liga o relógio quando pisar no tapete, não quando ouvir a largada.');
    return l;
  },
  /* treino montado na conversa: repetição, escada de partes fortes ou um bloco só */
  livre(x, r) {
    if (x.tipo === 'leve') return JEITO.leve(x, r);
    const B = x.passos.filter(p => p.x), F = x.passos.filter(p => !p.x && p.fase === 'forte'), z = f => r && x.onde !== 'trilha' && !Array.isArray(r[f.z]) && r[f.z] || 0, dura = f => tempoT([f], r), a = antesD(x.data), l = [];
    const forte = Math.round((B.reduce((s, p) => s + p.x * dura(p.de[0]), 0) + F.reduce((s, f) => s + dura(f), 0)) / 60), tudo = Math.round(tempoT(x.passos, r) / 60), emKm = x.passos.some(p => p.km || p.de?.some(q => q.km));
    if (B.length) {
      const b = B[0], c = B.map(p => p.de[0]).find(f => f.km && z(f));
      if (B.length > 1) l.push(`São ${lista(B.map(p => `${p.x} de ${quanto(p.de[0])}`))}. Guarda perna pro segundo bloco.`); else l.push(`São ${b.x} vezes. ${b.x > 2 ? `Os dois primeiros têm que parecer fáceis, senão o ${ordinal(b.x)} não sai.` : 'O primeiro tem que terminar com sobra.'}`);
      if (c) l.splice(B.length > 1 ? 1 : 0, 0, `${cadaUm(c.km)} sai em ${cronom(c.km * z(c))}.`);
    } else if (F.length > 1) {
      const m = F.reduce((q, f) => dura(f) > dura(q) ? f : q), u = F[F.length - 1], mesma = f => quanto(f) === quanto(F[0]) && f.z === F[0].z;
      if (dura(m) > dura(F[0]) + 5) { const v = F.filter(f => quanto(f) === quanto(m)).length > 1; l.push(`${v ? 'As partes' : 'A parte'} de ${quanto(m)}${z(m) ? `, a ${ritmoLido(z(m), x)},` : ''} ${v ? 'são as mais longas. Chega nelas' : 'é a mais longa. Chega nela'} com fôlego de sobra.`); } else l.push(`São ${F.length} partes fortes${F.every(mesma) ? ` de ${quanto(u)}${z(u) ? `, a ${ritmoLido(z(u), x)}` : ''}` : ''}. A primeira tem que parecer fácil, senão a última não sai.`);
      if (mesma(u) && !F.every(mesma)) l.push(`A última de ${quanto(u)} tem que sair igual à primeira. Se sair mais lenta, o começo foi rápido demais.`);
    } else if (F.length) {
      const f = F[0], q = z(f);
      l.push(q ? `São ${quanto(f)} a ${ritmoLido(q, x)}${f.km ? `, uns ${dizMin(Math.round(dura(f) / 60))} sem parar` : ''}. O começo dessa parte tem que parecer lento.` : `São ${quanto(f)} sem parar. O esforço é ${FOLEGO[f.z] || FOLEGO.p21}.`);
      l.push(`Na metade, testa uma frase curta. Se não sair nada, alivia${q && x.onde !== 'esteira' ? ' uns 5 s por km' : ''}.`);
    }
    if (forte > 1) l.push(r || !emKm ? `De ${dizMin(tudo)}, ${forte}${tudo < 60 ? '' : ' min'} são fortes. O resto vai leve de verdade, senão eles não saem.` : 'Só a parte forte é forte. O resto vai no mais lento que der, senão ela não sai.');
    if (geisDoTreino(x)) l.push(geisDoTreino(x));
    if (a) l.push(`${ontemFoi(x.data, a)}. Se a perna estiver pesada, ${B.length ? 'corta um terço das repetições' : F.length > 1 ? 'para uma parte antes' : 'encurta a parte forte'}.`);
    if (l.length < 3) l.push(B.length ? 'Se um sair bem pior que o anterior, para ali. O treino já valeu.' : 'Se o ritmo fugir antes do fim, solta e volta leve. O treino já valeu.');
    return l;
  }
};
function linhasDoJeito(x) {
  const l = (JEITO[x.livre ? 'livre' : ''] || JEITO[/^(continuo|mistura|alternado|escada)$/.exec(jeitoDe(x))?.[0]] || JEITO[x.tipo] || JEITO.leve)(x, pl.r).filter(Boolean), u = x.data >= hoje && !E.feitos[x.data] && x.porque !== PORQUE.afia ? daUltima(x) : '';
  return (u ? [u, ...l] : l).slice(0, 4);
}
const listaJeito = x => `<ul class="mudou jeito">${linhasDoJeito(x).map(t => `<li>${t}</li>`).join('')}</ul>`;
const comoFazer = x => `<h2>Como fazer</h2>${listaJeito(x)}`;

/* ---------- antes de sair ----------
   até 1 hora leve não precisa de nada. treino forte pede um pouco. de 75 min pra cima, pede de verdade */
const FALTA_S = [[0, 'Agora'], [30, '30 min'], [60, '1 h'], [120, '2 h']];
let faltaS = null;
const PESA_NO = {tiro: 'no primeiro tiro', limiar: 'no primeiro bloco', subida: 'na primeira subida', variado: 'no primeiro minuto rápido', ritmo: 'quando o ritmo subir', teste: 'no primeiro km'};
const fomeDe = x => x.tipo === 'prova' ? 'prova' : duraMais(x) > 4500 ? 'muito' : FORTES.includes(x.tipo) || duraMais(x) > 3600 ? 'pouco' : 'nada';
/* cada resposta: o que comer, e o que saber sobre isso */
const PRATO = {
  nada: {
    0: () => ['Um copo de água e sai.', 'Em jejum também vale, se você se sente bem assim.'],
    30: () => ['Só água. Com fome, meia banana.', 'Mais que isso não faz diferença em corrida leve.'],
    60: () => ['Só água. Com fome, uma fruta ou um pão com geleia.', 'Se a última refeição foi há menos de 4 horas, nem precisa.'],
    120: () => ['Come normal, sem encher.', 'Fritura e prato grande ficam pra depois da corrida.']
  },
  pouco: {
    0: x => ['Meia banana ou uma bananinha.', `Mais que isso pesa ${PESA_NO[x.tipo] || 'no meio do treino'}.`],
    30: () => ['Uma banana com mel, ou 2 torradas com geleia.', 'E um copo de água. Leite e queijo ficam pra depois.'],
    60: () => ['Pão francês com geleia, ou tapioca com banana.', 'Um ou dois copos de água. Café, se você já toma.'],
    120: () => ['Um prato pequeno de arroz ou macarrão, com ovo ou frango.', 'Pouca salada e pouco feijão, que demoram a sair do estômago.']
  },
  muito: {
    0: x => ['Uma banana e um copo de água.', `Sem comida no estômago, o primeiro gel vem mais cedo: aos 25 min${pl.r && x.onde !== 'esteira' ? `, perto do km ${semMeio(1500 / leveMedio(pl.r))}` : ''}.`],
    30: () => ['Banana com mel e uma fatia de pão.', 'Mais que isso pesa no começo. O resto vem no gel, durante.'],
    60: () => ['Pão francês com geleia e uma banana.', 'A conta é 1 g de carboidrato por kg de peso. Isso aí tem uns 60 g.'],
    120: () => ['Dois pães com geleia, ou um prato de cuscuz com ovo, mais uma fruta.', 'A conta é 2 g de carboidrato por kg de peso. Café, se você já toma.']
  }
};
function antesDeSair(x) {
  const k = fomeDe(x), d = duraT(x), m = Math.round(d / 300) * 5;
  if (k === 'prova') { const p = pl.provas.find(q => q.data === x.data) || pl.alvo, g = guardaP(p); return dobraH('sair', 'Antes de sair', `Come às ${horaM(g.h - antesP(p)[0])}, o de sempre`, `<p>É o café da manhã dos longões, sem nada novo. A manhã inteira, hora por hora, está na página da prova.</p><button class="vazio largo" data-a="prova" data-id="${esc(p.id)}">Abrir a página da prova</button>`, true); }
  const f = faltaS ?? (k === 'nada' ? 0 : 60), [prato, nota] = PRATO[k][f](x);
  const por = k === 'nada' ? `${m ? `São uns ${m} min leves` : 'É leve'}, então não precisa comer. Quanto falta pra sair?` : k === 'pouco' ? `${FORTES.includes(x.tipo) ? 'Treino forte' : 'Passa de 1 hora, e'} rende mais com alguma coisa no estômago. Quanto falta pra sair?` : 'Passa de 75 min, e o que você come antes aparece nos últimos km. Quanto falta pra sair?';
  return dobraH('sair', 'Antes de sair', k === 'nada' ? 'Não precisa comer' : `${f ? `${f === 30 ? '30 min' : f / 60 + ' h'} antes: ` : 'Saindo agora: '}${prato[0].toLowerCase()}${prato.slice(1).replace(/\.$/, '')}`, `<p>${por}</p><div class="fichas quatro-f" role="radiogroup" aria-label="Quanto falta pra sair">${FALTA_S.map(([v, t]) => `<button role="radio" aria-checked="${v === f}" data-a="falta" data-n="${v}">${t}</button>`).join('')}</div><p class="prato" aria-live="polite"><b>${prato}</b> ${nota}</p>${k === 'muito' ? '<p class="mudo">Na volta, come em até 1 hora: arroz, feijão e ovo, ou pão com ovo e fruta.</p>' : ''}`, k !== 'nada' && x.data === hoje);
}

/* ---------- a folga ----------
   pra que ela serve, olhando o treino de ontem e o de amanhã */
function linhasDaFolga(d) {
  const l = [], a = antesD(d), z = vivoEm(mais(d, 1)), g = z && duraMais(z) > 4500, p = Object.keys(pl.dias).filter(q => q > d && vivoEm(q)).sort()[0], f = (E.cfg.fora || []).find(q => d >= q.de && d <= q.ate);
  if (f && /^(dor|febre|exausto|alarme)$/.test(f.motivo)) return [];
  if (a) l.push(`${ontemFoi(d, a)}. A perna leva ${a.tipo === 'prova' ? a.km > 30 ? 'de 2 a 3 semanas' : a.km > 15 ? 'de 3 a 7 dias' : 'de 2 a 3 dias' : a.km > 24 ? 'de 2 a 3 dias' : 'de 1 a 2 dias'} pra se refazer, e é aqui que isso ${a.tipo === 'prova' ? 'começa' : 'acontece'}.`);
  if (z && z.tipo !== 'prova') {
    if (g) l.push(`${amanhaTem(d, z)}, mais de 75 min. Janta com arroz, macarrão ou batata, e já separa roupa, água e gel.`);
    else if (ehForte(z) || z.tipo === 'longo') l.push(`${amanhaTem(d, z)}. Dorme cedo: noite ruim aparece primeiro no treino que pesa.`);
  }
  if (p && l.length) l.push(`Se der vontade de correr, guarda. O que você gastar aqui falta ${emDiaF(p).replace(/^(hoje|amanhã)$/, 'no treino de $1')}.`);
  return l;
}

/* ---------- o que entra em Hoje, depois dos passos ---------- */
const vivoHoje = () => { const x = pl.dias[dia]; return x && !x.foi && !x.perdeu && !furou(dia) ? x : null; };
function jeitoHoje() {
  const x = vivoHoje(); if (dia < E.cfg.inicio) return '';
  if (!x) { const l = dia >= hoje && !E.feitos[dia] ? linhasDaFolga(dia) : []; return l.length ? `<h2>Nesta folga</h2><ul class="mudou jeito">${l.map(t => `<li>${t}</li>`).join('')}</ul>` : ''; }
  return faz(dia) ? `<div class="dobras">${dobraH('como', 'Como fazer', esc(titulo(x)), listaJeito(x), false)}</div>` : comoFazer(x) + (dia >= hoje ? `<div class="dobras">${antesDeSair(x)}</div>` : '');
}
/* as linhas do pé da tela: a prova que está chegando, o aquecimento e a força */
function linhasHoje() {
  if (dia < E.cfg.inicio) return ''; const x = vivoHoje(), l = [linhaProvaPerto(dia)];
  if (x && !faz(dia) && dia >= hoje && (FORTES.includes(x.tipo) && x.porque !== PORQUE.afia || x.tipo === 'prova' && x.km < 15 && x.passos[0].z !== 'leve')) l.push(linhaAquece(x));
  l.push(linhaForca(dia)); return l.join('');
}
const ACOES_C = {
  voltac: voltaPag,
  falta: b => { faltaS = +b.dataset.n; dobrasA.sair = true; const y = scrollY; pinta(); scrollTo(0, y); $(`[data-a=falta][data-n="${faltaS}"]`)?.focus({preventScroll: true}); }
};
