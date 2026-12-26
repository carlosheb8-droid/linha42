/* inicio.js: liga tudo */
const VISTAS = {abre: vAbre, dono: vDono, quiz: vQuiz, hoje: vHoje, viagem: vViagem, caminho: vCaminho, relogio: vRelogio, config: vConfig, prova: vProva, forca: vForca, livro: vLivro, ciencia: vCiencia}, SUB = /^(relogio|config|quiz|prova|forca|livro|ciencia)$/;
let convite = null, cresceu = false;
const podeInstalar = () => !instalado && (ios || !!convite);
function pinta() {
  $('#tela').innerHTML = gruda(VISTAS[vista]());
  $('#barra').hidden = !/^(hoje|viagem|caminho)$/.test(vista) || !!$('.abre');
  for (const b of $$('#barra [data-v]')) b.dataset.v === vista ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  if (vista === 'abre') demo();
  if (vista === 'hoje' && dia === hoje) pedeRecado();
  if (vista === 'quiz') Q.passo && Q.prova ? mexeLinhaQ() : marcaVia();
  if (vista === 'caminho') {
    const el = $('#linha'), T = trilhoDe(pl), o = optLinha();
    if (novinho && !cresceu) { cresceu = true; anima(el, vazio(T), T, o, 1400); } else if (veioDe) { const A = veioDe; veioDe = null; anima(el, A, T, {...o, antes: A}, 900); } else mostraLinha(el, T, o);
    ligaDedo(el);
  }
  if (vista !== 'relogio') $('.semana [aria-current]')?.scrollIntoView?.({block: 'nearest'});
  depoisDePintar();
}
/* página de dentro guarda de onde a pessoa veio. as três de baixo zeram o caminho */
function vai(v, volta) {
  $('#aviso').textContent = '';
  if (v !== 'quiz') Q = null; else Q ??= novoQ();
  if (!SUB.test(v)) pilha = []; else if (!volta && v !== vista) { pilha.push({v: vista, y: scrollY, dia, sem: semSel}); history.pushState(null, '', location.href); }
  if (v === 'hoje') { dia = hoje; novinho = false; } if (v !== 'viagem') todas = false; if (v === 'caminho' && vista !== 'caminho') semSel = -1;
  vista = v; vaiNoLink(); pinta(); scrollTo(0, 0); if (v === 'quiz') marcaVia(true);
}
/* quem põe na tela de início no meio do passo a passo volta no mesmo lugar */
function vaiNoLink() { if (!E.cfg) return; if (vista === 'relogio' && ios && !instalado) history.replaceState(null, '', '#c=' + paraLink(noLink()) + '&ir=' + (R.marca || 'relogio')); else if (/&ir=/.test(location.hash)) salva(); }
addEventListener('popstate', () => { if (!SUB.test(vista) || voltaQ()) return; if (E.cfg) salva(); voltaPag(); });
/* tela aberta por muito tempo, ou de um dia pro outro */
function acorda() {
  if (document.hidden) return;
  const d = iso(new Date());
  if (d !== hoje) { hoje = d; dia = d; semSel = -1; if (E.cfg) { calcula(); salva(); if (vista && !SUB.test(vista) && !$('#folha').open) pinta(); } }
  if (E.cfg && ligado() && R.falta) reconfere();
  if (E.cfg && ligado() && Date.now() - R.em > 6e4) sincroniza();
}
function pintaRelogio() { if (vista !== 'relogio' && vista !== 'hoje' || $('#folha').open || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; pinta(); }
const muda = () => { calcula(); salva(); pinta(); marcaEnvio(); };
/* mexe nos dias do plano, com volta */
function mudaDias(txt, f) { const c = copia(E.cfg); f(c); guardaAntes(txt, c, E.feitos); E.cfg = c; const y = scrollY; muda(); scrollTo(0, y); }

let veioNoLink = null;
const ACOES = {
  ...ACOES_NOVAS,
  meu: () => { Object.assign(E, veioNoLink); dia = hoje; calcula(); salva(); vai('hoje'); },
  mudar: b => { const x = b.dataset.t || ''; folhaMudar(x, !!x && !/ $/.test(x)); },
  ouve: () => ouve($('#f-t') || $('#c-t'), () => $('#f-t') ? manda() : leComeco()),
  ajustar: () => folhaTreino(dia),
  aj: mexePeca,
  jeito: mexeJeito,
  abrejeito: folhaJeito,
  original: () => { delete E.cfg.ajustes?.[T?.d || dia]; if (T) depoisDaPeca(); else { muda(); avisa('Voltou ao original.'); } },
  ex: b => manda(b.dataset.t, true),
  esc: escolhe,
  vale, desfaz, fecha, voltei,
  naovale: () => $('#papo') ? solta() : fecha(),
  denovo: () => { const m = [...PP].reverse().find(x => x.falhou); if (!m) return; const t = m.de; PP = PP.filter(x => x !== m && !(x.q === 'eu' && x.t === t && x === PP[PP.indexOf(m) - 1])); m.el?.previousElementSibling?.remove(); m.el?.remove(); manda(t); },
  verdia: b => { dia = b.dataset.d; vista = 'hoje'; fecha(); pinta(); scrollTo(0, 0); mexeu(); },
  monta: () => { const d = T?.d || dia; fecha(); folhaMudar(); $('#f-t').placeholder = `Como você quer o treino ${d === hoje ? 'de hoje' : 'de ' + quando(d)}?`; },
  treinador: folhaTreinador,
  tiranota: b => { E.notas = (E.notas || []).filter((_, i) => i !== +b.dataset.x); salva(); folhaTreinador(); },
  apagapapo: () => { PP = []; grava(PAPO, null); folhaTreinador(); avisa('Conversa apagada.'); },
  chaveia: () => ligaChaveIA(),
  tirachave: () => { grava(CHAVE_IA, null); folhaTreinador(); },
  meia: () => { const p = PROVAS.find(p => p.nome === '21K de Buenos Aires' && p.data > mais(hoje, 20)); folhaMudar(p && /Buenos Aires/.test(pl.alvo.nome) ? 'Quero a meia de Buenos Aires em vez da maratona' : `Quero uma meia em ${MES[dt(pl.alvo.data).getMonth()]} em vez da maratona`, true); },
  agora: () => vai('hoje'),
  primeiro: () => { novinho = false; dia = Object.keys(pl.dias).filter(d => d >= hoje).sort()[0] || hoje; vista = 'hoje'; pinta(); scrollTo(0, 0); },
  corri: b => { const d = b.dataset.d || dia; marcaCorrida(d, {km: Math.round((pl.dias[d]?.km || 5) * 10) / 10}); },
  chkm: b => { const {d, antes} = C; acertaKm(d, +b.dataset.n); abreChegada(d, antes, true); },
  chfecha: () => { fechaChegada(); scrollTo(0, 0); },
  chdesfaz: () => { anota(E, pl, C.d, null, hoje); fechaChegada(); muda(); },
  todas: () => { todas = true; const y = scrollY; pinta(); scrollTo(0, y); },
  /* um dia que ainda não chegou e já não dá: vira folga, e o plano arruma a semana em volta */
  nao: b => { const d = b.dataset.d || dia; if (d > hoje) { const velho = pl; mudaDias(`folga ${DIAS[dsem(d)]}, ${curto(d)}`, c => { const x = velho.dias[d]?.extra; if (c.extra) delete c.extra[d]; c.trocas = (c.trocas || []).filter(t => !t.includes(d)); if (!x) c.fora = [...(c.fora || []), {de: d, ate: d, motivo: 'folga'}]; }); const g = SETE.map(i => mais(segunda(d), i)).find(q => q >= hoje && q !== d && !velho.dias[q] && pl.dias[q]); return avisa(`${maiuscula(quando(d))} virou folga${g ? `, e entra uma corrida ${/^(hoje|amanhã)$/.test(quando(g)) ? quando(g) : noDia(dsem(g))}` : ''}.`, 'Desfazer', desfaz); } anota(E, pl, d, {nao: true}, hoje); muda(); const x = pl.dias[d]; avisa(x?.foi ? `${titulo(x)} passou pra ${quando(x.foi)}.` : ehForte(x) ? 'Não cabe mais nesta semana. O plano segue.' : 'Tudo bem. Corrida leve que fura não volta.', 'Desfazer', () => { anota(E, pl, d, null, hoje); muda(); }); },
  voltadia: () => { mudaDias(`corrida de volta ${noDia(dsem(dia))}`, c => { c.fora = c.fora.filter(f => !(f.de === dia && f.ate === dia && !f.corre)); }); avisa('O dia voltou pro plano.', 'Desfazer', desfaz); },
  nunca: () => { const i = dsem(dia); mudaDias(`sem corrida ${noDia(i)}`, c => { c.nao = [...c.nao, i].sort(); if (c.quer === i) delete c.quer; c.fora = (c.fora || []).filter(f => !(f.de === dia && f.ate === dia && !f.corre)); }); avisa(`${maiuscula(oDia(i))} saiu do plano. ${correTxt(pl)}`, 'Desfazer', desfaz); },
  visto: b => { E.feitos[b.dataset.d].visto = true; salva(); pinta(); },
  limpa: () => { anota(E, pl, dia, null, hoje); muda(); },
  km: b => { const y = scrollY; acertaKm(dia, +b.dataset.n); scrollTo(0, y); },
  tempo: b => {
    const d = b.dataset.d, x = pl.dias[d], km = x.tipo === 'teste' ? 5 : x.km, seg = lerTempo('t'), v = seg ? vdot(km, seg) : 0;
    if (v < 15 || v > 86) return avisa('Confere esse tempo. Ele não bate com a distância.');
    const antes = pl.r; E.cfg.marca = {km, seg, em: d}; E.feitos[d].seg = seg; muda();
    avisa(`Ritmos ${antes ? 'novos' : 'prontos'}: leve de ${pace(pl.r.leve[0])} a ${pace(pl.r.leve[1])}, firme a ${pace(pl.r.limiar)}.`);
  },
  semtempo: b => { E.feitos[b.dataset.d].sem = true; salva(); pinta(); },
  sem: b => mostraSemana((semSel >= 0 ? semSel : Math.max(0, dentro(hoje))) + +b.dataset.n),
  config: () => vai('config'),
  volta: () => voltaQ() || voltaPag(),
  comofoi: folhaComoFoi,
  apaga: folhaApaga,
  /* o endereço divide a memória com outros apps do mesmo dono: só sai o que é deste */
  apagamesmo: async () => { if (ligado()) { avisa('Apagando…'); await Promise.race([soltaRelogio(), new Promise(r => setTimeout(r, 12000))]); } for (const k of Object.keys(localStorage)) if (/^linha42/.test(k)) grava(k, null); location.replace(location.pathname); },
  instala: async () => { if (convite) { convite.prompt(); await convite.userChoice.catch(() => {}); convite = null; pinta(); } else folhaInstala(); },
  marca: b => { R.marca = b.dataset.x; rAnda(0); vaiNoLink(); },
  aqui: () => { R.nav = true; rAnda(0); },
  rsegue: () => rAnda((R.passo || 0) + 1),
  rvolta: () => { if (R.passo > 0) rAnda(R.passo - 1); else if (R.passo === 0) rAnda(null); else voltaPag(); },
  jacopiei: () => { R.abriu = 'chave'; guardaR(); ACOES.cola(); },
  /* um toque: lê o que está copiado e já liga. o campo aparece junto, pra quem o aparelho não deixar ler */
  cola: async () => { let p; try { p = navigator.clipboard.readText(); } catch (e) { p = Promise.reject(e); } naMao = true; avisoR = ''; pinta(); let t = ''; try { t = (await p).trim(); } catch {} if (t && !$('#k')?.value) ligaRelogio(t); else $('#k')?.focus(); },
  liga: () => ligaRelogio(),
  desliga: desligaRelogio,
  abretela: b => { const x = b.dataset.x; fecha(); if (x === 'forca' || x === 'aquecimento') { rotF = x === 'forca' ? 'a' : 'q'; return abrePag('forca'); } if (x === 'prova') { provaId = pl.alvo.id; return abrePag('prova'); } if (x === 'treinos') return abrePag('livro'); if (x === 'estudos') return abrePag('ciencia'); vai({relogio: 'relogio', mapa: 'viagem', plano: 'caminho'}[x]); },
  confere: async b => { b.querySelector('.fim').textContent = 'Conferindo…'; if (R.falta) await reconfere(); await sincroniza(true); if (vista === 'relogio') pinta(); },
  retrato: usaRetrato,
  semretrato: () => { R.retrato = null; guardaR(); pinta(); },
  qmuda: b => folhaQ(b.dataset.x),
  qpronto: prontoQ,
  qsegue: segueQ,
  qmonta: () => montaPlano()
};
document.addEventListener('click', e => {
  if (e.target.id === 'folha') return fecha();
  const b = e.target.closest('[data-a],[data-v],[data-dia],[data-q]'); if (!b || b.disabled) return;
  if (b.dataset.q) return respondeQ(b);
  if (b.dataset.dia) { dia = b.dataset.dia; const y = scrollY, fica = vista === 'hoje'; if (!fica) novinho = false; vista = 'hoje'; pinta(); scrollTo(0, fica ? y : 0); return; }
  if (b.dataset.v) return vai(b.dataset.v);
  ACOES[b.dataset.a]?.(b);
});
/* saiu pra uma página do Intervals: quando voltar, o botão já é o do próximo passo */
document.addEventListener('click', e => { const a = e.target.closest('[data-sai]'); if (!a || ligado()) return; const l = etapas(), i = lim(R.passo || 0, 0, l.length - 1); setTimeout(() => { R.abriu = l[i]; guardaR(); if (vista === 'relogio') pinta(); }, 500); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'f-form') manda(); if (e.target.id === 'ia-form') ligaChaveIA(); if (e.target.id === 'c-form') leComeco(); if (e.target.id === 'k-form') ligaRelogio(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && /^[fc]-t$/.test(e.target.id) && !e.shiftKey) { e.preventDefault(); e.target.id === 'f-t' ? manda() : leComeco(); } if (e.key === 'Enter' && /^q-/.test(e.target.id)) $('#q-pe .cheio:not(:disabled)')?.click(); });
document.addEventListener('input', e => {
  const i = e.target.id, v = e.target.value;
  if (i === 'q-vol') { Q.vol = +v; Q.maior = Q.edita ? Math.min(Q.maior, Q.vol) : null; Q.zera = true; $('#q-vt').innerHTML = gruda(volTxt(Q.vol)); mexeLinhaQ(true); }
  if (i === 'd-vol') { D.vol = +v; D.maior = maiorDe(D.vol); $('#d-vt').innerHTML = gruda(volTxt(D.vol)); $('#d-mx').hidden = !D.vol; $('#d-maior').value = Math.max(2, D.maior); $('#d-mt').innerHTML = maiorTxt(Math.max(2, D.maior)); }
  if (i === 'd-maior') { D.maior = +v; $('#d-mt').innerHTML = maiorTxt(D.maior); }
  if (i === 'f-t') cresceT();
  if (i === 'q-data' && ehData(v)) { const o = quemP(), p = provasDe(o.km).find(p => p.data === v), longe = entre(hoje, v); if (longe > 6 && longe < 780) poeProva(p ? daLista(p, o.km) : {data: v, km: o.km, nome: nomeSolto(o.km, v)}); else $('.outra small').textContent = longe < 7 ? 'Só a partir da semana que vem' : 'Longe demais pra um plano só'; }
  if (/^q-[hms]$/.test(i)) {
    const k = D.mk || D.tempo?.km || 10, seg = lerTempo(), x = seg ? vdot(k, seg) : 0, bom = x >= 15 && x <= 86, inteiro = k > 15 ? $('#q-m').value.length > 1 : $('#q-m').value.length > 1 && $('#q-s').value.length > 1;
    D.tempoOk = bom; peD(); $('#q-erro').textContent = !bom && seg && inteiro ? 'Confere esse tempo. Ele não bate com a distância.' : '';
  }
});
/* no iPhone a régua só anda se o dedo cair em cima da bolinha. aqui, tocar ou arrastar em qualquer ponto dela já vale */
let regua1 = null;
const poeRegua = (r, x) => { const b = r.getBoundingClientRect(), v = +r.min + Math.round(lim((x - b.left - 18) / (b.width - 36), 0, 1) * (r.max - r.min) / r.step) * r.step; if (+r.value !== v) { r.value = v; r.dispatchEvent(new Event('input', {bubbles: true})); } };
document.addEventListener('pointerdown', e => { const r = e.target.closest?.('input[type=range]'); regua1 = r && {r, x: e.clientX, y: e.clientY, vai: false}; });
document.addEventListener('pointermove', e => { const g = regua1; if (!g) return; if (!g.vai && Math.abs(e.clientX - g.x) > 5 && Math.abs(e.clientX - g.x) > Math.abs(e.clientY - g.y)) g.vai = true; if (g.vai) poeRegua(g.r, e.clientX); });
document.addEventListener('pointerup', e => { const g = regua1; regua1 = null; if (g && (g.vai || Math.abs(e.clientX - g.x) < 6 && Math.abs(e.clientY - g.y) < 6)) poeRegua(g.r, e.clientX); });
addEventListener('pointercancel', () => { regua1 = null; });
/* fechou e já abriu outra: o aviso de fechar chega atrasado e não pode mexer na nova */
$('#folha').addEventListener('close', () => { if ($('#folha').open) return; calaVoz(); indoIA?.abort(); indoIA = null; M = null; T = null; J = null; D = null; if (vista !== 'quiz') Q = null; $('#folha').innerHTML = ''; if (vista === 'hoje' && dia === hoje) pedeRecado(); });
$('#chegada').addEventListener('close', () => { C = null; });
addEventListener('resize', () => { if (/^(hoje|viagem|prova)$/.test(vista) && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) pinta(); if (vista === 'caminho') { const T = trilhoDe(pl); mostraLinha($('#linha'), T, optLinha()); } });
for (const e of ['focus', 'pageshow', 'online']) addEventListener(e, acorda);
document.addEventListener('visibilitychange', acorda);
setInterval(acorda, 6e4);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; if (vista === 'hoje') pinta(); });

