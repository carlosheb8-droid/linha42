/* sorteia corredores e confere se o plano respeita as regras que promete */
const {M,BA}=require('./ver.js'),A=require((process.env.SRC||'../src')+'/ajuste.js');
let sem=+process.argv[3]||7;const rnd=()=>{sem=(sem*1664525+1013904223)>>>0;return sem/4294967296},ent=(a,b)=>a+Math.floor(rnd()*(b-a+1)),um=l=>l[ent(0,l.length-1)];
const erro={},exemplo={};const anota=(r,c,x)=>{erro[r]=(erro[r]||0)+1;exemplo[r]??=[JSON.stringify(c),x]};
const DURO=['limiar','tiro','subida','variado','ritmo','teste','longo','prova'];let n=0,nivel={};
const N=+process.argv[2]||3000;
for(let t=0;t<N;t++){
 /* AUTO=1: o plano escolhe os dias, e a pessoa só diz os que não dá */
 const AUTO=!!process.env.AUTO,nao=AUTO?[0,1,2,3,4,5,6].sort(()=>rnd()-.5).slice(0,um([0,0,0,1,1,2,3,4])).sort():[];
 const nd=AUTO?3:ent(3,6),dias=AUTO?[0,1,2,3,4,5,6].filter(d=>!nao.includes(d)):[0,1,2,3,4,5,6].sort(()=>rnd()-.5).slice(0,nd).sort(),fds=dias.filter(d=>d>4),longo=fds.length?um(fds):um(dias),vol=um([0,8,15,20,25,30,40,50,65,80]),maior=vol?Math.min(35,Math.round(vol*(.3+rnd()*.25))):0,inicio=M.mais('2026-12-24',ent(0,200));
 const alvoK=um([42.195,42.195,21.0975,10,5]),alvoD=M.mais(inicio,ent(alvoK>30?70:alvoK>15?45:30,270)),provas=[{id:'a',nome:'A',data:alvoD,km:alvoK,alvo:true}];
 for(let k=ent(0,2);k>0;k--){const d=M.mais(inicio,ent(10,M.entre(inicio,alvoD)-7));if(d>inicio&&d<alvoD&&!provas.some(p=>Math.abs(M.entre(p.data,d))<10))provas.push({id:'p'+k,nome:'P'+k,data:d,km:um([5,10,21.0975,21.0975,42.195]),...(rnd()<.2&&{modo:um(['treino','valendo'])})})}
 const fora=[];if(rnd()<.3){const de=M.mais(inicio,ent(5,120));fora.push({de,ate:M.mais(de,ent(2,30)),motivo:'viagem'})}
 const c={inicio,dias,longo,...(AUTO&&{auto:true,nao,...(rnd()<.3&&{quer:um([5,6])})}),vol,maior,marca:rnd()<.7?{km:10,seg:ent(2100,4500)}:null,provas,fora,ajuste:um([-1,0,0,0,1]),...(process.env.GOSTO&&{gosto:{fortes:um([undefined,0,1,2]),tipo:um([undefined,'tiro','firme','subida','variado']),teto:um([undefined,18,24,30]),medida:um([undefined,'min'])}})};
 let p;try{p=M.plano(c)}catch(e){anota('quebrou: '+e.message,c,e.stack.split('\n')[1]);continue}
 n++;nivel[p.nivel]=(nivel[p.nivel]||0)+1;
 const L=Object.values(p.dias).sort((a,b)=>a.data<b.data?-1:1),estaFora=d=>fora.some(f=>d>=f.de&&d<=f.ate);
 for(const x of L){
  if(!(x.km>0)||!isFinite(x.km))anota('km inválido',c,x);
  if(x.tipo!=='prova'){if(!dias.includes(M.dsem(x.data)))anota('treino em dia que ele não corre',c,x);if(estaFora(x.data))anota('treino em dia fora',c,x);if(x.data<inicio)anota('antes de começar',c,x);if(provas.some(q=>q.data===M.mais(x.data,1)))anota('treino na véspera',c,x)}
  if(x.tipo!=='anda'&&x.km<2.5)anota('curto demais',c,x);
  if(!x.passos?.length||!x.porque)anota('sem passos',c,x);
 }
 for(let i=1;i<L.length;i++)if(DURO.includes(L[i].tipo)&&DURO.includes(L[i-1].tipo)&&M.entre(L[i-1].data,L[i].data)===1&&!(L[i].tipo==='longo'&&L[i].km<8)&&!(L[i-1].tipo==='longo'&&L[i-1].km<8))anota('dois fortes seguidos',c,[L[i-1].data,L[i-1].tipo,L[i].tipo,dias.join('')]);
 const fez=[[M.mais(inicio,-3),Math.max(maior,vol/nd)]];
 for(const x of L){const antes=fez.filter(([d])=>M.entre(d,x.data)<=31&&d<M.segunda(x.data)),jan=antes.length?fez.filter(([d])=>M.entre(d,x.data)<=31).map(y=>y[1]):[],mx=Math.max(...(jan.length?jan:fez.slice(-1).map(y=>y[1])));const vo=p.semanas.find(s=>x.data>=s.seg&&x.data<=s.dom)?.voltando,dois=vo?Math.max(0,...fez.filter(([d])=>M.entre(d,x.data)<=75).map(y=>y[1])):0;if(x.tipo==='longo'&&vol>=6&&jan.length&&x.km>Math.max(mx*p.passo,mx+.5,dois*.7)+.51)anota('longão cresceu demais',c,[x.data,x.km,mx]);fez.push([x.data,x.km])}
 /* o volume: até o passo do plano acima da melhor das últimas 12 semanas, e depois de prova ou parada no máximo 30% acima da melhor das últimas 4 */
 const S=p.semanas;let voltas=0,bom=0,vs=Array(4).fill(Math.max(vol,vol<6?13:6));
 for(const s of S){const pk=s.ses.filter(x=>x.tipo==='prova').reduce((a,x)=>a+Math.min(x.km,21),0),km=s.ses.filter(x=>x.tipo!=='prova').reduce((a,x)=>a+x.km,0),m=Math.max(...vs.slice(-12)),m4=Math.max(...vs.slice(-4));
  if(s.fase==='anda'){vs.push(km+pk);continue}
  if(s.fase!=='prova'&&!s.voltando&&km>Math.max(m*p.passo,m+2.5)+4)anota('semana cresceu demais',c,[s.seg,km,m,s.fase]);
  if(s.fase!=='prova'&&!s.voltando&&km>m4*1.3+(s.fase==='fora'?7:5.5))anota('semana saltou',c,[s.seg,km,m4,s.fase]);
  /* a volta da parada: metade do nível de antes se foram 4 semanas, 60% se foram 2, 78% se foi menos. daí sobe 20% por semana */
  if(s.fase==='fora'){if(S[S.indexOf(s)-1]?.fase!=='fora')bom=m;voltas=0}else if(s.voltando){const off=fora.length?M.entre(fora[0].de,fora[0].ate)+1:0,k=(off>=28?.5:off>=14?.6:.78)*1.2**voltas,teto=Math.min((k<1?bom*k*1.05:1e9),Math.max(m*p.passo,m+2.5))+4.5;if(km>teto)anota('voltou alto demais da parada',c,[s.seg,km,Math.round(teto),m]);voltas++}
  /* com os dias por conta do plano: nada picado, nada comprido demais, e folga toda semana */
  if(AUTO&&!s.prova&&s.seg>=inicio&&!fora.length&&!provas.some(q=>q.data>s.dom&&M.entre(s.dom,q.data)<4||q.data<s.seg&&M.entre(q.data,s.seg)<8)){const lv=s.ses.filter(x=>x.tipo==='leve');
   if(km>=22&&lv.some(x=>x.km<4))anota('corrida picada',c,[s.seg,s.fase,s.ses.map(x=>x.tipo+x.km)]);
   if(lv.some(x=>x.km>14))anota('leve comprido demais',c,[s.seg,s.ses.map(x=>x.tipo+x.km)]);
   const lg=s.ses.find(x=>x.tipo==='longo');if(lg&&lg.km>=8&&lv.some(x=>x.km>=lg.km))anota('leve do tamanho do longão',c,[s.seg,s.ses.map(x=>x.tipo+x.km)]);
   if(s.ses.length>6)anota('sem folga',c,s.seg);if(s.ses.length<3&&!/volta|polimento/.test(s.fase)&&km>20)anota('dias de menos',c,[s.seg,s.fase,s.ses.map(x=>x.tipo+x.km)])}
  if(AUTO&&s.n<(S[S.indexOf(s)-1]?.n||0))anota('dias que sobem e descem',c,s.seg);
  vs.push(km+pk);if(s.ses.length>dias.length+(s.prova?1:0))anota('dias a mais',c,s.seg);if(!s.ses.length&&s.fase!=='fora'&&s.fase!=='volta'&&s.livres!==0&&!fora.length&&s.seg>inicio)anota('semana vazia',c,[s.seg,s.fase])}
 /* o que os estudos pedem: quase tudo leve, dose de treino forte que cabe, longão grande quando dá tempo, ladeira só pra quem pede */
 const T=x=>A.tempoT(x.passos,p.r)/60,F=x=>M.duroS(x.passos,p.r)/60,gosto=c.gosto||{};let tl=0,tf=0;
 for(const s of p.semanas){if(s.fase==='anda')continue;const l=s.ses.filter(x=>x.tipo!=='prova');if(!l.length)continue;const t=l.reduce((a,x)=>a+T(x),0),f=l.reduce((a,x)=>a+F(x),0);tl+=t;tf+=f;
  if(t>120&&f/t>(gosto.fortes===2?.42:.31)&&s.fase!=='prova'&&s.fase!=='polimento')anota('semana forte demais',c,[s.seg,s.fase,Math.round(100*f/t)+'%',l.map(x=>x.tipo+' '+x.nome+' '+(x.sub||'')+' '+Math.round(F(x))+'/'+Math.round(T(x)))]);
  const q=l.filter(x=>M.FORTES.includes(x.tipo)),lr=l.find(x=>x.tipo==='longo'&&x.sub);if(q.length+(lr?1:0)>(gosto.fortes===2?3:2))anota('três dias pesados',c,[s.seg,l.map(x=>x.nome+' '+(x.sub||''))]);}
 if(tl>1500&&tf/tl>(gosto.fortes===2?.27:.2))anota('plano forte demais',c,Math.round(100*tf/tl)+'%');
 for(const x of L){const f=F(x),t=T(x);if(x.tipo==='subida'&&gosto.tipo!=='subida')anota('ladeira sem pedir',c,x.data);
  if({limiar:43,tiro:27,variado:27,subida:12,ritmo:78}[x.tipo]<f)anota('treino forte grande demais: '+x.tipo,c,[x.data,x.nome,x.sub,Math.round(f)]);
  if(x.tipo!=='longo'&&x.tipo!=='prova'&&t>125)anota('treino de semana longo demais',c,[x.data,x.nome,Math.round(t)]);
  if(x.tipo==='longo'&&t>(alvoK>30||provas.some(q=>q.km>30)?212:165))anota('longão longo demais',c,[x.data,x.km,Math.round(t)]);
  if(!['prova','anda'].includes(x.tipo)&&Math.abs(M.somaKm(x.passos,p.r)-x.km)>.55)anota('a conta dos passos não fecha',c,[x.data,x.nome,x.km,M.somaKm(x.passos,p.r)]);
  if(!['prova','anda','teste'].includes(x.tipo)){const y=A.montaT(A.pecas(x),p.r);if(JSON.stringify(y.passos)!==JSON.stringify(x.passos))anota('não desmonta e monta igual: '+x.tipo,c,[x,y])}
  const pv=provas.find(q=>q.data>x.data&&M.modoDa(q,p.alvo)==='valendo');if(pv&&M.entre(x.data,pv.data)<3&&M.FORTES.includes(x.tipo))anota('treino forte colado na prova',c,[x.data,pv.data])}
 const longe=L.filter(x=>x.tipo==='longo'&&x.data<alvoD).map(x=>[x.km,T(x)]),limpo=provas.length===1&&!fora.length&&!gosto.teto&&c.ajuste>=0;
 if(limpo&&alvoK>30&&vol>=25&&maior>=9&&nd>=4&&M.entre(inicio,alvoD)>=196){if(longe.filter(([k,t])=>k>=24||t>=165).length<3)anota('maratona com menos de 3 longões grandes',c,longe.map(x=>x[0]).join(' '))}
 if(limpo&&alvoK>20&&alvoK<22&&vol>=25&&maior>=10&&nd>=4&&M.entre(inicio,alvoD)>=112){if(!longe.some(([k,t])=>k>=17||t>=130))anota('meia sem longão de 18',c,longe.map(x=>x[0]).join(' '))}
 const a=p.semanas.findIndex(s=>s.prova?.id==='a'),w=p.semanas;if(alvoK>30&&a>4&&p.nivel!=='nao'&&!fora.length&&!w.slice(a-6,a).some(s=>s.prova||s.fase==='volta')){const k=[3,2,1].map(q=>w[a-q].km),rs=w[a].ses.filter(x=>x.tipo!=='prova').reduce((q,x)=>q+x.km,0);if(!(k[0]>k[1]&&k[1]>=k[2]&&k[2]>rs))anota('não descansa pra maratona',c,[...k,rs])}
}
console.log(n,'planos conferidos',JSON.stringify(nivel));
for(const k in erro)console.log('FALHA',k,erro[k],'\n   ',process.env.CHEIO?exemplo[k][0]:exemplo[k][0].slice(0,420),'\n   ',JSON.stringify(exemplo[k][1]));
if(!Object.keys(erro).length)console.log('nenhuma regra quebrada');
