// ORÁCULO 956: Sniper Team (FAQ: «if one of its Attack Pools contain only weapons that have the Sniper Team keyword, upgrade each of those weapon's attack dice if the unit has not made a Move during this Activation and each miniature in the attacking unit has LOS to 1 or more miniatures in the defending unit. If you upgrade any dice in this way, at the end of the Convert Attack Surges step for that Attack Pool, you may cancel all the attack dice in that Attack Pool and skip to the Assign Suppression Token to Defender step. If you do, and if 1 or more crit results were canceled, the defending unit suffers 1 Wound.»). DH-447 Sniper Rifle (mejora 74) en Rebel Commandos #1 vs Stormtroopers #103.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),A=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let AF='crit',DF='blank',rolledDef=0;Dice.rollPool=(r,k,cs)=>{if(k==='def')rolledDef+=cs.length;return cs.map(c=>({color:c,face:k==='atk'?AF:DF}))};Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?AF:DF});
const CMD=1,ST=103,SN=74;
const go=(opt)=>{opt=opt||{};const S=E.newGame(D,[{faction:'Rebel',units:[{id:CMD,upgrades:[SN]}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+(opt.dy||16);m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:opt.moved?['move']:[],suppressed:false,needRally:false};if(opt.moved)S.cur.nMoves=1;
 const wl=A.weaponsOf(D,S.units[X]);const sw=wl.findIndex(w=>(w.kw||[]).includes('Sniper Team'));const ow=wl.findIndex((w,i)=>i!==sw&&A.parseRange&&0);
 const po=A.poolOptions(D,S,X,Z,false);const el=po.ok?po.eligible.find(e=>e.weapons.includes(sw)):null;
 if(!el)return {err:'arma Sniper no elegible (dy '+(opt.dy||16)+') '+JSON.stringify(po.eligible||po.reason),sw};
 const ch=[{mini:el.mini,weapon:sw}];if(opt.extra)ch.push({mini:el.mini===0?1:0,weapon:opt.extra});
 rolledDef=0;let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});let g=0,asked=false,AE=(r.events||[]).slice();while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<40){const pd=r.state.pend[0];let choice=pd.opts[0];if(pd.data&&pd.data.kind==='sniperTeam'){asked=true;if(opt.cancel)choice='cancel';else choice='no'}r=E.apply(D,r.state,{t:'decide',p:pd.p,choice});AE=AE.concat(r.events||[])}
 if(r.error)return {err:r.error};const B=r.state.units[Z];return {err:null,asked,wounds:B.minis.reduce((s,m)=>s+(m.dead?(D.units[ST].w||1):(m.wounds||0)),0),sup:B.tokens.suppression||0,rolledDef}};
let a;
AF='crit';a=go({cancel:true});chk('Sniper Team con 3 Críticos: se ofrece cancelar (err '+a.err+', asked '+a.asked+')',!a.err&&a.asked===true);tick('asked');
chk('Cancelar todos con Críticos cancelados: el defensor sufre exactamente 1 Herida (heridas '+a.wounds+')',!a.err&&a.wounds===1);tick('crit_wound');
chk('Al cancelar se salta la defensa (no se tiran dados de defensa) y se asigna Supresión (dados def '+a.rolledDef+', sup '+a.sup+')',!a.err&&a.rolledDef===0&&a.sup===1);tick('skip');
a=go({cancel:false});chk('Sin cancelar: 3 Críticos con defensa en blanco = 3 heridas (heridas '+a.wounds+')',!a.err&&a.asked&&a.wounds===3);tick('nocancel');
AF='hit';a=go({cancel:true});chk('Cancelar con solo Hits: 0 Heridas y aun así Supresión (hubo Hits en la tirada) (heridas '+a.wounds+', sup '+a.sup+')',!a.err&&a.asked&&a.wounds===0&&a.sup===1);tick('hits_cancel');
AF='blank';a=go({cancel:true});chk('Sin Hit/Crit: no se ofrece cancelar (asked '+a.asked+', err '+a.err+')',!a.err&&a.asked===false);tick('blank');
AF='crit';a=go({cancel:true,moved:true});chk('Con Move en la activación: sin mejora y sin opción de cancelar (asked '+a.asked+', err '+a.err+')',!a.err&&a.asked===false);tick('moved');
AF='crit';a=go({cancel:true,extra:1});chk('Reserva con otra arma que no es Sniper Team (A280): no es «solo Sniper Team» → sin mejora ni opción (asked '+a.asked+', err '+a.err+')',!a.err&&a.asked===false);tick('mixed');
console.log('ORÁCULO 956 (Sniper Team) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
