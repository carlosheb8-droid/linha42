/* frases de verdade e o que cada uma tem que virar. node entende.js [v] */
const T = require('../src/texto.js'), M = require('../src/motor.js');
const hoje = '2026-12-24', BA = {id: 'ba', nome: 'Maratona de Buenos Aires', data: '2027-09-19', km: 42.195, alvo: true}, SP = {id: 'sp', nome: 'SP City, 21 km', data: '2027-07-25', km: 21.0975};
const cfg = {inicio: '2026-12-08', dias: [1, 3, 5, 6], longo: 6, vol: 25, maior: 10, marca: {km: 10, seg: 3120, em: '2026-12-01'}, provas: [SP, BA], fora: [], trocas: [], extra: {}}, pl = M.agora(cfg, {}, hoje);
const L = `
# o treino do dia
só tenho 30 min hoje | aj.*"min":30
hoje só tenho meia hora | aj.*"min":30
tenho 40 minutos | aj.*"min":40
tenho uma hora e vinte | aj.*"min":80
só dá pra correr uns 25 min | aj.*"min":25
hoje tem que ser rapidinho | aj.*"min":30
tô morto hoje | aj.*"forca":-1
to cansado, pega leve | aj.*"forca":-1
dormi mal | aj.*"forca":-1
perna pesada hoje, da pra aliviar? | aj.*"forca":-1
tô voando, quero mais forte hoje | aj.*"forca":1
mais leve | aj.*"forca":-1
mais forte | aj.*"forca":1
quero tiro de 400 | aj.*"jeito":"tiro".*"dist":0.4
10x400 | aj.*"n":10.*"dist":0.4
faz 8 tiros de 200 | aj.*"n":8.*"dist":0.2
quero 5 x 1km | aj.*"n":5.*"dist":1
4x2 km | aj.*"n":4.*"dist":2.*firme
12 x 1 min | aj.*"n":12.*"cada":1
hoje quero subida | aj.*subida
troca por subida | aj.*subida
troca o tiro por um leve | aj.*leve
hoje sem tiro, só um trote | aj.*leve
quero fazer um fartlek hoje | aj.*variado
quero um progressivo hoje | aj.*progressivo
vou correr na esteira | aj.*esteira
hoje na esteira | aj.*esteira
hoje vai ser na pista | aj.*pista
quero correr na trilha amanhã | aj.*"d":"2026-12-25".*trilha
quero correr 8 hoje | aj.*"km":8
quero correr 8 em vez de 6 | aj.*"km":8
aumenta pra 10 km | aj.*"km":10
diminui pra 4 km | aj.*"km":4
mais 2 km hoje | aj.*"soma":2
tira 2 km | aj.*"soma":-2
só 4 hoje | aj.*"km":4
40 min leve na esteira | aj.*"min":40.*leve.*esteira
só 20 min na esteira | aj.*"min":20.*esteira
mais descanso entre os tiros | aj.*"maisDesc":1
descanso de 1 min | aj.*"desc":1
aquecimento de 3 km | aj.*"aq":3
sábado quero correr 10 km | aj.*"d":"2026-12-26".*"km":10
hoje to sem tempo | quanto
ta chovendo mt hj | chuva
# jeito do plano
quero mais velocidade | gosto.*tiro
diminui os tiros | gosto.*firme
odeio tiro | gosto.*firme
gosto de subida | gosto.*subida
prefiro treinar por tempo | gosto.*min
quero 2 treinos fortes por semana | gosto.*"fortes":2
sem treino forte | gosto.*"fortes":0
longão de no máximo 25 | gosto.*"teto":25
# prova
me inscrevi na golden run sp dia 16/5, 21k | prova.*21.0975.*2027-05-16
bora botar a meia de floripa no plano | prova.*Florian
qro fazer a sao silvestre ano q vem | prova.*"km":15.*"ano":2027
vou correr 10km no dia 31/01 com a galera do trampo | prova.*"km":10.*2027-01-31
tem uma prova de 5k no parque dia 14 de fev, da pra encaixar? | prova.*"km":5.*2027-02-14
me inscrevi na maratona do rio | prova.*42.195.*Rio
apareceu uma vaga pra meia do rio em agosto, vou nela | prova.*"mes":7.*Rio
quero correr 15 km dia 7 de março, é uma corrida da empresa | prova.*"km":15.*2027-03-07
vou fazer uma prova de 8km dia 21/2 | prova.*"km":8.*2027-02-21
tem uma corrida de 7 km sábado que vem | prova.*"km":7.*2027-01-02
quero por uma prova de 21 no fim de abril | prova.*21.*"mes":3.*fim
meia de poa em junho, so de boa sem forçar | prova.*Porto Alegre.*treino
vou correr a night run 10k dia 20/03 | prova.*"km":10.*2027-03-20
quero uma prova de 10 em março | prova.*"km":10.*"mes":2
dia 14/3 tem prova de 10 | prova.*"km":10.*2027-03-14
corrida do trampo dia 14/3, 10km | prova.*"km":10.*2027-03-14
quero uma meia | prova.*21.0975
quero uma meia, sei lá, em julho antes da de Buenos Aires | prova.*21.0975.*"mes":6
Quero uma meia em julho | prova.*21.0975.*"mes":6
quero fazer uma meia maratona em julho antes de buenos aires | prova.*21.0975.*"mes":6
uma meia daqui a 12 semanas | prova.*21.0975.*2027-03-18
quero a meia do rio e a sp city | prova.*Rio.*prova.*SP City
quero correr a volta da pampulha | fala
# tirar, trocar
nao vou mais na sp city, tira ela | ^.{0,3}"t":"tira".*SP City
to fora da meia de julho | tira.*"mes":6
desisti da sp city, mt cara a inscrição | tira.*SP City
pode tirar a meia | tira.*21
perdi a inscrição da sp city | tira.*SP City
cancelaram a prova de julho | tira.*"mes":6
nao vou conseguir ir pra buenos aires mais | tira.*Buenos
nao quero mais buenos aires | tira.*Buenos
quero trocar buenos aires pela maratona do rio | troca.*Buenos.*42.195.*Rio
mudei de ideia, em vez da maratona vou só na meia de buenos aires | troca.*21.0975.*Buenos
troca a sp city pela golden run do rio | troca.*SP City.*Golden Run Rio
agora o foco é porto alegre 42k | prova.*Porto Alegre.*"troca":true
acho q 42 é mt pra mim, melhor fazer a meia | troca.*21.0975.*Buenos
a prova mudou de data, agora é 26 de setembro | "data".*2027-09-26
tira a sp city e poe a golden run do rio | troca.*SP City.*Golden Run Rio
quero correr a maratona de poa em vez de bsas | troca.*Buenos.*42.195.*Porto
em vez de buenos aires quero fazer a maratona de floripa | troca.*Buenos.*42.195.*Florian
nao quero mais maratona, so meia | troca.*21.0975
troca a maratona pela meia | troca.*21.0975
quero fazer a meia de buenos aires no lugar da maratona | troca.*21.0975.*Buenos
# viagem
vo viajar dia 2 e volto dia 9 | viagem.*2027-01-02.*2027-01-09
vou pra praia do dia 26 ate dia 3/1 | viagem.*2026-12-26.*2027-01-03
to indo pra bahia semana que vem, volto so dia 10 | viagem.*2026-12-28.*2027-01-10
viagem a trabalho de segunda a quarta | viagem.*2026-12-28.*2026-12-30
viajo amanha e so volto domingo | viagem.*2026-12-25.*2026-12-27
vou passar o reveillon fora, de 30 a 3, mas levo o tenis | viagem.*2026-12-30.*2027-01-03.*"corre":true
viajando ate dia 5 | viagem.*2026-12-24.*2027-01-05
carnaval vou viajar | viagem.*2027-02-06.*2027-02-10
vou viajar dia 15 de janeiro e fico 10 dias | viagem.*2027-01-15.*2027-01-24
ferias de 4 a 18 de janeiro, da pra correr la | viagem.*2027-01-04.*2027-01-18.*"corre":true
entro de ferias dia 11/01, vou ficar 2 semanas sem correr | viagem.*2027-01-11.*2027-01-24.*"corre":false
tiro ferias em fevereiro inteiro | viagem.*2027-02-01.*2027-02-28
nas férias não vou correr, é de 10/7 a 24/7 | viagem.*2027-07-10.*2027-07-24.*"corre":false
viajo de 10 a 20 de março, não vai dar pra correr | viagem.*2027-03-10.*2027-03-20.*"corre":false
viajo de 10 a 20 de março e não vou correr | ^.{0,3}"t":"viagem".*2027-03-10.*2027-03-20.*"corre":false[^{]*$
to viajando de 5 a 12/1, nao da pra correr la | viagem.*2027-01-05.*2027-01-12.*"corre":false
viajo pra buenos aires dia 17/9 e volto dia 22/9 | viagem.*2027-09-17.*2027-09-22
vou pra buenos aires dia 16 de setembro | fala
vou pro rio de 5 a 9 de fevereiro | viagem.*2027-02-05.*2027-02-09
semana que vem to em sp a trabalho | viagem.*2026-12-28.*2027-01-03
semana que vem nao vou conseguir treinar | viagem.*2026-12-28.*"corre":false
semana que vem to de férias | viagem.*2026-12-28
operei o joelho, 2 meses sem correr | (mal|viagem).*(2027-02-21)
vou ficar um mes parado | viagem.*2027-01-22
preciso de uma semana de folga em fevereiro | pausaNoMes.*"mes":1.*"n":7
semana que vem ta puxada no trabalho | alivia.*2026-12-28
oi, tudo bem? entao, semana que vem eu vou viajar a trabalho de segunda a quinta e nao vou conseguir correr, mas no fim de semana da normal, blz? | ^.{0,3}"t":"viagem".*2026-12-28.*2026-12-31.*"corre":false[^{]*$
# dias
terca nao rola mais, mudou meu horario no trampo | (folga.*sempre|semDia.*\\[1\\])
n consigo mais as quintas | semDia.*\\[3\\]
sabado agora tenho aula, sem corrida | folga.*2026-12-26
comecei faculdade a noite, seg qua e sex nao da | semDia.*\\[0,2,4\\]
tira o sabado | folga.*"dia":5.*sempre
quinta feira é dia de futebol | semDia.*\\[3\\]
nao posso mais correr nem terça nem quinta | semDia.*\\[1,3\\]
da pra encaixar mais um dia? quarta to livre | comDia.*\\[2\\]
quero add um treino na sexta | comDia.*\\[4\\]
posso correr de segunda tbm | comDia.*\\[0\\].*true
libera mais um dia na semana, quero correr 5x | nDias.*"n":5
a partir de janeiro consigo correr 5 dias | nDias.*"n":5
quero correr todo dia | nDias.*"n":6
quero correr 5 dias | nDias.*"n":5
consigo correr só 3 dias agora | nDias.*"n":3
agora so da pra treinar 4 dias | nDias.*"n":4
quero correr 4 dias por semana | nDias.*"n":4
só consigo terça, quinta e domingo | "dias".*\\[1,3,6\\]
posso correr ter, qui, sáb e dom | "dias".*\\[1,3,5,6\\]
toda quinta não dá | semDia.*\\[3\\]
não corro às segundas | semDia.*\\[0\\]
tenho plantão toda quarta | semDia.*\\[2\\]
quinta não dá | folga.*"dia":3
nao consigo correr de manha na quinta | (folga|perg)
# longão
da pra fazer o longao no sabado em vez de domingo? | longo.*"d":5
esse domingo nao da o longao, joga pra sabado | longo.*"d":5.*2026-12-26.*"sempre":false
longao so na sexta de manha agora | longo.*"d":4.*true
quero fazer o longao amanha | longo.*2026-12-25.*"sempre":false
domingo tenho almoço em familia, longao antes | longo.*2026-12-26
prefiro longão no sábado | longo.*"d":5.*true
muda o longão pra sábado | longo.*"d":5
longão sempre no sábado | longo.*"d":5.*true
antecipa o longao pra sexta | longo.*2026-12-25.*false
# corpo
torci o pe jogando bola | mal.*dor
meu joelho ta doendo dms | mal.*dor
to com uma dorzinha na canela mas da pra correr | mal.*dorzinha
canelite de novo, vou parar 10 dias | mal.*2027-01-02
acordei com a panturrilha travada | mal.*dor
senti uma fisgada na coxa no treino de hj | mal.*dor
peguei uma gripe forte, to de cama | mal.*febre
to com covid, parado uma semana | mal.*febre.*2026-12-30
tive febre ontem | mal.*febre
to mt cansado essa semana, pega leve | alivia.*2026-12-24.*2026-12-27
semana puxada no trampo, quero treinar menos | (alivia|ajuste.*-1)
passei mal no treino | alarme
senti dor no peito correndo | alarme
melhorei do joelho | voltei
o joelho melhorou | voltei
to 100%, bora | voltei
ja to bom da gripe | voltei
nao to mais gripado | voltei
nao to com dor nenhuma | voltei
to sem dor | voltei
minha gripe passou | voltei
voltei de ferias | voltei
nao to cansado | fala
# tempo e meta
fiz 5k em 23 e 40 ontem | feito.*2026-12-23.*"km":5.*"seg":1420
corri a sao silvestre em 1h28 | marca.*15.*5280
meu rp nos 10 é 48:30 | marca.*10.*2910
fechei a meia em 2h05 mes passado | marca.*21.*7500
fiz 3 km em 15 min no teste | marca.*3.*900
21km 1:58 | marca.*21.*7080
meu pace nos 10k é 5:20 | marca.*10.*3200
fiz 10k em 52 min | marca.*10.*3120
corri 5km em 24:30 | marca.*5.*1470
da pra fazer sub 4 em bsas? | meta.*14400
minha meta é 1:50 na sp city | meta.*6600.*21
quero baixar dos 50 nos 10k | meta.*3000.*10
quero terminar a maratona em 3 horas e 45 | meta.*13500
corri 10 km hoje em 1h05 | feito.*"km":10.*"seg":3900
acabei fazendo 10 km hoje em 55 min | feito.*"km":10.*"seg":3300
# correu
corri so 3 hj, nao aguentei | feito.*"km":3
fiz 12 em vez de 8 no domingo | feito.*2026-12-20.*"km":12
fiz o treino mas parei no km 4 | feito.*"km":4
corri 7km na terça | feito.*2026-12-22.*"km":7
fiz o treino de terça | feito.*2026-12-22
corri 3 dos 6 km hoje | feito.*"km":3
corri só metade do treino hoje | feito.*metade
hoje fiz so 4 | feito.*"km":4
treino feito | feito.*2026-12-24
eu já corri terça e ontem | feito.*2026-12-22.*2026-12-23
corri 5 km leve ontem em 35 min | feito.*"km":5
# furou
n deu pra treinar terça | furo.*2026-12-22
perdi o longao de domingo | furo.*2026-12-20
ontem choveu e nao corri | furo.*2026-12-23
faltei semana passada inteira | furo.*2026-12-14.*2026-12-20
nao corri essa semana | furo.*2026-12-21.*2026-12-24[^,]*$
furei terça e ontem | furo.*2026-12-22.*2026-12-23
nao fiz o treino de hj, posso fazer amanha? | move.*2026-12-24.*2026-12-25
hj nao rola, faço amanha | move.*2026-12-24.*2026-12-25
# mudar de dia
passa o treino de hoje pra amanhã | move.*2026-12-24.*2026-12-25
passa pra amanhã | move.*2026-12-24.*2026-12-25
deixa pra amanhã | move.*2026-12-24.*2026-12-25
hoje não, amanhã | move.*2026-12-24.*2026-12-25
hoje nao, deixa pra amanha | move.*2026-12-24.*2026-12-25
joga pra sexta | move.*2026-12-24.*2026-12-25
melhor amanhã, hoje não dá | move.*2026-12-24.*2026-12-25
hoje não, sábado | folga.*2026-12-24
deixa pra domingo | folga.*2026-12-24
passa pra sábado | move.*2026-12-24.*2026-12-26
faço amanhã | move.*2026-12-24.*2026-12-25
posso trocar o de sabado com o de domingo? | move.*2026-12-26.*2026-12-27
joga o tiro de terça pra quarta | move.*2026-12-29.*2026-12-30
troca o treino de hoje com o de sabado | move.*2026-12-24.*2026-12-26
faço hoje a noite ou amanha cedo? | perg.*ou
hoje não vai dar | folga.*2026-12-24
amanhã não vou conseguir | folga.*2026-12-25
nao vou correr amanha nem sabado, e o longao pode ser na segunda? | folga.*2026-12-25.*2026-12-26.*longo.*2026-12-28
natal não corro | folga.*2026-12-25
quero correr amanhã | extra.*2026-12-25
quero correr 8 km amanhã | extra.*2026-12-25.*"km":8
# leve ou pesado
ta mt leve esse plano | ajuste.*1
ta pegado demais, baixa ai | ajuste.*-1
aumenta o volume um pouco | ajuste.*1
ta facil, quero mais | ajuste.*1
muito km pra mim | ajuste.*-1
tá muito puxado | ajuste.*-1
nao ta puxado nao | fala
nao ta facil | ajuste.*-1
ta puxado mas ta bom | fala
to me sentindo bem, posso aumentar? | ajuste.*1
na verdade corro 35 km por semana | vol.*35
corro uns 40 por semana | vol.*40
corro 40km/semana | vol.*40
# duas ideias
quero a meia de floripa e nao consigo mais quinta | prova.*Florian.*(semDia|folga).*3
fiz 10k em 49 e quero correr 5 dias | marca.*10.*2940.*nDias.*5
to gripado e viajo dia 3 ate dia 8 | mal.*viagem.*2027-01-03.*2027-01-08
meia em abril e viajo de 10 a 20 de maio. quinta não dá | prova.*"mes":3.*viagem.*2027-05-10.*folga
# perguntas
por que esse treino? | perg.*porque
por que tão devagar? | perg.*devagar
qual o treino de amanhã? | perg.*dia.*2026-12-25
que ritmo eu corro no leve? | perg.*ritmo
quanto falta pra prova? | perg.*falta
o que eu como antes do longão? | perg.*comer
posso fazer musculação? | perg.*forca
bom dia | fala
qual o sentido da vida | ^\\[\\]$
xablau | ^\\[\\]$
`.split('\n').map(x => x.trim()).filter(x => x && x[0] !== '#');
let ok = 0, n = 0;
for (const l of L) { const i = l.lastIndexOf(' | '), f = l.slice(0, i), e = new RegExp(l.slice(i + 3).replace(/\\\\/g, '\\')), r = JSON.stringify(T.leFrase(f, {hoje, cfg, pl})); n++; if (e.test(r)) ok++; else console.log('X', f, '\n     quer', e.source, '\n     deu ', r); }
console.log(ok, 'de', n);
