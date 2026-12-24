const T=require('../src/texto.js'),U=require('../src/mudar.js'),M=require('../src/motor.js');const {BA}=require('./ver.js');
const hoje=process.argv[2]||'2026-12-23',cfg={inicio:'2026-12-24',dias:[1,3,5,6],longo:6,vol:25,maior:12,marca:{km:10,seg:3000},provas:[BA],fora:[],trocas:[],extra:{}};
const pl=M.agora(cfg,{},hoje);
for(const f of require('fs').readFileSync(__dirname+'/frases.js','utf8').match(/const F=`([^`]+)`/)[1].split('\n')){
 const o=T.leFrase(f,{hoje,cfg});if(!o.length){console.log('\n· '+f+'\n   não entendi');continue}
 const r=U.aplica(o,{hoje,cfg,feitos:{},pl});const n=r.mexeu?M.agora(r.cfg,r.feitos,hoje):null;
 console.log('\n· '+f);if(r.opcoes)console.log('   opções:',r.opcoes.map(x=>(x.sim?'●':'○')+x.nome+' '+x.data+(x.nota?' ('+x.nota+')':'')).join(' | '));if(r.perguntas.length)console.log('   pergunta:',r.perguntas.map(p=>p.txt+' '+p.ops.map(q=>(q[0]===p.val?'●':'○')+q[1]).join(' ')).join(' || '));
 for(const x of r.falas)console.log('   diz:',x);if(n)for(const x of M.explica(pl,n,cfg,r.cfg))console.log('   -',x);
}
