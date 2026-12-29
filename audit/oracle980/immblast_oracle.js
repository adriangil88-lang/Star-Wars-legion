// ORÁCULO 980: Hit the Dirt (#253, Training): «When this unit defends against a Ranged attack, during the Apply Dodge and Cover step you may expend this card. If you do, this unit rolls red defense dice instead of white defense dice when rolling its Cover Pool for this attack.» Rebel Troopers (#47) con Hit the Dirt tras barricada
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js'),Attack=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let DEFC=[];Dice.rollPool=(r,k,cs)=>{if(k==='def')DEFC.push(cs.join(','));return cs.map(c=>({color:c,face:k==='atk'?'hit':'blank'}))};Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});
const HD=D.upgrades[253].i;
const run=(o)=>{o=o||{};DEFC=[];const S=E.newGame(D,[{faction:'Empire',units:[{id:103}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:o.noup?[]:[HD]}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.5;m.y=o.melee?11:17;m.ang=-Math.PI/2;m.dead=false});
 S.terrain=o.nocover?[]:[{id:'bar1',poly:[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(p=>[p[0]+30.9,p[1]+14.5]),h:1,type:'scatter',cover:'heavy',barricade:true,cx:30.9,cy:14.5,ang:0,owner:1}];if(o.spent)S.units[Z].upx={'Hit the Dirt':'X'};
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const po=Attack.poolOptions(D,S,X,Z,false);if(!po||!po.ok)return {err:'nook'};const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});const offered=[];let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<12){const pd=r.state.pend[0];if(pd.eff==='atkAsk'&&pd.data&&pd.data.kind==='upHtD')offered.push(pd.opts.slice());const ans=(pd.opts||[]).includes(o.pick)?o.pick:(pd.opts||[])[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:ans,uids:pd.cand?[pd.cand[0]]:undefined});if(r.error)return {err:r.error}}
 const st=r.state||S;return {err:r.error||null,offered,x:(st.units[Z].upx||{})['Hit the Dirt']||null,def:DEFC.slice()}};
let a=run({pick:'use'});chk('Ataque a distancia con Cobertura: se ofrece gastar Hit the Dirt ('+JSON.stringify(a.offered)+', err '+a.err+')',!a.err&&a.offered.length===1&&a.offered[0].includes('use')&&a.offered[0].includes('no'));tick('offer');
chk('Gastarla: la reserva de Cobertura usa dados ROJOS ('+JSON.stringify(a.def)+')',a.def.length>0&&/red/.test(a.def[0]));tick('red');
chk('Gastarla deja la carta agotada ('+a.x+')',a.x==='X');tick('expend');
let b=run({pick:'no'});chk('No gastarla: dados blancos y carta intacta ('+JSON.stringify(b.def)+', '+b.x+')',!b.err&&b.def.length>0&&/white/.test(b.def[0])&&!/red/.test(b.def[0])&&!b.x);tick('white');
let c=run({spent:true});chk('Carta ya gastada: no se ofrece y dados blancos ('+JSON.stringify(c.offered)+', '+JSON.stringify(c.def)+')',!c.err&&c.offered.length===0&&c.def.length>0&&/white/.test(c.def[0]));tick('spent');
let d=run({nocover:true});chk('Sin Cobertura (reserva vacía) no se ofrece ('+JSON.stringify(d.offered)+')',!d.err&&d.offered.length===0&&d.x===null);tick('nocover');
let m=run({melee:true,pick:'use'});chk('Ataque cuerpo a cuerpo: no se ofrece ('+JSON.stringify(m.offered)+', err '+m.err+')',m.err!=='nook'&&m.offered.length===0);tick('melee');
let e=run({noup:true});chk('Sin la mejora: no se ofrece y dados blancos ('+JSON.stringify(e.offered)+')',!e.err&&e.offered.length===0&&e.def.length>0&&/white/.test(e.def[0]));tick('noup');
console.log('ORÁCULO 980 (Hit the Dirt) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
