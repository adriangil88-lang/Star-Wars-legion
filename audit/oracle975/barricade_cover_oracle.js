// ORÁCULO 975: Barricadas (Reglamento p.«BARRICADES»): «Barricades are open terrain and provide Trooper units that are not Creature Troopers or Heavy Troopers with heavy Cover.» Ataque real contra distintos tipos de unidad tras una barricada
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js'),Attack=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?'hit':'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});
const FACT={103:'Empire',30:'Rebel',181:'Separatist',88:'Empire',6:'Rebel'};
const cover=(tid,bar,sup)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:103}],hand:[]},{faction:FACT[tid]==='Empire'?'Rebel':FACT[tid],units:[{id:tid}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.5;m.y=17;m.ang=-Math.PI/2;m.dead=false});
 S.terrain=bar?[{id:'bar1',poly:[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(p=>[p[0]+30.9,p[1]+14.5]),h:1,type:'scatter',cover:'heavy',barricade:true,cx:30.9,cy:14.5,ang:0,owner:1}]:[];S.units[Z].sh=0;
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const po=Attack.poolOptions(D,S,X,Z,false);if(!po||!po.ok)return {err:'nook'};const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});let ev=(r.events||[]).slice(),g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<12){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:(pd.opts||[])[0],uids:pd.cand?[pd.cand[0]]:undefined});if(r.error)return {err:r.error};ev=ev.concat(r.events||[])}
 const c=ev.find(e=>e.t==='cover');return {err:r.error||null,cover:c?c.cover:'(sin evento)',ev:process.env.DBG?ev.map(e=>e.t).join(','):undefined}};
let a=cover(30,false);chk('Control sin barricada: Tauntaun sin Cover ('+JSON.stringify(a)+')',!a.err&&a.cover==='none');tick('ctl');
a=cover(6,true);let t=D.units[6];chk('Trooper normal ('+t.name+', '+t.type+') tras barricada: Cover pesada ('+JSON.stringify(a)+')',!a.err&&a.cover==='heavy');tick('trooper');
a=cover(30,true);chk('Creature Trooper (Tauntaun Riders) tras barricada: sin Cover ('+JSON.stringify(a)+')',!a.err&&a.cover==='none');tick('creature');
a=cover(88,true);chk('Emplacement Trooper (E-Web) tras barricada: Cover pesada (no es Creature ni Heavy) ('+JSON.stringify(a)+')',!a.err&&a.cover==='heavy');tick('emplacement');
a=cover(181,true);chk('Heavy Droid Trooper (Droidekas, Unconcerned: no se beneficia de Cover, ni siquiera de barricada) ('+JSON.stringify(a)+')',!a.err&&(a.cover==='none'||a.cover==='(sin evento)'));tick('heavy');

console.log('ORÁCULO 975 (Barricadas y tipo de unidad) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
