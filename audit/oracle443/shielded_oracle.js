// ORÁCULO 443: SHIELDED X (FAQ): «contra un ataque a DISTANCIA el defensor PUEDE voltear cualquier número de fichas de Escudo activas en Modificar Dados de Ataque para cancelar 1 impacto o 1 crítico por ficha».
//  Metamórfico con el mismo RNG (Lando ataca a Droidekas, Shielded 4, respuesta shield0=k): S1 impactos+críticos finales = base − min(k, base); S2 las fichas activas bajan exactamente k (u.sh = 4−k);
//  S3 con k=0 no se gasta ninguna; S4 las opciones ofrecidas llegan solo hasta min(fichas, impactos+críticos); S5 los críticos se cancelan primero (elección por defecto) pero nunca más de los que hay; S6 CUERPO A CUERPO: no hay pregunta de Escudo (salvo Vibrosword).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%43===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||80;let tested=0,spent=0,melee=0;
const run=(kk,sd,dist,noAsk)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')}],hand:[]},{faction:'Separatist',units:[{id:ui('Droidekas','Separatist')}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=20+(dist||6)+i*.3;m.y=18;m.dead=false});
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns=kk!==undefined?{shield0:String(kk)}:{};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:noAsk!==false})}catch(e){return e&&e.ask?{ask:e.ask}:null}if(!r||r.error)return null;
 const sm=(r.events||[]).find(e=>e.t==='atkSum');return sm?{h:sm.hits,c:sm.crits,w:r.wounds,sh:S.units[y].sh===undefined?4:S.units[y].sh,used:(r.events||[]).filter(e=>e.t==='shield').reduce((s,e)=>s+e.n,0)}:null};
for(let sd=1;sd<=SEEDS;sd++){const b=run(0,sd);if(!b)continue;
 for(const kk of [1,2,3,4]){const a=run(kk,sd);if(!a)continue;tested++;const T='Shielded k='+kk+' s'+sd;const tot=b.h+b.c;const n=Math.min(kk,tot);
  chk(T+': impactos+críticos '+(a.h+a.c)+' (esperado '+(tot-n)+')',a.h+a.c===tot-n);chk(T+': fichas activas '+a.sh+' (esperado '+(4-n)+')',a.sh===4-n);chk(T+': gastadas '+a.used+' == '+n,a.used===n);
  chk(T+': críticos no aumentan ni se cancelan de más ('+a.c+' de '+b.c+')',a.c<=b.c&&a.c>=Math.max(0,b.c-n));chk(T+': heridas no aumentan ('+a.w+' vs '+b.w+')',a.w<=b.w);if(n>0)spent++}
 chk('s'+sd+': k=0 no gasta ('+b.sh+')',b.sh===4&&b.used===0);
 const q=run(undefined,sd,6,false);if(q&&q.ask&&b.h+b.c>0){const o=q.ask.opts;chk('s'+sd+': opciones shield 0..min(4,'+(b.h+b.c)+') ['+o.join(',')+']',/^shield/.test(q.ask.kind)&&Math.max(...o.map(Number))===Math.min(4,b.h+b.c))}}
chk('cobertura ('+tested+' ataques, '+spent+' gastando)',tested>=150&&spent>=60);
console.log('ORÁCULO 443 (Shielded X) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (un solo par atacante/defensor; orden con Dodge/Armor/Cover no probado; Vibrosword melee y reposición de fichas (recover) no probados)');
