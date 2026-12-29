// ORÁCULO 976: Cover X (Reglamento): «When a unit with the Cover X keyword defends against a Ranged attack, during the Apply Dodge and Cover step, it increases its Cover by X.» (Cobertura máx. 2 antes de reducir; Sharpshooter X la reduce después). Ataque real contra Sun Fac (#161, Cover 1)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js'),Attack=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?'hit':'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});
const cover=(atk,bar,o)=>{o=o||{};const S=E.newGame(D,[{faction:'Empire',units:[{id:atk}],hand:[]},{faction:'Separatist',units:[{id:161}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.5;m.y=17;m.ang=-Math.PI/2;m.dead=false});
 S.terrain=bar?[{id:'bar1',poly:[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(p=>[p[0]+30.9,p[1]+14.5]),h:1,type:'scatter',cover:'heavy',barricade:true,cx:30.9,cy:14.5,ang:0,owner:1}]:[];if(o.sup)S.units[Z].tokens.suppression=o.sup;
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const po=Attack.poolOptions(D,S,X,Z,false);if(!po||!po.ok)return {err:'nook'};const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});let ev=(r.events||[]).slice(),g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<12){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:(pd.opts||[])[0],uids:pd.cand?[pd.cand[0]]:undefined});if(r.error)return {err:r.error};ev=ev.concat(r.events||[])}
 const c=ev.find(e=>e.t==='cover');return {err:r.error||null,cover:c?c.cover:'(sin evento)'}};
const ST=103,SC=72;
let a=cover(ST,false);chk('Cover 1 sin terreno: Cobertura ligera ('+JSON.stringify(a)+')',!a.err&&a.cover==='light');tick('c1');
a=cover(ST,true);chk('Cover 1 + barricada (pesada=2): no pasa de 2 → pesada ('+JSON.stringify(a)+')',!a.err&&a.cover==='heavy');tick('cap2');
a=cover(ST,false,{sup:9});chk('Cover 1 + Suppressed/Panic (+1): Cobertura pesada ('+JSON.stringify(a)+')',!a.err&&a.cover==='heavy');tick('sup');
a=cover(SC,false);chk('Scout Troopers (Sharpshooter 1) vs Cover 1: reduce a ninguna ('+JSON.stringify(a)+')',!a.err&&a.cover==='none');tick('sharp');
a=cover(SC,true);chk('Sharpshooter 1 vs 2 (tope) → ligera ('+JSON.stringify(a)+')',!a.err&&a.cover==='light');tick('sharp2');
console.log('ORÁCULO 976 (Cover X) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
