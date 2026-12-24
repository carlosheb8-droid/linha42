/* guia.js: o passo a passo pra ligar o relógio, dentro do próprio app */
const MARCAS = {
  garmin: {nome: 'Garmin', app: 'Garmin Connect', manda: true, volta: true, depois: ['Abre o Garmin Connect perto do relógio, pra ele sincronizar.', 'No dia, escolhe Corrida no relógio. Ele mostra o treino e pergunta se você quer começar.', 'Em modelo mais antigo, fica em Treinamento, Calendário.', 'Ele recebe os próximos 7 dias e vai se atualizando.']},
  coros: {nome: 'Coros', app: 'Coros', manda: true, volta: true, depois: ['Na primeira vez, abre o app da Coros e põe o plano chamado Intervals.icu no calendário.', 'Depois ele recebe a próxima semana e se atualiza sozinho.']},
  suunto: {nome: 'Suunto', app: 'Suunto', manda: true, volta: true, depois: ['Os treinos chegam como guias SuuntoPlus. Abre o app da Suunto pra sincronizar.', 'Antes de sair, escolhe no relógio o guia do dia.', 'Ele recebe a próxima semana e vai se atualizando.']},
  huawei: {nome: 'Huawei', app: 'Huawei Health', cartao: 'HUAWEI Health', manda: true, volta: true, depois: ['Vai um treino por vez, sempre o próximo.', 'No relógio, abre Corrida ao ar livre e procura em Cursos, nos personalizados.'], antes: 'No app Huawei Health, em Eu, confere também se o Health Service Kit está ligado nos serviços de terceiros.'},
  amazfit: {nome: 'Amazfit', app: 'Zepp', manda: true, volta: true, depois: ['Só alguns modelos recebem treino de fora, como o T-Rex 3 Pro.', 'No app Zepp, procura Meu plano de treino, dentro de Treino.', 'Se o seu não recebe, as corridas voltam pra cá do mesmo jeito.']},
  polar: {nome: 'Polar', app: 'Polar Flow', manda: false, volta: true, depois: ['O Polar não recebe treino do Intervals. Antes de sair, vê o treino em Hoje.', 'A corrida que você grava nele aparece aqui sozinha, e o plano se ajusta.']},
  apple: {nome: 'Apple Watch', manda: false, volta: false},
  outro: {nome: 'Outro', manda: false, volta: false}
};
const COMPARTILHA = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M9 10H6.5v12.5h13V10H17M13 16V3.5M9 7l4-4 4 4"/></svg>', MAISBOX = '<svg viewBox="0 0 26 26" aria-hidden="true"><rect x="4" y="4" width="18" height="18" rx="5"/><path d="M13 9v8M9 13h8"/></svg>', ICONE = '<img src="icone-180.png" alt="" width="34" height="34" style="border-radius:8px;flex:none;margin:-4px">';
const passosInstala = () => `<ol class="instala"><li class="mini fila">${COMPARTILHA}<span>Toca em <b>Compartilhar</b>. No iPhone mais novo, fica dentro dos três pontinhos</span></li><li class="mini fila">${MAISBOX}<span>Desce e escolhe <b>Adicionar à Tela de Início</b></span></li><li class="mini fila">${ICONE}<span>Abre pelo ícone. O plano já vai junto</span></li></ol>`;
function folhaInstala() { abreFolha(`<div class="f-corpo">${topoFolha('Na tela de início')}<p>Ele abre como app, em tela cheia e sem internet. E o plano não some: no Safari, o iPhone apaga o que fica uma semana sem abrir.</p>${passosInstala()}<p class="mudo">Não achou essa opção? A página abriu dentro de outro app. Abre o link no Safari.</p></div>`); }
/* uma tela por passo. o app abre a página certa, espera a pessoa voltar e já mostra o próximo */
let avisoR = '', ligando = false, naMao = false, acabou = false;
const etapas = () => [...(ios && !instalado && !R.nav ? ['casa'] : []), 'conta', 'liga', 'chave'];
const linhaPassos = (n, de) => `<div class="passo-linha" role="img" aria-label="Passo ${n + 1} de ${de}">${Array.from({length: de}, (_, i) => `<i class="${i <= n ? 'ja' : ''}${i === de - 1 ? ' fim' : ''}" style="left:${i / (de - 1) * 100}%"></i>`).join('')}</div>`;
const sai = (u, t, cl = 'cheio largo') => `<a class="${cl} sai" data-sai href="${u}" target="_blank" rel="noopener">${t}</a>`;
const LUGAR = {conta: 'https://intervals.icu/signup', liga: 'https://intervals.icu/settings/connections', chave: 'https://intervals.icu/settings'};
function vRelogio() {
  if (ligado()) return topoSimples('Relógio ligado') + `<section class="papel">${painelR(MARCAS[R.marca] || MARCAS.garmin)}</section>`;
  const m = MARCAS[R.marca], topo = (t, n, l) => `<button class="volta" data-a="rvolta" aria-label="Voltar">${VOLTA}</button><header class="campo quiz passo-topo">${l ? linhaPassos(n, l) : '<div style="height:46px"></div>'}<h1>${t}</h1></header>`;
  if (!m || R.passo == null) return topo('Qual é o seu relógio?') + `<section class="papel"><p>O treino vai sozinho pra agenda dele. Mudou aqui, muda lá. E a corrida que você grava volta pra cá e ajusta o plano.</p><div class="marcas">${Object.entries(MARCAS).map(([k, x]) => `<button data-a="marca" data-x="${k}">${x.nome}</button>`).join('')}</div></section>`;
  if (!m.volta) return topo(m.nome === 'Outro' ? 'Esse eu não alcanço' : `Com ${m.nome}`) + `<section class="papel"><p>${R.marca === 'apple' ? 'O Apple Watch ainda não recebe treino por este caminho.' : 'Eu só sei mandar treino pras marcas da lista.'} Dá pra usar assim mesmo: antes de sair, abre Hoje e vê o treino. Na volta, marca com um toque.</p><button class="cheio largo" data-v="hoje">Ver o treino de hoje</button></section>`;
  const l = etapas(), i = lim(R.passo, 0, l.length - 1), e = l[i], foi = R.abriu === e, c = m.cartao || m.nome, conta = m.app && m.app !== m.nome ? ` do ${m.app}` : '';
  const T = {
    casa: ['Põe na tela de início', `<p>A ligação com o relógio fica guardada no ícone, não no Safari. Por isso ele vem primeiro.</p>${passosInstala()}<p>Ele abre direto no próximo passo.</p>`, `<button class="texto meio" data-a="aqui">Fazer aqui no navegador mesmo</button>`],
    conta: ['Cria a sua conta no Intervals', `<p>${m.manda ? `É o site que leva o treino pro ${m.nome}.` : `É o site que traz as corridas do ${m.nome}.`} Gratuito, e a conta é sua.</p><ul class="mudou"><li>No alto da página, troca English por Português (Brasil).</li><li>O nome tem que ser único lá. Usa nome e sobrenome.</li><li>Onde pede FTP, deixa 250. É de bicicleta, não faz diferença aqui.</li></ul>`, foi ? `<button class="cheio largo" data-a="rsegue">Conta criada, continuar</button>${sai(LUGAR.conta, 'Abrir de novo', 'texto meio')}` : `${sai(LUGAR.conta, 'Criar a conta')}<button class="texto meio" data-a="rsegue">Já tenho conta</button>`],
    liga: [`Liga o ${m.nome} nele`, `<p>Acha o quadro do ${m.nome}, conecta com a sua conta${conta} e deixa marcado assim:</p><div class="mini"><div class="tit">${c}</div><div class="cx sim">Baixar atividades</div><div class="cx">Baixar dados de bem-estar</div>${m.manda ? '<div class="cx sim">Carregar treinos planejados</div>' : ''}</div>${m.antes ? `<p>${m.antes}</p>` : ''}`, foi ? `<button class="cheio largo" data-a="rsegue">Já liguei, continuar</button>${sai(LUGAR.liga, 'Abrir de novo', 'texto meio')}` : `${sai(LUGAR.liga, `Abrir e ligar o ${m.nome}`)}<button class="texto meio" data-a="rsegue">Já está ligado</button>`],
    chave: ['Copia a chave e volta', `<p>Ela deixa este app escrever na sua agenda. Fica lá no fim da página:</p><div class="mini"><div class="tit">Configurações de Desenvolvedor</div><div class="chave"><span>Chave API</span><b>••••••••••••</b></div></div><p>Copia ela inteira e volta aqui. Eu colo e ligo.</p><p class="mudo">A chave fica só neste aparelho. Ela abre a sua conta, então não manda pra ninguém.</p>${naMao ? `<form id="k-form"><label class="campoin">Cola aqui<input id="k" class="senha" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></label></form>` : ''}${avisoR ? `<p class="erro" role="status">${esc(avisoR)}</p>` : ''}`, foi || naMao ? `<button class="cheio largo" data-a="${naMao ? 'liga' : 'cola'}" ${ligando ? 'disabled' : ''}>${ligando ? 'Ligando…' : naMao ? 'Ligar o relógio' : 'Colar a chave e ligar'}</button>${sai(LUGAR.chave, 'Abrir de novo', 'texto meio')}` : `${sai(LUGAR.chave, 'Abrir e copiar a chave')}<button class="texto meio" data-a="jacopiei">Já copiei</button>`]
  }[e];
  return topo(T[0], i, l.length) + `<section class="papel quiz2" style="padding-bottom:calc(150px + var(--pe))">${T[1]}</section><div class="pe">${T[2]}</div>`;
}
function rAnda(n) { R.passo = n; R.abriu = ''; naMao = false; avisoR = ''; guardaR(); pinta(); scrollTo(0, 0); }
const POR_QUE = {chave: 'O Intervals não aceita mais a chave. Desliga e cola uma nova.', rede: 'Sem internet agora. Eu tento de novo sozinho.', cheio: 'O Intervals pediu um tempo. Eu tento de novo sozinho.', erro: 'O Intervals não respondeu. Eu tento de novo sozinho.'};
const naAgenda = () => Object.keys(le(LA, {})).filter(d => d >= hoje && pl.dias[d] && !E.feitos[d]).length;
const horaDe = ms => { const d = new Date(ms); return `${iso(d) === hoje ? 'hoje' : curto(iso(d))} às ${d.getHours()}:${p2(d.getMinutes())}`; };
function painelR(m) {
  const n = naAgenda(), t = R.retrato;
  return `${R.erro ? `<p class="ruim" role="status">${POR_QUE[R.erro] || POR_QUE.erro}</p>` : !R.em ? '<p class="bom" role="status">Mandando os treinos…</p>' : m.manda ? `<p class="bom" role="status">${R.resto ? `${n} treinos na agenda. ${R.resto === 'indo' ? 'Mandando o resto…' : 'O resto vai sozinho daqui a pouco.'}` : n === 1 ? 'O treino que falta está na agenda.' : `Os ${n} treinos até a prova estão na agenda.`}</p>` : '<p class="bom" role="status">Ligado. As corridas voltam pra cá sozinhas.</p>'}
  ${R.falta && m.manda ? `<div class="ruim"><p>Falta uma coisa: no quadro do ${m.nome}, marca “Carregar treinos planejados”.</p>${sai(LUGAR.liga, 'Abrir Conexões', 'vazio')}</div>` : ''}
  ${R.recusou ? `<p class="ruim">O ${m.nome} recusou o treino de ${DIAS[dsem(R.recusou)]}. Segue por aqui nesse dia.</p>` : ''}
  ${t ? `<div class="pergunta" style="margin-top:18px;border-radius:18px;margin-inline:0"><p>Li as suas corridas: ${t.vol} km por semana, a maior de ${t.maior} km${t.marca ? `, ${nomeKm(t.marca.km)} em ${relogioDe(t.marca.seg)}` : ''}. Refaço o plano com isso?</p><div class="dupla"><button class="cheio" data-a="retrato">Refazer</button><button class="vazio" data-a="semretrato">Não</button></div></div>` : ''}
  ${m.depois ? `<h2>${m.manda ? 'No relógio' : 'Bom saber'}</h2><ul class="mudou">${m.depois.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
  ${R.cego ? '<p class="mudo">O Intervals parou de mostrar o que o seu relógio grava, por regra da marca. Os treinos continuam indo. Na volta, marca aqui com um toque.</p>' : ''}
  ${acabou ? '<button class="cheio largo" data-v="hoje">Ver o treino de hoje</button>' : ''}<ul class="linhas"><li><button data-a="confere"><b>${m.manda ? 'Mandar tudo agora' : 'Conferir agora'}</b><span class="fim">${R.em ? horaDe(R.em) : ''}</span></button></li><li><button data-a="desliga"><span><b>Desligar</b><small>Tira a chave deste aparelho e os treinos da agenda</small></span></button></li></ul>`;
}
/* o Intervals diz se a pessoa deixou de marcar o envio de treinos no quadro do relógio */
const faltaMarcar = eu => { const c = Object.keys(eu || {}).find(c => c.includes(R.marca) && /upload.*workouts|workouts.*upload/.test(c)); return !!c && eu[c] === false; };
async function reconfere() { try { const f = faltaMarcar(await inter('')); if (f !== R.falta) { R.falta = f; guardaR(); if (vista === 'relogio') pinta(); if (!f) avisa('Pronto, agora os treinos vão pro relógio.'); } } catch {} }
const pareceChave = t => /^[a-z0-9]{12,80}$/i.test(t);
async function ligaRelogio(k = ($('#k')?.value || '').trim()) {
  if (ligando) return;
  if (!pareceChave(k)) { naMao = true; avisoR = k ? 'Isso não parece a chave. Ela é uma linha só, de letras e números, sem espaço.' : ''; pinta(); return $('#k').focus(); }
  ligando = true; avisoR = ''; pinta();
  try {
    await saindo; const eu = await inter('', {chave: k});
    grava(CHAVE, k); Object.assign(R, {desde: hoje, erro: '', falta: faltaMarcar(eu), em: 0, abriu: ''}); ligando = false; naMao = false; acabou = true; guardaR(); pinta(); scrollTo(0, 0);
    await sincroniza();
    const t = await retrato().catch(() => null); if (t && entre(E.cfg.inicio, hoje) < 15) { R.retrato = t; guardaR(); if (vista === 'relogio') pinta(); }
  } catch (e) { ligando = false; avisoR = e.code === 'chave' ? 'O Intervals não aceitou essa chave. Copia de novo, inteira.' : e.code === 'rede' ? 'Sem internet agora. Tenta de novo daqui a pouco.' : 'O Intervals não respondeu. Tenta de novo daqui a pouco.'; pinta(); }
}
/* desliga: a chave sai na hora, o envio que estava indo para, e o que este app pôs na agenda sai de lá */
let saindo = null;
function soltaRelogio() {
  const chave = le(CHAVE, null); clearTimeout(depois); outra = false; grava(CHAVE, null);
  return saindo = (async () => { let ok = false; try { await indo; await limpaAgenda(chave); ok = true; } catch {} grava(LA, null); saindo = null; return ok; })();
}
async function desligaRelogio() {
  const zera = () => { Object.assign(R, {em: 0, erro: '', falta: false, retrato: null, recusou: '', cego: false, desde: '', passo: null, abriu: '', resto: ''}); guardaR(); };
  const p = soltaRelogio(); zera(); acabou = false; pinta(); avisa('Relógio desligado.');
  const ok = await p; if (!ligado()) { zera(); if (!ok) avisa('Relógio desligado. O que já foi pra agenda ficou lá.'); }
}
/* refaz o plano com o que o relógio mostrou. também passa pelo antes e depois */
function usaRetrato() {
  const t = R.retrato, c = copia(E.cfg); Object.assign(c, {vol: t.vol, maior: t.maior, ...(t.marca && {marca: t.marca})}); R.retrato = null; guardaR();
  M = {txt: 'o que o relógio mostrou', esc: {}, r: {cfg: c, feitos: copia(E.feitos), falas: [], pergs: [], sugere: [], opcoes: null, perguntas: [], mexeu: true}, novo: null};
  M.novo = agora(c, M.r.feitos, hoje, E.passado);
  abreFolha(`<div class="f-corpo">${topoFolha('Com as suas corridas')}<div id="f-saida"></div></div>`); mostraMudanca();
}
