// La IA no hace siempre lo mismo: en partidas IA vs IA se usan variantes distintas de objetivo de ataque y de destino de movimiento/retirada; todas las acciones son válidas (el motor no las rechaza).
const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),A2=require('./ai2.js'),SP=require('./selfplay.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const tags={},rej={n:0},tot={n:0};const apply0=E.apply;
E.apply=function(D_,S,a){if(a&&(a.v||a.tl)){tot.n++;const k=a.v?'mv:'+a.v:'tgt:'+a.tl;tags[k]=(tags[k]||0)+1}const r=apply0.apply(this,arguments);if(r&&r.error&&a&&(a.v||a.tl)&&/at game /.test(new Error().stack))rej.n++;return r};
const lv=process.env.LV||'hard';let done=0;
for(let g=1;g<=6;g++){const r=SP.game(g*17,[lv,lv]);if(r.winner>=0||r.n>50)done++}
const ks=Object.keys(tags);console.log('variantes usadas',ks.length,JSON.stringify(tags).slice(0,400));
ok(done===6,'las partidas terminan');ok(rej.n===0,'variantes rechazadas por el motor en la partida real: '+rej.n+' de '+tot.n);
ok(ks.filter(k=>k.startsWith('mv:')).length>=4,'al menos 4 destinos de movimiento distintos');ok(ks.filter(k=>k.startsWith('tgt:')).length>=4,'al menos 4 tipos de objetivo de ataque distintos');
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
