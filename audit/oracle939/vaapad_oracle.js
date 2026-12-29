// ORÁCULO 939: Vaapad Mastery (FAQ): «When a unit with the Vaapad Mastery keyword attacks, before rolling dice, it adds 1 white attack die to the pool for each Wound token it has, to a maximum of 3. When it defends, before rolling dice it adds 1 white defense die to the pool for each Wound token it has, to a maximum of 3.» Mace Windu #117 (Yoda #137 de control sin Vaapad), con ataques reales; se capturan los colores de cada rollPool.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let POOLS=[];Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?'hit':'blank'});Dice.rollPool=(r,k,cs)=>{if(k==='atk')POOLS=[];POOLS.push({k,cs:cs.slice()});return cs.map(c=>Dice.rollDie(r,k,c))};
const ST=103,WI=117,YO=137;
const mk=(atk,def,fa,fd,melee)=>{const S=E.newGame(D,[{faction:fa,units:[{id:atk}],hand:[]},{faction:fd,units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];const dy=melee?1:4;S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Z}};
const run=(c,choices)=>{let r=E.apply(D,c.S,{t:'attack',p:0,uid:c.X,target:c.Z,choices});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<40){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}return r};
const cntC=(p,c)=>p?p.cs.filter(x=>x===c).length:-1;
/* ATAQUE: Windu melé contra Stormtroopers con w Heridas */
const att=(id,w)=>{const c=mk(id,ST,id===WI?'Republic':'Republic','Empire',true);c.S.units[c.X].minis[0].wounds=w;const r=run(c,[{mini:0,weapon:0}]);const p=POOLS.find(x=>x.k==='atk');return {r,p,tot:p?p.cs.length:-1,wh:cntC(p,'white')}};
const base=att(WI,0);
for(const w of [0,1,2,3,4,5]){const a=att(WI,w);const add=Math.min(3,w);chk('Vaapad ataque con '+w+' Heridas: +'+add+' dados blancos (total '+a.tot+', blancos '+a.wh+', base '+base.tot+'/'+base.wh+', err '+a.r.error+')',!a.r.error&&a.tot===base.tot+add&&a.wh===base.wh+add);tick('atk'+Math.min(w,4))}
const y=att(YO,3);const y0=att(YO,0);chk('control: Yoda con 3 Heridas sin Vaapad no añade dados (total '+y.tot+' vs '+y0.tot+')',!y.r.error&&y.tot===y0.tot);tick('atkCtl');
/* DEFENSA: 4 Stormtroopers disparan (4 impactos) a Windu con w Heridas */
const def=(id,w)=>{const c=mk(ST,id,'Empire','Republic',false);c.S.units[c.Z].minis[0].wounds=w;Dice.rollDie=(r,k,col)=>({color:col,face:k==='atk'?'hit':'blank'});const r=run(c,c.S.units[c.X].minis.map((m,i)=>({mini:i,weapon:1})));const p=POOLS.find(x=>x.k==='def');return {r,p,tot:p?p.cs.length:-1,wh:cntC(p,'white')}};
const b0=def(WI,0);
for(const w of [1,2,3,4,5]){const a=def(WI,w);const add=Math.min(3,w);chk('Vaapad defensa con '+w+' Heridas: +'+add+' dados blancos de defensa (total '+a.tot+', blancos '+a.wh+', base '+b0.tot+'/'+b0.wh+', err '+a.r.error+')',!a.r.error&&a.tot===b0.tot+add&&a.wh===b0.wh+add);tick('def'+Math.min(w,4))}
const yd=def(YO,3),yd0=def(YO,0);chk('control: Yoda defensa con 3 Heridas sin Vaapad no añade dados (total '+yd.tot+' vs '+yd0.tot+')',!yd.r.error&&yd.tot===yd0.tot);tick('defCtl');
console.log('ORÁCULO 939 (Vaapad Mastery) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
