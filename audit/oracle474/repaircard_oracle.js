// ORÁCULO 474: Repair X: Capacity Y IMPRESA EN LA CARTA DE UNIDAD (R2-D2 «Repair 2: Capacity 2 (action)», Geonosian Warriors «Repair 1: Capacity 1 (free action)») — FAQ de keywords.
//  Al usar la Card action/Free Card action: elegir una unidad aliada Droid Trooper o Vehicle a Range 1 y LOS, poner 1 Herida sobre la carta; quitar en total hasta X fichas de Herida/Ion/Daño de Vehículo o Restaurar hasta X minis.
//  No se puede usar si las fichas de la carta ≥ Y. Cada keyword es una acción distinta, una vez por activación.
//  T1 la acción existe (antes: el motor solo leía Capacity de MEJORAS → R2-D2 y Geonosian no tenían la acción); T2 coste: Card action 1 acción, Free 0; T3 candidatas: aliadas Droid Trooper/Vehicle a ≤Range 1, no enemigas, no lejanas, no Troopers no droides;
//  T4 quita exactamente min(X, fichas) Ion; T5 Capacity: tras Y usos ya no se ofrece; T6 una vez por activación.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%17===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f,kw)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase()&&(!kw||(u.kw||[]).some(k=>kw.test(k))));
const CASES=[['R2-D2','Rebel','Repair 2',2,2,false,'Rebel Troopers'],['Geonosian Warriors','Separatist','Repair 1',1,1,true,'B1 Battle Droids']];
let tested=0;
function mk(ai,fac,droid,nonDroid){const S=E.newGame(D,[{faction:fac,units:[{id:ai},{id:droid},{id:nonDroid}],hand:[]},{faction:fac==='Rebel'?'Empire':'Rebel',units:[{id:ui(fac==='Rebel'?'Stormtroopers':'Rebel Troopers',fac==='Rebel'?'Empire':'Rebel')}],hand:[]}],7);S.pend=[];S.adv=[null,null];
 const ids=S.players[0].units,en=S.players[1].units[0];const pl=(id,x,y)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=x+(i%2)*1.5;m.y=y+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
 pl(ids[0],10,18);pl(ids[1],10,24);pl(ids[2],16,24);pl(en,22,18);
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];ids.concat([en]).forEach(id=>{S.units[id].order={rank:'Corps',faceup:true};S.units[id].tokens.suppression=0});
 return {S,ids,en}}
