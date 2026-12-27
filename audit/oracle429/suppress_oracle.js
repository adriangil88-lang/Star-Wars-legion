// ORÁCULO 429: SUPRESIÓN TRAS EL ATAQUE (reglas: paso 10 «Assign Suppression Token to Defender»; Suppressive: «+1 ficha adicional de Supresión» al defender contra una reserva Suppressive).
//  Metamórfico con el mismo RNG (la palabra clave no cambia los dados): para N semillas, ataque A DISTANCIA de Stormtroopers (y otras unidades) contra varios defensores:
//   M1 sin Suppressive la Supresión ganada es 0 o 1; M2 con Suppressive (A.wkRound) es exactamente base + (base>0 ? 1 : 0); M3 un ataque CUERPO A CUERPO nunca da Supresión;
//   M4 un defensor Vehicle nunca gana Supresión; M5 Supresión no negativa y entera. Además M6: con Suppressive y base 0 (sin hit/crit) no se gana nada.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%17===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const PAIRS=[['Stormtroopers','Empire','Rebel Troopers','Rebel',false],['Rebel Troopers','Rebel','Stormtroopers','Empire',false],['Stormtroopers','Empire','Rebel Troopers','Rebel',true],['Stormtroopers','Empire','AT-RT','Rebel',false],['Stormtroopers','Empire','Speeder Bikes','Empire',false]];
const SEEDS=+process.env.SEEDS||40;let tested=0,pos=0;
for(const [a,fa,b,fb,melee] of PAIRS){const ia=ui(a),ib=ui(b);if(ia<0||ib<0)continue;
 for(let sd=1;sd<=SEEDS;sd++){
  const mk=()=>{const S=E.newGame(D,[{faction:fa,units:[{id:ia}],hand:[]},{faction:fb===fa?(fa==='Empire'?'Rebel':'Empire'):fb,units:[{id:ib}],hand:[]}],sd*13,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
   X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*0.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=(melee?20.9:26)+i*0.3;m.y=18;m.dead=false});return [S,x,y]};
  const go=(supp)=>{const [S,x,y]=mk();if(supp)S.units[x].wkRound=['Suppressive'];const po=At.poolOptions(D,S,x,y);if(!po.ok||!!po.melee!==melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
   const r=At.resolve(D,S,rndf(sd*7+1),x,y,ch,{autoWound:true});if(r.error)return null;const before=0;return {s:S.units[y].tokens.suppression||0,ev:r.events||[]}};
  const b0=go(false),b1=go(true);if(!b0||!b1)continue;tested++;const d0=b0.s,d1=b1.s;
  chk(a+'→'+b+' s'+sd+': Supresión entera y ≥0 ('+d0+','+d1+')',Number.isInteger(d0)&&Number.isInteger(d1)&&d0>=0&&d1>=0);
  if(melee){chk(a+'→'+b+' melee s'+sd+': nunca da Supresión ('+d0+')',d0===0&&d1===0);continue}
  if(/AT-RT|Speeder/.test(b)&&/Vehicle/.test(D.units[ib].type)){chk(b+' (Vehicle) s'+sd+': no gana Supresión ('+d0+','+d1+')',d0===0&&d1===0);continue}
  chk(a+'→'+b+' s'+sd+': sin Suppressive 0 o 1 ('+d0+')',d0===0||d0===1);
  chk(a+'→'+b+' s'+sd+': con Suppressive = base + (base>0?1:0) ('+d0+'→'+d1+')',d1===d0+(d0>0?1:0));if(d0>0)pos++}}
chk('se probaron ataques suficientes ('+tested+')',tested>=40);chk('hubo ataques con Supresión base>0 ('+pos+')',pos>=10);
console.log('ORÁCULO 429 (Supresión tras el ataque / Suppressive, metamórfico) : '+N+' comprobaciones, '+tested+' ataques');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (no se prueban Overwhelm, Courage "-", Boil/Shien Mastery/Garrison ni defensor Unconcerned; solo 5 parejas de unidades; Suppressive se inyecta vía wkRound, no por arma/mejora real)');
