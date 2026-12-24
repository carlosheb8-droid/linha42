/* sorteia corredores e confere se o plano respeita as regras que promete */
const {M,BA}=require('./ver.js');
let sem=+process.argv[3]||7;const rnd=()=>{sem=(sem*1664525+1013904223)>>>0;return sem/4294967296},ent=(a,b)=>a+Math.floor(rnd()*(b-a+1)),um=l=>l[ent(0,l.length-1)];
const erro={},exemplo={};const anota=(r,c,x)=>{erro[r]=(erro[r]||0)+1;exemplo[r]??=[JSON.stringify(c),x]};
const DURO=['limiar','tiro','subida','variado','ritmo','teste','longo','prova'];let n=0,nivel={};
const N=+process.argv[2]||3000;
for(let t=0;t<N;t++){
 const nd=ent(3,6),dias=[0,1,2,3,4,5,6].sort(()=>rnd()-.5).slice(0,nd).sort(),fds=dias.filter(d=>d>4),longo=fds.length?um(fds):um(dias),vol=um([0,8,15,20,25,30,40,50,65,80]),maior=vol?Math.min(35,Math.round(vol*(.3+rnd()*.25))):0,inicio=M.mais('2026-12-24',ent(0,200));
 const alvoK=um([42.195,42.195,21.0975,10,5]),alvoD=M.mais(inicio,ent(alvoK>30?70:alvoK>15?45:30,270)),provas=[{id:'a',nome:'A',data:alvoD,km:alvoK,alvo:true}];
 for(let k=ent(0,2);k>0;k--){const d=M.mais(inicio,ent(10,M.entre(inicio,alvoD)-7));if(d>inicio&&d<alvoD&&!provas.some(p=>Math.abs(M.entre(p.data,d))<10))provas.push({id:'p'+k,nome:'P'+k,data:d,km:um([5,10,21.0975,21.0975,42.195]),...(rnd()<.2&&{modo:um(['treino','valendo'])})})}
 const fora=[];if(rnd()<.3){const de=M.mais(inicio,ent(5,120));fora.push({de,ate:M.mais(de,ent(2,30)),motivo:'viagem'})}
 const c={inicio,dias,longo,vol,maior,marca:rnd()<.7?{km:10,seg:ent(2100,4500)}:null,provas,fora,ajuste:um([-1, ...(process.env.GOSTO && {gosto: {fortes: [undefined, 0, 1, 2][Math.floor(Math.random() * 4)], tipo: [undefined, 'tiro', 'firme', 'subida', 'variado'][Math.floor(Math.random() * 5)], teto: [undefined, 18, 24, 30][Math.floor(Math.random() * 4)], medida: [undefined, 'min'][Math.floor(Math.random() * 2)]}}),0,0,0,1])};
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
 for(const x of L){const antes=fez.filter(([d])=>M.entre(d,x.data)<=31&&d<M.segunda(x.data)),jan=antes.length?fez.filter(([d])=>M.entre(d,x.data)<=31).map(y=>y[1]):[],mx=Math.max(...(jan.length?jan:fez.slice(-1).map(y=>y[1])));if(x.tipo==='longo'&&vol>=6&&jan.length&&x.km>Math.max(mx*p.passo,mx+.5)+.51)anota('longão cresceu demais',c,[x.data,x.km,mx]);fez.push([x.data,x.km])}
 const S=p.semanas.filter(s=>s.fase!=='anda');let vs=[Math.max(vol,vol<6?13:6)];
 for(const s of S){const km=s.ses.filter(x=>x.tipo!=='prova').reduce((a,x)=>a+x.km,0),m=Math.max(...vs.slice(-8));if(km>Math.max(m*p.passo,m+2.5)+4&&s.fase!=='prova'&&!s.voltando)anota('semana cresceu demais'+(fora.length?' (com viagem)':''),c,[s.seg,km,m,s.fase]);vs.push(Math.max(km,s.prova?0:km));if(s.ses.length>dias.length+(s.prova?1:0))anota('dias a mais',c,s.seg);if(!s.ses.length&&s.fase!=='fora'&&s.fase!=='volta'&&s.livres!==0&&!fora.length&&s.seg>inicio)anota('semana vazia',c,[s.seg,s.fase])}
 const a=p.semanas.findIndex(s=>s.prova?.id==='a'),w=p.semanas;if(alvoK>30&&a>4&&p.nivel!=='nao'&&!fora.length&&!w.slice(a-6,a).some(s=>s.prova||s.fase==='volta')){const k=[3,2,1].map(q=>w[a-q].km),rs=w[a].ses.filter(x=>x.tipo!=='prova').reduce((q,x)=>q+x.km,0);if(!(k[0]>k[1]&&k[1]>=k[2]&&k[2]>rs))anota('não descansa pra maratona',c,[...k,rs])}
}
console.log(n,'planos conferidos',JSON.stringify(nivel));
for(const k in erro)console.log('FALHA',k,erro[k],'\n   ',exemplo[k][0].slice(0,420),'\n   ',JSON.stringify(exemplo[k][1]));
if(!Object.keys(erro).length)console.log('nenhuma regra quebrada');
