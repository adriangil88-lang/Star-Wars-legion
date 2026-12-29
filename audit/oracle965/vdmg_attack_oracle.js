// ORÁCULO 965: Vehicle Damage por ATAQUE real (Resiliency: «When a Vehicle with a Resilience value has a number of Wounds equal to or more than its Resilience value, after the effect causing this is resolved, the Vehicle gains a Vehicle Damage token»; ejemplo del libro: AAT con 3 Heridas sufre 3 más → ficha tras resolver el ataque). AAT #179 (res 6) / X-34 #25 (res 4) vs Stormtroopers #103, dados forzados.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),A=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let AF='crit';Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?AF:'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?AF:'blank'});
const ST=103;
const go=(vid,fac,pre,o)=>{o=o||{};const S=E.newGame(D,[{faction:fac,units:[{id:vid}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const V=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[V].minis.forEach(m=>{m.x=30;m.y=16;m.ang=-Math.PI/2;m.dead=false});
 let left=pre;for(const m of S.units[V].minis){const k=Math.min(left,D.units[vid].w||1);m.wounds=k;left-=k}if(o.done)S.units[V].vdmgDone=true;
 S.phase='activation';S.sub='acting';S.turn=1;S.units[Z].order={rank:'Corps',faceup:true};S.cur={uid:Z,actions:2,done:[],suppressed:false,needRally:false};
 const po=A.poolOptions(D,S,Z,V,false);if(!po.ok)return {err:'no atacable '+JSON.stringify(po).slice(0,150)};
 const wi=A.weaponsOf(D,S.units[Z]).findIndex(w=>/Blaster/.test(w.n));const ch=po.eligible.map(e=>({mini:e.mini,weapon:wi}));
 let r=E.apply(D,S,{t:'attack',p:1,uid:Z,target:V,choices:ch});if(r.error)return {err:r.error};let ev=(r.events||[]).slice(),g=0;
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<30){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]});ev=ev.concat(r.events||[]);if(r.error)return {err:r.error}}
 const u=r.state.units[V];const w=u.minis.reduce((s,m)=>s+(m.dead?(D.units[vid].w||1):(m.wounds||0)),0);return {err:null,w,vd:u.tokens.vdmg||0,ev:ev.some(e=>e.t==='vdmg')}};
let a=go(179,'Separatist',3);chk('AAT con 3 Heridas sufre 3+ más (ejemplo del libro): gana la ficha tras el ataque (err '+a.err+', heridas '+a.w+', ficha '+a.vd+')',!a.err&&a.w>=6&&a.vd===1&&a.ev);tick('book');
a=go(179,'Separatist',0);chk('AAT sin Heridas previas: tras el ataque queda por debajo de 6 → sin ficha (heridas '+a.w+', ficha '+a.vd+')',!a.err&&a.w<6&&a.vd===0&&!a.ev);tick('below');
a=go(179,'Separatist',2);chk('AAT con 2 previas +4 = exactamente 6 = Resilience: gana la ficha (heridas '+a.w+', ficha '+a.vd+')',!a.err&&a.w===6&&a.vd===1);tick('eq');
a=go(179,'Separatist',1);chk('AAT con 1 previa +4 = 5 < 6: sin ficha (heridas '+a.w+', ficha '+a.vd+')',!a.err&&a.w===5&&a.vd===0);tick('lt');
a=go(179,'Separatist',3,{done:true});chk('AAT que ya ganó la ficha en la partida: no gana otra (ficha '+a.vd+')',!a.err&&a.vd===0);tick('once');
a=go(25,'Rebel',0);chk('X-34 (res 4) con 0 previas y ≥4 heridas del ataque: gana la ficha (heridas '+a.w+', ficha '+a.vd+')',!a.err&&(a.w>=4?a.vd===1:a.vd===0));tick('x34');
console.log('ORÁCULO 965 (Vehicle Damage por ataque) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
