// ORÁCULO 973: Repair 1: Capacity 1 (free action) como palabra clave de la propia unidad (Geonosian Warriors #197) — FAQ/ref: «free action» no gasta acción; Repair solo a Droid Trooper/Vehículo aliado a alcance 1 con LDV; Capacity agota; ficha de Herida sobre la carta
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(o)=>{o=o||{};const S=E.newGame(D,[{faction:'Separatist',units:[{id:197},{id:o.ally||10}],hand:[]},{faction:'Rebel',units:[{id:30}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const [X,V]=S.players[0].units,Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[V].minis.forEach((m,i)=>{m.x=(o.far?60:30)+i*1.2;m.y=o.far?60:13;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*4;m.y=80;m.ang=-Math.PI/2;m.dead=false});
 S.units[V].minis[0].wounds=o.w===undefined?1:o.w;
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:o.act===undefined?2:o.act,done:[],suppressed:false,needRally:false};if(o.used&&S.units[X].caps&&S.units[X].caps[0])S.units[X].caps[0].used=S.units[X].caps[0].cap;return {S,X,V}};
const use=(c)=>{const acts=E.ucardActions(D,c.S,c.X).filter(x=>x.cap);if(!acts.length)return {err:'sin acción Repair disponible',n:0};let r=E.apply(D,c.S,{t:'ucard',p:0,uid:c.X,name:acts[0].name});if(r.error)return {err:r.error};let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<10){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:(pd.opts||[])[0],uids:pd.cand?[pd.cand[0]]:undefined});if(r.error)return {err:r.error}}
 const u=r.state.units[c.V];return {err:null,w:u.minis.reduce((s,m)=>s+(m.wounds||0),0),acts:r.state.cur.actions,used:r.state.units[c.X].caps[0].used,cap:r.state.units[c.X].caps[0]}};
let c=mk();let caps=c.S.units[c.X].caps||[];chk('Geonosian Warriors tiene Repair 1 Capacity 1 (free) como capacidad ('+JSON.stringify(caps)+')',caps.length===1&&caps[0].kind==='Repair'&&caps[0].x===1&&caps[0].cap===1&&caps[0].free===true);tick('caps');
c=mk();let a=use(c);chk('Repair 1 libre sobre IG-11 herido: quita la Herida (w '+a.w+', err '+a.err+')',!a.err&&a.w===0);tick('heal');
chk('Acción libre: no gasta acciones (acciones '+a.acts+')',!a.err&&a.acts===2);tick('free');
chk('Capacity 1: used=1 tras usarla ('+a.used+')',!a.err&&a.used===1);tick('used');
c=mk({used:true});a=use(c);chk('Capacity agotada: no se ofrece (err '+a.err+')',!!a.err);tick('capmax');
c=mk({far:true});a=use(c);chk('Aliado lejano: sin objetivo (err '+a.err+')',!!a.err);tick('far');
c=mk({ally:103});a=use(c);chk('Stormtroopers (no Droid) no son objetivo de Repair (err '+a.err+')',!!a.err);tick('nodroid');
c=mk({act:0});a=use(c);chk('Sin acciones restantes, la acción libre sigue disponible (err '+a.err+', acts '+a.acts+')',!a.err&&a.w===0);tick('act0');
console.log('ORÁCULO 973 (Repair libre de unidad) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