/* ---------- abre ---------- */
(() => {
  /* no iPhone o manifesto faria o ícone abrir sem o plano que está no endereço */
  if (!ios) document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="app.webmanifest">');
  const g = le(CASA, null), m = /[#&]c=([\w-]+)/.exec(location.hash), l = m && doLink(m[1]), c = l && limpaCfg(l.c), ir = /&ir=(\w+)/.exec(location.hash)?.[1];
  if (g?.cfg && limpaCfg(g.cfg)) { Object.assign(E, g); E.cfg.fora ??= []; E.cfg.trocas ??= []; E.cfg.extra ??= {}; }
  else if (c) {
    /* aberto no navegador, o plano do endereço pode ser de quem mandou o link: pergunta antes */
    if (!instalado) { history.replaceState(null, '', location.pathname); pl = agora(c, limpaFeitos(l.f), hoje); veioNoLink = {cfg: c, feitos: limpaFeitos(l.f), linha: limpaLinha(l.l)}; return vai('dono'); }
    E.cfg = c; E.feitos = limpaFeitos(l.f); E.linha = limpaLinha(l.l);
  }
  if (!E.cfg) return vai('abre');
  calcula(); salva();
  if (!g?.cfg && c && ir && instalado) { vista = 'caminho'; if (MARCAS[ir]) { R.marca = ir; R.passo = 0; guardaR(); } vai('relogio'); } else vai('hoje');
  acorda();
})();
if (navigator.serviceWorker) {
  const tinha = !!navigator.serviceWorker.controller; let tocou = false;
  addEventListener('pointerdown', () => { tocou = true; }, {capture: true, passive: true});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !tocou) location.reload(); });
  navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(() => {});
}
navigator.storage?.persist?.().catch?.(() => {});
