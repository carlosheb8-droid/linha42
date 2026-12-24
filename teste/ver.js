const M=require((process.env.SRC||'../src')+'/motor.js');
const BA={id:'ba',nome:'Maratona de Buenos Aires',data:'2027-09-19',km:42.195,alvo:true};
const SP={id:'sp',nome:'SP City 21K',data:'2027-07-25',km:21.0975},BA21={id:'b21',nome:'21K de Buenos Aires',data:'2027-08-22',km:21.0975};
const perfis={
 zero:{inicio:'2026-12-24',dias:[1,3,5],longo:5,vol:0,maior:0,marca:null,provas:[BA]},
 zeroMeia:{inicio:'2026-12-24',dias:[1,3,5],longo:5,vol:0,maior:0,marca:null,provas:[{...BA21,alvo:true}]},
 tres:{inicio:'2026-12-28',dias:[1,3,6],longo:6,vol:15,maior:7,marca:null,provas:[BA]},
 cinco:{inicio:'2026-12-28',dias:[0,1,3,4,6],longo:6,vol:45,maior:18,marca:{km:21.0975,seg:6300},provas:[BA,SP]},
 seis:{inicio:'2027-01-04',dias:[0,1,2,3,5,6],longo:6,vol:70,maior:26,marca:{km:42.195,seg:11400},provas:[BA,SP]},
 curto:{inicio:'2027-06-28',dias:[1,3,5,6],longo:6,vol:30,maior:14,marca:{km:10,seg:3000},provas:[BA]},
 treino21:{inicio:'2026-12-24',dias:[1,3,5,6],longo:6,vol:25,maior:12,marca:{km:10,seg:3000},provas:[BA,BA21]},
 rio:{inicio:'2026-12-24',dias:[1,3,5,6],longo:6,vol:25,maior:12,marca:{km:10,seg:3000},provas:[BA,{id:'rj',nome:'Maratona do Rio',data:'2027-05-30',km:42.195}]},
 dez:{inicio:'2026-12-24',dias:[1,3,5],longo:5,vol:12,maior:5,marca:{km:5,seg:1800},provas:[{id:'d',nome:'10K',data:'2027-03-14',km:10,alvo:true}]},
 sab:{inicio:'2026-12-24',dias:[1,3,5,6],longo:6,vol:25,maior:12,marca:{km:10,seg:3000},provas:[BA,{id:'rj',nome:'Meia do Rio',data:'2027-05-29',km:21.0975}]},
 medio:{inicio:'2026-12-24',dias:[1,3,5,6],longo:6,vol:20,maior:8,marca:{km:10,seg:3300},provas:[BA]},
 medioMeia:{inicio:'2026-12-24',dias:[1,3,5,6],longo:6,vol:20,maior:8,marca:{km:10,seg:3300},provas:[BA,{id:'sp',nome:'SP City 21K',data:'2027-07-25',km:21.0975}]},
};
const mostra=(n,c,f,h)=>{const p=M.plano(c,f,h);console.log('\n==',n,'| nível',p.nivel,'| maior longão',p.maiorLongo,'| pico',p.pico,'| semanas',p.N, p.apertou?'| passo maior':'');
 for(const s of p.semanas)console.log(s.seg.slice(5),s.fase.padEnd(11),(s.cl+s.s).padEnd(4),String(Math.round(s.km)).padStart(3),'km L',String(s.longo).padStart(4),' ',s.ses.map(x=>'STQQSSD'[M.dsem(x.data)]+':'+(x.tipo==='leve'?(x.sub?'r':'')+x.km:x.tipo==='longo'?'L'+x.km+(x.sub?'*':''):x.tipo+' '+x.nome+' ('+x.km+')')).join('  '));return p};
if(require.main===module)for(const n of (process.argv[2]||'medio,medioMeia').split(','))mostra(n,perfis[n]);
module.exports={M,BA,perfis,mostra};
