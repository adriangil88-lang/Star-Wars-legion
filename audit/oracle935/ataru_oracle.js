// ORÁCULO 935: Ataru Mastery (reglamento p.~31): «may make 2 Attack actions during its Activation instead of 1 if it does not use the Arsenal keyword during that Activation.» AAT Battle Tank #179 (Barrage, Arsenal 2; armas Anti-Personnel Lasers 1-2 y Artillery Cannon 2-4) contra Stormtroopers; Chewbacca (#14, sin Barrage) de control.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const YO=137,KI=128,CH=14,ST=103;
const setup=(atk)=>{const S=E.newGame(D,[{faction:'Republic',units:[{id:atk}],hand:[]},{faction:'Empire',units:[{id:ST},{id:ST}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units;S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.dead=false;m.ang=Math.PI/2});
 Z.forEach((id,j)=>S.units[id].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=atk===CH?(j?19:19):(j?9:11);m.dead=false}));
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Z}};
const act=(ctx,a)=>{let r=E.apply(D,ctx.S,Object.assign({t:'attack',p:0,uid:ctx.X},a));if(r.error)return r.error;let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<60){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]});if(r.error)return r.error}ctx.S=r.state;return null};
const c=w=>({mini:0,weapon:w});
const plain=(w,j)=>ctx=>({target:ctx.Z[j||0],choices:[c(w)]});
const seq=(atk,steps)=>{const ctx=setup(atk);const errs=[],dod=[];for(const f of steps){errs.push(act(ctx,f(ctx)));dod.push(ctx.S.units[ctx.X].tokens.dodge||0)}return {errs,dod,ctx}};
for(const [id,nm] of [[YO,'Yoda'],[KI,'Ki-Adi-Mundi']]){
 let r=seq(id,[plain(0),plain(0,1)]);chk(nm+': 2 Ataques (Ataru Mastery) (err '+r.errs+')',!r.errs[0]&&!r.errs[1]);tick('two');
 chk(nm+': gana 1 Dodge tras cada ataque (dodge '+r.dod+')',r.dod[0]===1&&r.dod[1]===2);tick('dodge');
 r=seq(id,[plain(0),plain(0,1),plain(0)]);chk(nm+': el tercer Ataque se rechaza (err '+r.errs[2]+')',!r.errs[0]&&!r.errs[1]&&!!r.errs[2]);tick('three');
 r=seq(id,[plain(0)]);const t0=r.ctx.S.units[r.ctx.Z[0]];chk(nm+': el defensor sin Ataru no gana Aim (aim '+(t0.tokens.aim||0)+')',!(t0.tokens.aim));tick('defNo');
}
let r=seq(CH,[plain(2),plain(2)]);chk('control: Chewbacca sin Ataru solo 1 Ataque (err '+r.errs[1]+')',!r.errs[0]&&!!r.errs[1]);tick('ctl');
r=seq(CH,[plain(2)]);chk('control: sin Ataru no gana Dodge (dodge '+r.dod[0]+')',r.dod[0]===0);tick('ctlDodge');
{/* defensor: Stormtroopers atacan a Yoda -> Yoda gana 1 Aim tras resolverse */
 const ctx=setup(YO);const Z=ctx.Z[0],S=ctx.S;S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=12.5;m.ang=-Math.PI/2});S.units[ctx.X].minis.forEach(m=>{m.y=10});S.units[ctx.Z[1]].minis.forEach(m=>{m.y=40});
 S.turn=1;S.units[Z].order={rank:'Corps',faceup:true};S.cur={uid:Z,actions:2,done:[],suppressed:false,needRally:false};
 const a0=S.units[ctx.X].tokens.aim||0;let r2=E.apply(D,S,{t:'attack',p:1,uid:Z,target:ctx.X,choices:[{mini:0,weapon:1}]});let g=0;if(!r2.error){while(r2.state.pend&&r2.state.pend.length&&g++<60){const pd=r2.state.pend[0];r2=E.apply(D,r2.state,{t:'decide',p:pd.p,choice:pd.opts[0]});if(r2.error)break}}
 const y=r2.state&&r2.state.units[ctx.X];chk('Yoda defiende: gana 1 Aim tras resolverse el ataque (err '+r2.error+', aim '+(y&&y.tokens.aim)+')',!r2.error&&(y.defeated||(y.tokens.aim||0)===a0+1));tick('defAim');
}
console.log('ORÁCULO 935 (Ataru Mastery) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
