# Linha 42

Plano de corrida que se refaz sozinho, do primeiro km até a maratona. Abre no celular: https://carlosheb8-droid.github.io/linha42/

O plano é calculado no aparelho de quem usa, sem cadastro. Pedido curto ("só tenho 30 minutos") é resolvido ali mesmo, por regras, até sem internet. Conversa, pergunta e treino montado sob medida vão pro Gemini, do Google, pela conta gratuita do app (Firebase AI Logic) ou pela chave de quem usa. A IA nunca escreve no plano: ela devolve ordens, e o motor confere, corta exagero e mostra o que mudou, com volta. Se a pessoa quiser, os treinos vão pro relógio pela conta dela no Intervals.icu. O código foi escrito pelo Claude.

- `src/motor.js`: do que a pessoa corre hoje até a prova
- `src/texto.js` e `src/mudar.js`: "quero uma meia em julho" vira mudança no plano
- `src/ajuste.js` e `src/oficina.js`: cada treino em peças, pra pessoa mexer
- `src/treinos.js`: a biblioteca de treinos na tela e a página com o estudo por trás de cada regra. Os treinos em si estão em `LIVRO`, no `motor.js`
- `src/fatos.js` (as contas que a IA recebe prontas), `src/ia.js`: o que a IA recebe, o que ela pode pedir, e a peneira do que ela devolve
- `src/conversa.js` e `src/treinador.js`: a conversa, o recado do dia e a volta de tudo que mudou
- `src/viagem.js` e `src/paradas.js`: o trem, o mapa e as paradas até a prova
- `src/relogio.js` e `src/guia.js`: a ligação com o relógio e o passo a passo
- `src/comeco.js`: as duas perguntas do começo (a prova e quanto a pessoa corre) e as folhas que mudam cada coisa depois. Os dias da semana quem escolhe é o `motor.js`, pelo volume de cada semana, e a pessoa só diz os que não dá
- `src/tela.js`, `src/telas.js`, `src/inicio.js`, `src/estilo.css`: o que aparece

```
npm i esbuild playwright
node monta.mjs            # gera a pasta pub
node teste/regras.js 3000 # corredores inventados contra as regras do plano (AUTO=1: com os dias por conta do plano)
node teste/dias.js 100    # vive o plano um dia de cada vez
node teste/tudo.js        # o app inteiro, do primeiro toque ao relógio
node teste/entende.js     # 260 frases, do jeito que gente fala
node teste/trem.js 40     # o trem nunca volta e sempre chega
node teste/agenda.js      # o plano inteiro na agenda, e tudo que muda tem volta
node teste/ia.js          # o treinador: ordem boa, ordem torta, limite, queda, resposta quebrada
node teste/conteudo.js    # prova, força, diário e como fazer: as contas e as telas
```

A letra é a Archivo, da Omnibus-Type, sob a SIL Open Font License (`fontes/OFL.txt`).
