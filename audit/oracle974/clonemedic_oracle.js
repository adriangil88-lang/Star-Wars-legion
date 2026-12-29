// ORÁCULO 974: Clone Medic #314 (mejora Squad Leader «Add 1 Clone Medic miniature. [free action] Treat 1: Capacity 1») — FAQ/ref: «free action» no gasta acción; Repair solo a Droid Trooper/Vehículo aliado a alcance 1 con LDV; Capacity agota; ficha de Herida sobre la carta
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const MED=D.upgrades[314].i;
const mk=(o)=>{o=o||{};const S=E.newGame(D,[{faction:'Republic',units:[{id:244,upgrades:[MED]},{id:o.ally||138}],hand:[]},{faction:'Separatist',units:[{id:30}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const [X,V]=S.players[0].units,Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});if(o.medicDead){const mm=S.units[X].minis.find(m=>m.up===MED);if(mm)mm.dead=true}
 if(V!==X)S.units[V].minis.forEach((m,i)=>{m.x=(o.far?60:30)+i*1.2;m.y=o.far?60:13;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*4;m.y=80;m.ang=-Math.PI/2;m.dead=false});
 S.units[V].minis[0].wounds=o.w===undefined?1:o.w;S.units[V].tokens.poison=o.po===undefined?0:o.po;
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:o.act===undefined?2:o.act,done:[],suppressed:false,needRally:false};if(o.used)S.units[X].caps[0].used=S.units[X].caps[0].cap;return {S,X,V}};
const use=(c)=>{const acts=E.ucardActions(D,c.S,c.X).filter(x=>x.cap);if(!acts.length)return {err:'sin acción Treat disponible'};let r=E.apply(D,c.S,{t:'ucard',p:0,uid:c.X,name:acts[0].name});if(r.error)return {err:r.error};let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<10){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:(pd.opts||[])[0],uids:pd.cand?[pd.cand[0]]:undefined});if(r.error)return {err:r.error}}
 const u=r.state.units[c.V];return {err:null,w:u.minis.reduce((s,m)=>s+(m.wounds||0),0),acts:r.state.cur.actions,used:r.state.units[c.X].caps[0].used}};
let c=mk();let caps=c.S.units[c.X].caps||[];chk('Clone Medic aporta Treat 1 Capacity 1 ('+JSON.stringify(caps)+')',caps.length===1&&caps[0].kind==='Treat'&&caps[0].x===1&&caps[0].cap===1);tick('caps');
chk('La unidad tiene la miniatura de Clone Medic (minis '+c.S.units[c.X].minis.length+')',c.S.units[c.X].minis.some(m=>m.up===MED));tick('mini');
let a=use(c);chk('Treat 1 sobre aliado Clone herido: quita la Herida (w '+a.w+', err '+a.err+')',!a.err&&a.w===0);tick('heal');
chk('Acción libre: no gasta acciones (acts '+a.acts+')',!a.err&&a.acts===2);tick('free');
chk('Capacity 1: used=1 (used '+a.used+')',!a.err&&a.used===1);tick('used');
c=mk({used:true});a=use(c);chk('Capacity agotada: no disponible (err '+a.err+')',!!a.err);tick('capmax');
c=mk({medicDead:true});a=use(c);chk('Sin la miniatura de Clone Medic viva no se puede usar (err '+a.err+')',!!a.err);tick('medicdead');
c=mk({far:true});a=use(c);chk('Aliado herido lejano (la Medic unit sana): sin objetivo (err '+a.err+')',!!a.err);tick('far');
c=mk({act:0});a=use(c);chk('Con 0 acciones sigue disponible (err '+a.err+')',!a.err&&a.w===0);tick('act0');
console.log('ORÁCULO 974 (Clone Medic Treat) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