function act(S,ids){const R=E.apply(D,S,{t:'activate',p:0,uid:ids[0]});if(R.error)return null;let s=R.state,g=0;while(s.pend&&s.pend[0]&&g++<6){const q=E.apply(D,s,{t:'decide',p:0,choice:(s.pend[0].opts||['skip'])[0]});if(q.error)break;s=q.state}return s}
for(const [nm,fac,name,X,Y,free,droidName] of CASES){const ai=ui(nm,fac,/Capacity/);chk(nm+' existe',ai>=0);if(ai<0)continue;
 const isDroid=/Droid/.test(D.units[ai].type);
 const dI=ui(droidName,fac);const ndI=ui(fac==='Rebel'?'Rebel Troopers':'B1 Battle Droids',fac);
 // el objetivo: un Droid Trooper aliado cercano con Ion; un Trooper NO droide aliado cercano con Heridas (inválido) — para Rebel el no droide es Rebel Troopers, para Separatist usamos Super Battle Droids?? (droide: válido) → el no droide es el propio Geonosian
 const nonD=fac==='Rebel'?ui('Rebel Troopers','Rebel'):ui('Geonosian Warriors','Separatist',/Capacity/);const droidAlly=fac==='Rebel'?ui('R2-D2','Rebel'):ui('B1 Battle Droids','Separatist');
 const c=mk(ai,fac,fac==='Rebel'?ui('Rebel Troopers','Rebel'):droidAlly,fac==='Rebel'?nonD:nonD);
 const [uid,nearA,nearB]=c.ids;const droidId=fac==='Rebel'?uid:nearA;const nonDroidId=fac==='Rebel'?nearA:nearB;
 // fichas Ion en el Droid (R2-D2 se repara a sí mismo; B1 cercano) y Heridas en el no droide
 c.S.units[droidId].tokens.ion=3;c.S.units[nonDroidId].minis[0].wounds=1;c.S.units[c.en].tokens.ion=3;
 const s=act(c.S,c.ids);if(!s){chk(nm+': activar',false);continue}
 const a0=s.cur.actions;const T=nm+' '+name+': ';
 // el nombre de la acción es c.kind+' '+c.x+' ('+c.name+')' con c.name = keyword completa
 const kwName=D.units[ai].kw.find(x=>/Capacity/.test(x));const an='Repair '+X+' ('+kwName+')';
 const R1=E.apply(D,s,{t:'ucard',p:0,uid,name:an});chk(T+'T1 la acción existe ('+(R1.error||'ok')+')',!R1.error);if(R1.error){if(process.env.DBG)console.log(JSON.stringify(Object.keys(s.units).map(i=>[i,s.units[i].def,s.units[i].deployed,s.units[i].tokens.ion,(s.units[i].caps||[]).length])),s.cur.actions);continue}tested++;
 const pd=R1.state.pend&&R1.state.pend[0];chk(T+'decisión de objetivo',!!pd&&pd.k==='units');if(!pd)continue;
 chk(T+'T3 el Droid aliado cercano es candidato',pd.cand.includes(droidId));chk(T+'T3 el Trooper no droide NO es candidato',!pd.cand.includes(nonDroidId)||nonDroidId===droidId);chk(T+'T3 no la enemiga',!pd.cand.includes(c.en));
 const ion0=R1.state.units[droidId].tokens.ion;const q=E.apply(D,R1.state,{t:'decide',p:0,uids:[droidId]});chk(T+'elegir objetivo '+(q.error||''),!q.error);if(q.error)continue;let s2=q.state,g=0;while(s2.pend&&s2.pend[0]&&g++<4){const z=E.apply(D,s2,{t:'decide',p:0,choice:(s2.pend[0].opts||[])[0]});if(z.error)break;s2=z.state}
 chk(T+'T4 quita exactamente X='+X+' fichas Ion ('+ion0+'→'+s2.units[droidId].tokens.ion+')',ion0-s2.units[droidId].tokens.ion===X);
 chk(T+'T2 coste '+(free?'0 (Free)':'1 (Card action)')+' ('+a0+'→'+s2.cur.actions+')',a0-s2.cur.actions===(free?0:1));
 const r2=E.apply(D,s2,{t:'ucard',p:0,uid,name:an});chk(T+'T6 no se repite en la misma activación',!!r2.error);
 // Capacity: contador de la carta
 const cp=s2.units[uid].caps&&s2.units[uid].caps.find(x=>x.name===kwName);chk(T+'T5 contador de usos de la carta = 1',!!cp&&cp.used===1&&cp.cap===Y);
 // agotar la Capacity y comprobar que ya no se ofrece
 const s3=JSON.parse(JSON.stringify(s2));s3.cur.actions=2;s3.units[uid].caps.find(x=>x.name===kwName).used=Y;s3.cur.done=s3.cur.done.filter(x=>x!=='cap:'+kwName);s3.units[droidId].tokens.ion=2;
 const r3=E.apply(D,s3,{t:'ucard',p:0,uid,name:an});chk(T+'T5 con Capacity agotada (Y='+Y+') no se puede usar',!!r3.error);
 s3.units[uid].caps.find(x=>x.name===kwName).used=Y-1;const r4=E.apply(D,s3,{t:'ucard',p:0,uid,name:an});chk(T+'T5 con Y-1 usos todavía se puede ('+(r4.error||'ok')+')',!r4.error)}
chk('cobertura ('+tested+')',tested>=2);
console.log('ORÁCULO 474 (Repair X: Capacity Y en carta de unidad) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Restore de minis con la acción de carta de unidad no probado aquí; LOS por terreno; Vehicle Damage/Ion con vehículos no probado)');
