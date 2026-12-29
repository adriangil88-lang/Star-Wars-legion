// ORÁCULO 931: reglamento (Distract): «When a unit uses the Distract keyword, if it has the Inconspicuous keyword, it loses Inconspicuous until the end of the Round.» R2-D2 (#57) Suprimida con incLost (la marca que pone Distract): ya no obliga a atacar a otra unidad; al terminar la Ronda (CardCmd.endRound) la recupera.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const R2=57,RT=47,ST=103,ST_N=D.units[103].nmini>1?1:0;
const run=(o)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:ST,upgrades:[220]}],hand:[]},{faction:'Rebel',units:[{id:R2}].concat(o.other===false?[]:[{id:RT}]),hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units;S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.dead=false;m.ang=Math.PI/2});
 S.units[Z[0]].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false});if(Z[1])S.units[Z[1]].minis.forEach((m,i)=>{m.x=34+i*1.2;m.y=o.oy||20;m.dead=false});
 S.units[Z[0]].tokens.suppression=o.sup||0;if(o.kwAdd)S.units[Z[0]].kwAdd=o.kwAdd.slice();if(o.incLost)S.units[Z[0]].incLost=true;
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const tgt=o.tgt===1?Z[1]:Z[0];let ch=S.units[X].minis.map((m,i)=>({mini:i,weapon:i===S.units[X].minis.length-1?2:1}));if(o.both)ch=ch.slice(0,-1);const a={t:'attack',p:0,uid:X,target:tgt,choices:ch};if(o.both)a.extra=[{target:Z[1],choices:[{mini:S.units[X].minis.length-1,weapon:2}]}];if(o.dead)S.units[Z[1]].defeated=true;
 let r=E.apply(D,S,a);let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<60){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[0]})}return r.error||null};

const a=run({sup:1});chk('control: Inconspicuous Suprimida sigue obligando a atacar a otra (err '+a+')',!!a&&/Inconspicuous/.test(a));tick('ctl');
const b=run({sup:1,incLost:true});chk('tras usar Distract (incLost) pierde Inconspicuous: se puede atacar (err '+b+')',!b);tick('lost');
const c=run({sup:2,incLost:true});chk('incLost con 2 Supresión: sin obligación (err '+c+')',!c);tick('lost2');
const CC=require(J+'cardcmd.js');const SS=E.newGame(D,[{faction:'Empire',units:[{id:ST}],hand:[]},{faction:'Rebel',units:[{id:R2}],hand:[]}],3,{});const r2=SS.players[1].units[0];SS.units[r2].incLost=true;CC.endRound(SS);chk('al terminar la Ronda recupera Inconspicuous (incLost '+SS.units[r2].incLost+')',!SS.units[r2].incLost);tick('endround');
console.log('ORÁCULO 931 (Distract pierde Inconspicuous) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
