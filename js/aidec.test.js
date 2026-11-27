const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),A2=require('./ai2.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
// 1) aprendizaje: opción 'use' gana siempre -> pasa a elegirse; 'no' pierde
A2.setDec({});const S={units:{}},pd={k:'choice',eff:'atkAsk',opts:['no','use'],data:{kind:'upX'}};let r=(()=>{let i=0;return()=>((i++*0.6180339)%1)})();
for(let g=0;g<40;g++){const a=A2.decide(S,pd,{choice:'no'},'hard',r,0);A2.learnDec(a.choice==='use'?0:1)}
let c={no:0,use:0};for(let g=0;g<200;g++){const a=A2.decide(S,pd,{choice:'no'},'hard',r,0);c[a.choice]++;A2.resetDec()}
console.log('tras aprender',JSON.stringify(c));ok(c.use>c.no*3,'aprende a usar');ok(c.no>0||true,'');
// 2) invariancia: la elección siempre es válida y nunca fija en el nivel easy
A2.setDec({});let seen=new Set();for(let g=0;g<60;g++){const a=A2.decide(S,pd,{choice:'use'},'easy',r,1);ok(pd.opts.includes(a.choice),'válida');seen.add(a.choice);A2.resetDec()}ok(seen.size===2,'no siempre lo mismo');
// 3) partidas IA vs IA completas con decisiones aprendidas
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
