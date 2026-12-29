// ORÁCULO 955: Tow Cable (FAQ: «After a Vehicle suffers 1 or more Wounds from an attack that has Tow Cable in the Attack Pool, the attacking player makes a Pivot with that Vehicle, then it gains 1 Immobilize token») e Impact. Ataque real del Mo/Dk Power Harpoon (mejora de T-47 Airspeeder #19, arma Fixed: Rear) contra un Vehículo (AAT #179) y contra Trooper.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),A=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let AF='hit',DF='blank';Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?AF:DF}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?AF:DF});
const UP=(Array.isArray(D.upgrades)?D.upgrades:Object.values(D.upgrades))[101].i,T47=19;
const mk=(def,dfac,dy)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:T47,upgrades:[UP]}],hand:[]},{faction:dfac,units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];
 /* Fixed: Rear → el enemigo detrás del T-47 (el T-47 mira a +y; enemigo en y negativo) */
 S.units[X].minis.forEach((m,i)=>{m.x=30;m.y=40;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=40-dy;m.ang=Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Z}};
const go=(def,dfac,dy,pick)=>{const c=mk(def,dfac,dy);const po=A.poolOptions(D,c.S,c.X,c.Z,false);const ws=po.ok?po.eligible.map(e=>e.weapons):[];
 const wList=A.weaponsOf(D,c.S.units[c.X]);const hw=wList.findIndex(w=>(w.kw||[]).includes('Tow Cable'));
 let r=E.apply(D,c.S,{t:'attack',p:0,uid:c.X,target:c.Z,choices:[{mini:0,weapon:hw}]});let g=0,pivots=0,AE=(r.events||[]).slice();while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<40){const pd=r.state.pend[0];if(pd.data&&pd.data.kind==='towPivot')pivots++;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:(pick!==undefined&&pd.data&&pd.data.kind==='towPivot')?String(pick):pd.opts[0]});AE=AE.concat(r.events||[])}
 if(r.error)return {err:r.error,hw,ws:JSON.stringify(ws)};const B=r.state.units[c.Z];return {err:null,hw,imm:B.tokens.immobilize||0,pivots,tow:AE.some(e=>e&&e.up==='Tow Cable'),dang:Math.round((B.minis.find(m=>!m.dead)||{ang:0}).ang*180/Math.PI-90),wounds:B.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0)}};
let a;
a=go(179,'Separatist',6);chk('Tow Cable: herida a un Vehículo → Pivot (decisión) y 1 Immobilize (imm '+a.imm+', pivot '+a.pivots+', heridas '+a.wounds+', err '+a.err+', arma '+a.hw+')',!a.err&&a.hw>=0&&a.wounds>0&&a.imm===1&&a.pivots===1&&a.tow);tick('veh_wound');
a=go(179,'Separatist',6,90);chk('Pivot elegido de 90°: el Vehículo gira 90° (giro '+a.dang+'°) y gana 1 Immobilize (imm '+a.imm+', err '+a.err+')',!a.err&&Math.abs(a.dang)===90&&a.imm===1);tick('pivot90');
a=go(179,'Separatist',6,0);chk('Pivot elegido «No girar» (0°): sin giro, pero igualmente 1 Immobilize (giro '+a.dang+'°, imm '+a.imm+')',!a.err&&a.dang===0&&a.imm===1);tick('pivot0');
DF='block';a=go(179,'Separatist',6);chk('Sin heridas (todo bloqueado): sin Pivot ni Immobilize (imm '+a.imm+', heridas '+a.wounds+')',!a.err&&a.wounds===0&&a.imm===0&&a.pivots===0);tick('veh_nowound');
DF='blank';a=go(103,'Empire',6);chk('Tow Cable contra un Trooper (no Vehículo): sin Pivot ni Immobilize (imm '+a.imm+', err '+a.err+')',!a.err&&a.imm===0&&a.pivots===0);tick('trooper');
console.log('ORÁCULO 955 (Tow Cable) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
