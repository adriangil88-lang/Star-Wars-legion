// ORÁCULO 970: Treat X: Capacity Y (FAQ: «choose an allied non-Droid Trooper Trooper unit within 1 and LOS and place 1 Wound token on the card that has the Treat X: Capacity Y keyword. Remove a total of up to X Wound and/or Poison tokens from the chosen unit or Restore up to X miniatures… cannot be used if the card has a number of Wound tokens equal to or exceeding Y»). Stormtroopers #103 + FX-9 Medical Droid (Treat 1: Capacity 2), aliado Stormtroopers/Droid. El JUGADOR elige si quita Heridas o Veneno.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FX=D.upgrades[100].i;const FAC='Empire';
const mk=(o)=>{o=o||{};const S=E.newGame(D,[{faction:FAC,units:[{id:103,upgrades:[FX]},{id:o.ally||103}],hand:[]},{faction:'Rebel',units:[{id:30}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const [X,V]=S.players[0].units,Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[V].minis.forEach((m,i)=>{m.x=(o.far?60:30)+i*1.2;m.y=o.far?60:13;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*4;m.y=80;m.ang=-Math.PI/2;m.dead=false});
 const w=o.w===undefined?1:o.w;S.units[V].minis[0].wounds=w;S.units[V].tokens.poison=o.po===undefined?1:o.po;
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};if(o.used)S.units[X].caps[0].used=S.units[X].caps[0].cap;return {S,X,V}};
const use=(c,pick)=>{const acts=E.ucardActions(D,c.S,c.X).filter(x=>x.cap);if(!acts.length)return {err:'sin acción Treat disponible'};let r=E.apply(D,c.S,{t:'ucard',p:0,uid:c.X,name:acts[0].name});if(r.error)return {err:r.error};const log=[];let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<10){const pd=r.state.pend[0];if(pd.k==='units'||pd.eff==='capTgt'){r=E.apply(D,r.state,{t:'decide',p:pd.p,uids:[c.V]});if(r.error)return {err:r.error};continue}
  log.push({eff:pd.eff,opts:pd.opts.slice()});const ch=pick&&pd.opts.includes(pick)?pick:pd.opts[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:ch});if(r.error)return {err:r.error}}
 const u=r.state.units[c.V];return {err:null,w:u.minis.reduce((s,m)=>s+(m.wounds||0),0),po:u.tokens.poison||0,log,used:r.state.units[c.X].caps[0].used}};
let c=mk();let a=use(c);chk('Treat 1 con 1 Herida y 1 Veneno: se ofrece elegir (log '+JSON.stringify(a.log)+', err '+a.err+')',!a.err&&a.log.some(l=>l.eff==='capPk'&&l.opts.length===2));tick('offer');
c=mk();a=use(c,'1');chk('Elegir quitar 1 Veneno: queda la Herida (w '+a.w+', po '+a.po+')',!a.err&&a.w===1&&a.po===0);tick('poison');
c=mk();a=use(c,'0');chk('Elegir quitar 0 Veneno (1 Herida): queda el Veneno (w '+a.w+', po '+a.po+')',!a.err&&a.w===0&&a.po===1);tick('wound');
c=mk({w:0,po:1});a=use(c);chk('Solo Veneno: lo quita sin preguntar (w '+a.w+', po '+a.po+', log '+JSON.stringify(a.log)+')',!a.err&&a.po===0&&!a.log.some(l=>l.eff==='capPk'));tick('onlypo');
c=mk({w:1,po:0});a=use(c);chk('Solo Herida: la quita (w '+a.w+', po '+a.po+')',!a.err&&a.w===0);tick('onlyw');
c=mk();a=use(c,'1');chk('Capacity 2: tras usarla used=1 (used '+a.used+')',!a.err&&a.used===1);tick('cap');
c=mk({used:true});a=use(c);chk('Capacity agotada: no se puede usar (err '+a.err+')',!!a.err);tick('capmax');
c=mk({far:true});a=use(c);chk('Aliado lejano: sin objetivo (err '+a.err+')',!!a.err);tick('far');
c=mk({ally:10});a=use(c);chk('Droid Trooper aliado (IG-11) no es objetivo de Treat (err '+a.err+')',!!a.err);tick('droid');
console.log('ORÁCULO 970 (Treat X) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
