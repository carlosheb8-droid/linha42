# Linha 42

Plano de corrida que se refaz sozinho, do primeiro km até a maratona. Abre no celular: https://carlosheb8-droid.github.io/linha42/

Tudo roda no aparelho de quem usa. Não tem servidor, cadastro nem IA rodando por trás: a página calcula o plano, lê a frase que a pessoa escreve e, se ela quiser, manda os treinos pro relógio pela conta dela no Intervals.icu. O código foi escrito pelo Claude.

- `src/motor.js`: do que a pessoa corre hoje até a prova
- `src/texto.js` e `src/mudar.js`: "quero uma meia em julho" vira mudança no plano
- `src/ajuste.js` e `src/oficina.js`: cada treino em peças, pra pessoa mexer
- `src/conversa.js`: a caixa onde ela fala, e a volta de tudo que mudou
- `src/viagem.js` e `src/paradas.js`: o trem, o mapa e as paradas até a prova
- `src/relogio.js` e `src/guia.js`: a ligação com o relógio e o passo a passo
- `src/tela.js`, `src/telas.js`, `src/inicio.js`, `src/estilo.css`: o que aparece

```
npm i esbuild playwright
node monta.mjs            # gera a pasta pub
node teste/regras.js 3000 # corredores inventados contra as regras do plano
node teste/dias.js 100    # vive o plano um dia de cada vez
node teste/tudo.js        # o app inteiro, do primeiro toque ao relógio
node teste/entende.js     # 260 frases, do jeito que gente fala
node teste/trem.js 40     # o trem nunca volta e sempre chega
node teste/agenda.js      # o plano inteiro na agenda, e tudo que muda tem volta
```

A letra é a Archivo, da Omnibus-Type, sob a SIL Open Font License (`fontes/OFL.txt`).
