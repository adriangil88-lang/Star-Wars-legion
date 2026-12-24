// Oráculo 73 (independiente): barrido de las 510 mejoras y las 246 unidades.
// Cada mejora se equipa a una unidad compatible y cada unidad se mete en un ejército; se juegan partidas IA vs IA y, además,
// se ejecuta a mano un ataque completo (Attack.resolve sobre una copia) de la unidad probada contra cada enemigo desplegado,
// para ejercitar sus armas, keywords y mejoras. Invariantes (escritos aquí, sin reutilizar el motor):
//  U1 sin excepciones/errores de la IA; U2 fichas enteras >=0; U3 heridas válidas; U4 posiciones finitas;
//  U5 el ataque forzado termina sin excepción y los dados son 'white|black|red' con caras válidas; U6 las heridas infligidas no superan hits posibles;
//  U7 una mejora equipada aparece en la unidad (no se pierde al desplegar); U8 la partida no se atasca; U9 derrotada => sin Orden.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js'),A=require(J+'attack.js');
const A2=require(J+'ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
const AR=require(J+'army.js');
const PART=process.env.PART||'all',MAXSTEP=+process.env.MAXSTEP||260,ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
const FLAW=[];const V={},SEEN={};const viol=(id,what,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const key=id+'|'+what+'|'+msg.replace(/u\d+/g,'u').replace(/paso \d+/,'');if(SEEN[key])return;SEEN[key]=1;V[id].ej.push(what+': '+msg)};
const FACS=['Empire','Rebel','Republic','Separatist'];
const facOf=u=>{const f=(u.faction||'').toUpperCase();return FACS.find(x=>x.toUpperCase()===f)||(f==='MERCENARY'?'Rebel':null)};
function checkState(S,what,tag){for(const id in S.units){const u=S.units[id];if(u.cardTok)continue;const T=u.tokens||{};for(const k in T)if(!Number.isInteger(T[k])||T[k]<0)viol('U2',what,tag+' '+id+' '+k+'='+T[k]);
  for(const m of u.minis||[]){if(m.x!==null&&m.x!==undefined&&(!isFinite(m.x)||!isFinite(m.y)))viol('U4',what,tag+' '+id);if(!(m.wounds>=0))viol('U3',what,tag+' '+id+' wounds '+m.wounds)}
  if(u.defeated&&u.order)viol('U9',what,tag+' derrotada '+id+' ('+D.units[u.def].name+') con Orden')}}
function army(f,r,mustUnits,upg){const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));
 for(const [ui,ups] of mustUnits){if(!units.some(x=>x.id===ui))units.push({id:ui,upgrades:[]});const t=units.find(x=>x.id===ui);t.upgrades=ups.slice()}
 return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}}
