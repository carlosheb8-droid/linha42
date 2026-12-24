/* treinador.js: a IA fora da conversa. O recado de hoje, o que ela achou da corrida que entrou, e os ajustes dela */
const RECADO = 'linha42-recados';
/* um pedido por assunto por vez. deu errado, a tela segue como estava, sem aviso: isto é um extra */
const pedindoR = {}, recados = () => le(RECADO, {}), poeRecado = (k, t) => { const r = recados(); r[k] = {t, d: hoje}; for (const x in r) if (entre(r[x].d, hoje) > 20) delete r[x]; grava(RECADO, r); };
let falhasR = 0;
function pedeRecadoIA(k, materia, pedido, pronto) {
  if (recados()[k]) return pronto(recados()[k].t); if (pedindoR[k]) return pedindoR[k].push(pronto); if (!temIA() || falhasR > 2) return pronto('');
  pedindoR[k] = [pronto]; const fim = t => { const l = pedindoR[k]; delete pedindoR[k]; l.forEach(f => f(t)); };
  recadoIA(materia, pedido).then(t => { poeRecado(k, t); fim(t); }, () => { falhasR++; fim(''); });
}
/* ---------- o recado de hoje: um por dia, refeito quando o treino muda ou quando a corrida entra ---------- */
/* com a corrida de hoje feita, o recado é o que ele achou dela */
const chaveHoje = () => E.feitos[hoje]?.km ? chaveCorrida(hoje) : `${hoje}|${marcaT(cara(pl.dias[hoje]) + JSON.stringify(E.feitos[hoje] || 0) + JSON.stringify(E.feitos[mais(hoje, -1)] || 0))}`;
const temRecado = () => !!E.cfg && hoje >= E.cfg.inicio && hoje <= pl.alvo.data;
function recadoH() {
  if (!temRecado()) return ''; const t = recados()[chaveHoje()]?.t; if (!t && (!temIA() || falhasR > 2)) return '';
  return `<button class="recado" id="recado" data-a="mudar"><b>Treinador</b>${t ? `<span>${esc(t)}</span>` : `<span class="vem" aria-label="Escrevendo o recado de hoje"><i></i><i></i></span>`}</button>`;
}
function pedeRecado() {
  if (!$('#recado .vem') || $('#folha').open || $('#chegada').open) return; const k = chaveHoje(), f = E.feitos[hoje], x = pl.dias[hoje];
  if (f?.km) return pedeCorrida(hoje, () => { const e = $('#recado'); if (e) e.outerHTML = gruda(recadoH()); });
  if (Object.entries(recados()).filter(([c, r]) => r.d === hoje && c.startsWith(hoje)).length > 4) return $('#recado').remove();
  pedeRecadoIA(k, materiaHoje(), `RECADO DE HOJE: no máximo 2 frases curtas, 180 letras ao todo. ${x && !x.foi && !x.perdeu && !f ? 'Escolha o ponto que mais importa no treino de hoje e ligue com o que ele fez antes ou com o que vem depois.' : 'Hoje não tem corrida: diga pra que serve esta folga, olhando o que passou e o que vem.'} O nome, a distância e o ritmo do treino de hoje já estão na tela, logo acima: não repita. Não fale em minutos por km. Não cumprimente.`, t => { if (chaveHoje() !== k) return; const e = $('#recado'); if (!e) return; if (t) e.outerHTML = gruda(recadoH()); else e.remove(); });
}
/* ---------- o que ela achou da corrida que acabou de entrar ---------- */
const chaveCorrida = d => `c${d}|${E.feitos[d]?.km}|${E.feitos[d]?.seg || 0}`;
let esperaA = 0;
const pedeCorrida = (d, pronto) => pedeRecadoIA(chaveCorrida(d), materiaCorrida(d), 'A CORRIDA QUE ENTROU: em no máximo 2 frases curtas, 200 letras ao todo, diga o que achou dela e o que isso muda no que vem. Compare com o que o plano pedia ou com as parecidas, usando um número dos fatos. Se saiu igual ao plano, diga o que isso constrói. Se ele correu mais rápido do que a faixa leve num dia leve, diga isso com jeito. Sem parabéns vazio.', pronto);
function achouH(d) { const t = recados()[chaveCorrida(d)]?.t; return `<div class="achou" id="achou" ${t || temIA() && falhasR < 3 ? '' : 'hidden'}><b>Treinador</b>${t ? `<p>${esc(t)}</p>` : '<p class="vem" aria-label="Lendo a sua corrida"><i></i><i></i></p>'}</div>`; }
function pedeAchou(d) {
  clearTimeout(esperaA); if (!$('#achou .vem')) return;
  /* quem está acertando os km no botão ainda não terminou */
  esperaA = setTimeout(() => { if (!E.feitos[d]?.km) return; const k = chaveCorrida(d); pedeCorrida(d, t => { const e = $('#achou'); if (!e || chaveCorrida(d) !== k) return; if (t) e.outerHTML = achouH(d); else e.hidden = true; }); }, 1600);
}
/* ---------- os ajustes dela ---------- */
let avisoIA = '', testando = false;
function folhaTreinador() {
  const n = E.notas || [], tem = !!chaveIA(), y = $('#folha').open && $('#tr-c') ? $('#folha .f-corpo').scrollTop : 0;
  abreFolha(`<div class="f-corpo" id="tr-c">${topoFolha('Treinador')}
  <p>Quem responde é o Gemini, a IA do Google, ${tem ? 'pela sua chave' : 'pela conta gratuita deste app'}. A cada mensagem ela recebe o que você escreveu e o seu plano: treinos, corridas, ritmos e provas. Seu nome, e-mail e lugar não vão.</p>
  <p class="mudo">Na conta gratuita, o Google pode usar as mensagens pra melhorar os produtos dele. O que for íntimo, melhor não escrever ali.</p>
  <h2>O que ele guardou de você</h2>${n.length ? `<ul class="linhas">${n.map((x, i) => `<li class="nota"><span>${esc(x.t)}</span><button class="texto" data-a="tiranota" data-x="${i}" aria-label="Tirar: ${esc(x.t)}">Tirar</button></li>`).join('')}</ul>` : '<p class="mudo">Nada ainda. Diz “lembra que eu corro às 6h” e ele leva em conta daí pra frente.</p>'}
  <h2>Limite de uso</h2><p>${tem ? 'Você está usando a sua chave, então o limite é só seu.' : 'A conta gratuita atende poucas mensagens por minuto, e todo mundo que usa o app divide. Com uma chave sua, também sem pagar nada, o limite é só seu.'}</p>
  ${tem ? '<button class="vazio largo" data-a="tirachave">Tirar a minha chave</button>' : `<details class="abre-mais"><summary>Usar a minha chave</summary><ol class="mudou"><li>Abre a página de chaves do Google e entra na sua conta.</li><li>Toca em criar chave de API e copia.</li><li>Cola aqui embaixo. Ela fica só neste aparelho.</li></ol>${sai('https://aistudio.google.com/apikey', 'Abrir a página de chaves', 'vazio largo')}<form id="ia-form"><label class="campoin">Cola a chave<input id="ia-k" class="senha" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></label><p class="erro" id="ia-e" role="status">${esc(avisoIA)}</p><button class="cheio largo" ${testando ? 'disabled' : ''}>${testando ? 'Conferindo…' : 'Usar esta chave'}</button></form></details>`}
  <h2>A conversa</h2><p class="mudo">Fica só neste aparelho e some sozinha depois de uma semana.</p>${lePapo().length ? '<button class="vazio largo" data-a="apagapapo">Apagar a conversa</button>' : ''}
  <p class="miudo">Pra evitar abuso, a conta gratuita passa pelo reCAPTCHA, com a <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacidade</a> e os <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Termos</a> do Google.</p></div>`);
  if (avisoIA || testando) $('.abre-mais')?.setAttribute('open', ''); $('#folha .f-corpo').scrollTop = y;
}
async function ligaChaveIA() {
  const k = ($('#ia-k')?.value || '').trim(); if (testando) return;
  if (!/^[\w.-]{20,200}$/.test(k)) { avisoIA = k ? 'Isso não parece a chave. É uma linha só, de letras e números, sem espaço.' : 'Cola a chave no campo primeiro.'; return folhaTreinador(); }
  testando = true; avisoIA = ''; folhaTreinador(); let r; try { r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {headers: {'x-goog-api-key': k}, signal: AbortSignal.timeout?.(15000)}); } catch {}
  testando = false; if (r?.ok) { grava(CHAVE_IA, k); aquecida = false; for (const m in dormindo) delete dormindo[m]; avisa('Pronto, agora a IA usa a sua chave.'); } else avisoIA = !r ? 'Sem internet agora. Tenta de novo.' : 'O Google não aceitou essa chave. Copia de novo, inteira.';
  if ($('#tr-c')) folhaTreinador(); avisoIA = '';
}
