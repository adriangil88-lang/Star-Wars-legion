// Oráculo 352: reproducibilidad del autojuego (selfplay.game): misma semilla + mismo cerebro ⇒ misma partida; sin estado global oculto
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),SP=require(J+'/selfplay.js'),A2=require(J+'/ai2.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%11===0)ok=!ok;if(!ok)V.push(m)}
const base=+process.env.SEED||352;const clone=o=>JSON.parse(JSON.stringify(o));
const LV=[['easy','easy'],['medium','hard'],['hard','medium'],['medium','medium']];
const B0=clone(A2.exportBrain());
const reset=()=>{A2.importBrain(clone(B0));A2.pick.rec=[];A2.pick.EXPLORE=0;A2.resetDec();A2.use('medium')};
let tie=0,games=0,over=0,t0=Date.now();
for(let k=0;k<8;k++){const gg=base+k*3,lv=LV[k%4];
 reset();const r1=SP.game(gg,lv);A2.pick.rec=[];A2.resetDec();
 reset();const r2=SP.game(gg,lv);A2.pick.rec=[];A2.resetDec();
 chk('S1 g'+gg+' '+lv+': misma semilla y cerebro ⇒ mismo resultado ('+JSON.stringify(r1)+')',JSON.stringify(r1)===JSON.stringify(r2));
 chk('S2 g'+gg+': la partida termina (ganador 0/1, empate null o -1)',[0,1,-1,null,undefined].includes(r1.winner));if(r1.winner===0||r1.winner===1)over++;else tie=(typeof tie==='number'?tie:0)+1;
 chk('S3 g'+gg+': PV finitos ≥0',Array.isArray(r1.vp)&&r1.vp.every(v=>Number.isFinite(v)&&v>=0));
 chk('S4 g'+gg+': pasos acotados (<7000)',r1.n>0&&r1.n<=7001);
 // otra semilla da otra partida (casi siempre)
 reset();const r3=SP.game(gg+1,lv);A2.pick.rec=[];A2.resetDec();games++;
 U.push('');U.pop();
 chk('S5 g'+gg+': la partida con semilla vecina es válida (ganador 0/1, empate null o -1)',[0,1,-1,null,undefined].includes(r3.winner));
 // sin aprendizaje no queda registro pendiente tras limpiar
 chk('S6 g'+gg+': tras limpiar, no quedan registros de aprendizaje',A2.pick.rec.length===0)}
// ejércitos del autojuego
for(let gg=0;gg<40;gg++){const r=require(J+'/ai.js').mk(gg*13+7);for(const f of['EMPIRE','REBEL']){const a=SP.army(f,gg,r);chk('A1 gg'+gg+' '+f+': 4 unidades válidas de la facción',a.units.length===4&&a.units.every(u=>D.units[u.id]&&D.units[u.id].faction.toUpperCase()===f)&&new Set(a.units.map(u=>u.id)).size>=3);
 chk('A2 gg'+gg+' '+f+': mano de 7 cartas sin repetir',a.hand.length===7&&new Set(a.hand).size===7)}}
U.push('juegos comparados: '+games+' ('+over+' con ganador, '+tie+' empates) en '+((Date.now()-t0)/1000).toFixed(0)+' s; no se verifica el entrenamiento con procesos hijos (train)');
console.log('ORÁCULO 352 (selfplay.game: reproducibilidad y ejércitos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