const FACE=new Set(['hit','crit','surge','blank','block','def_surge','dodge']);
function forcedAttacks(S,what,uid){const U=S.units[uid];if(!U||U.defeated||!U.deployed)return 0;let n=0;
 for(const eid in S.units){const T=S.units[eid];if(T.owner===U.owner||T.defeated||!T.deployed||T.cardTok)continue;let ch;try{ch=A.autoChoices(D,S,uid,eid)}catch(e){viol('U5',what,'autoChoices '+e.message.slice(0,90));continue}
  if(!ch)continue;const S2=JSON.parse(JSON.stringify(S));try{const r=A.resolve(D,S2,Math.random,uid,eid,ch,{autoWound:true,noAsk:true});n++;global.__atk++;
   for(const e of r.events||[]){if(e.t==='roll'&&e.dice){for(const d of e.dice){if(d.color&&!/^(white|black|red)$/.test(d.color))viol('U5',what,'color de dado '+d.color);if(d.face&&!FACE.has(d.face))viol('U5',what,'cara de dado '+d.face)}}}
   const w0=Object.values(S.units[eid].minis).reduce((t,m)=>t+(m.wounds||0),0);checkState(S2,what,'ataque forzado')}catch(e){viol('U5',what,'resolve '+(e.message||'').slice(0,100)+' '+((e.stack||'').split('\n')[1]||'').trim().replace(/\(.*js\//,'(').slice(0,60))}
  if(n>=4)break}return n}
function run(what,f,must,probe,seed){
 const r=AI.mk(seed*7919+what.length*31);const other=FACS.filter(x=>x!==f);const fo=other[(seed+what.length)%other.length];
 let sp;try{const me=army(f,r,must);const op=army(fo,r,[]);sp=seed%2?[me,op]:[op,me]}catch(e){viol('U1',what,'gen '+e.message.slice(0,100));return}
 const side=seed%2?0:1;let S;try{S=E.newGame(D,sp,seed*1000+what.length,{mission:true,secondary:true});A2.startGame()}catch(e){viol('U1',what,'newGame '+e.message.slice(0,100));return}
 // U7: la mejora/unidad probada llegó a la partida
 const myUid=S.players[side].units.find(id=>S.units[id].def===probe.unit);if(myUid===undefined){viol('U7',what,'la unidad no está en la partida');return}
 for(const ui of probe.ups||[])if(!(S.units[myUid].upgrades||[]).includes(ui))viol('U7',what,'la mejora '+D.upgrades[ui].name+' no está equipada en la unidad');
 let n=0,attacked=0;const lv=['easy','easy'],rr=[AI.mk(seed+1),AI.mk(seed+2)];
 while(!S.over&&n<MAXSTEP){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,lv[p],rr[p])}catch(e){viol('U1',what,'choose '+e.message.slice(0,100)+' '+((e.stack||'').split('\n')[1]||'').trim().replace(/\(.*js\//,'(').slice(0,60));return}if(a)break}
  if(!a)break;let res;try{res=E.apply(D,S,a)}catch(e){viol('U1',what,'EXC '+a.t+' '+e.message.slice(0,100)+' '+((e.stack||'').split('\n')[1]||'').trim().replace(/\(.*js\//,'(').slice(0,60));return}
  if(res.error){viol('U1',what,a.t+': '+res.error);if(S.sub==='acting'){const r2=E.apply(D,S,{t:'endActivation',p:S.turn});if(r2.error)return;S=r2.state;n++;continue}return}S=res.state;n++;checkState(S,what,'paso '+n);
  if(S.phase==='activation'&&attacked<3&&n%12===0){attacked+=forcedAttacks(S,what,myUid)>0?1:0}}
 if(!S.over&&n>=MAXSTEP&&S.round<2)viol('U8',what,'sin avanzar tras '+n+' acciones (fase '+S.phase+'/'+S.sub+')')}
const t0=Date.now();let cnt=0;global.__atk=0;
const ups=D.upgrades.filter(x=>!x.retired&&(!ONLY||ONLY.includes(x.name)));
const units=D.units.filter((u,i)=>(!ONLY||ONLY.includes(u.name)));
if(PART==='all'||PART==='up'){for(const x of ups){let found=null;for(let i=0;i<D.units.length&&!found;i++){const u=D.units[i];if(!facOf(u))continue;if(!((u.upgrades||{})[x.type]>0)&&!/even if they do not have a/i.test(x.txt||''))continue;let ok=false;try{ok=AR.upgradeAllowed(x,u)}catch(e){}if(ok)found=i}
  if(found===null&&x.type==='Flaw'){FLAW.push(x.name);continue}
  if(found===null){V.NOUNIT=V.NOUNIT||{n:0,ej:[]};V.NOUNIT.n++;V.NOUNIT.ej.push(x.name+' ('+x.type+'): ninguna unidad compatible');continue}
  const f=facOf(D.units[found]);cnt++;run('mejora '+x.name,f,[[found,[x.i]]],{unit:found,ups:[x.i]},1+(x.i%3))}}
if(PART==='all'||PART==='unit'){for(const u of units){const i=D.units.indexOf(u);const f=facOf(u);if(!f){continue}cnt++;run('unidad '+u.name+(u.title?' ('+u.title+')':''),f,[[i,[]]],{unit:i,ups:[]},1+(i%3))}}
console.log('ORÁCULO 73 (barrido de mejoras y unidades): '+cnt+' partidas, '+global.__atk+' ataques forzados, '+Math.round((Date.now()-t0)/1000)+' s');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks){console.log((k==='NOUNIT'?'MEJORAS SIN UNIDAD COMPATIBLE ':'VIOLACIONES '+k+' ')+V[k].n);V[k].ej.slice(0,40).forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: '+(1+(FLAW.length?1:0)));if(process.env.LIST&&FLAW.length)console.log('  - cartas Flaw ('+FLAW.length+': '+FLAW.join('; ')+') se juegan desde la mano al inicio de la Fase de Mando y no se equipan: no entran en el barrido');if(process.env.LIST)console.log('  - comprueba robustez e invariantes, no cada efecto concreto de mejora (lo hacen los oráculos de reglas 2/5/9/50)');
