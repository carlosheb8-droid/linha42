const T=require('../src/texto.js');const {BA}=require('./ver.js');
const hoje=process.argv[2]||'2026-12-23',cfg={inicio:'2026-12-24',dias:[1,3,5,6],longo:6,vol:25,maior:12,marca:{km:10,seg:3000},provas:[BA]};
const F=`quero fazer uma meia maratona em julho antes de buenos aires
Quero uma meia em julho
quero uma meia, sei lá, em julho antes da de Buenos Aires
vou correr a sp city dia 25/7
coloca a golden run do rio
quero fazer a meia de porto alegre
bota um 10k dia 14/3
quero correr 10 km em março como treino
vou fazer a são silvestre
uma meia daqui a 12 semanas
meia do rio pra valer
quero correr a maratona do rio em vez de buenos aires
agora meu alvo é a maratona de porto alegre
cancela a meia de julho
desisti da meia
não vou mais fazer buenos aires
viajo de 10 a 20 de março
vou viajar dia 5 até dia 12
semana que vem não corro
vou estar de férias de 15/01 a 30/01 mas dá pra correr
não consigo correr quinta
quinta não dá
toda quinta não dá
não corro às segundas
só consigo terça, quinta e domingo
posso correr ter, qui, sáb e dom
quero correr 5 vezes por semana
só 3 dias por semana
longão no sábado
passa o longão pra sábado
troca terça por quarta
passa o treino de hoje pra amanhã
hoje não vai dar
amanhã não dá
não corri ontem
furei hoje
corri 8 km hoje
fiz 10k em 52 min
meu tempo na meia é 1h52
corri 5km em 24:30
meu melhor 21k é 1:45:30
minha maratona foi 3h58
quero fechar em 4h
quero fazer sub 4
tô com dor no joelho
to gripado
machuquei a panturrilha, paro até dia 10
tô morto
tá muito puxado
ta facil demais
diminui o volume
corro 30 km por semana
já melhorei
voltei de viagem
não vou mais viajar
natal não corro
dia 1 de janeiro folga
casamento sábado
quero correr amanhã
bom dia
qual o sentido da vida
quero treinar mais
tenho plantão toda quarta
nao posso segunda nem quarta
vou parar 2 semanas
quero uma prova de 5 km em fevereiro
meia em abril e viajo de 10 a 20 de maio. quinta não dá`.split('\n');
for(const f of F){const r=T.leFrase(f,{hoje,cfg});console.log(f.padEnd(62),'→',r.map(o=>JSON.stringify(o)).join('  ')||'—')}
