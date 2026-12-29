// ORÁCULO 946: Immobilize (Speed −1 por ficha, Speed 0 sin Moves, FAQ) e Ion al empezar la Activación (FAQ: «When a unit starts its Activation with 1 or more Ion tokens, roll 1 white defense die for each Ion token. If any Blank results are rolled, that unit makes 1 fewer action during that Activation.»). Movimientos y activaciones reales.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ST=103; // Stormtroopers: Velocidad 2
const mk=(imm,seed)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:ST}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;if(seed!==undefined)S.rng=seed;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=60;m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};S.units[X].tokens.immobilize=imm;return {S,X,Z}};
const mv=(c,speed,frac)=>{const u=c.S.units[c.X],m0=u.minis[0],a0=m0.ang,L=Geo.templateLen(speed,true);const pos=CardFx.formation(D,u,m0.x+Math.cos(a0)*L*frac,m0.y+Math.sin(a0)*L*frac,a0);const r=E.apply(D,c.S,{t:'move',p:0,uid:c.X,speed,pos});return r.error||null};
D_speed=D.units[ST].speed;chk('Stormtroopers Velocidad 2 (datos) (speed '+D_speed+')',D_speed===2);tick('data');
for(const [imm,okA,okB] of [[0,true,true],[1,false,true],[2,false,false]]){
 let c=mk(imm);let eA=mv(c,2,0.95);c=mk(imm);let eB=mv(c,1,0.5);
 chk('Immobilize '+imm+': Move de Velocidad 2 '+(okA?'permitido':'rechazado')+' (err '+eA+')',(eA===null)===okA);tick('speed2_'+imm);
 chk('Immobilize '+imm+': Move de Velocidad 1 '+(okB?'permitido':'rechazado')+' (err '+eB+')',(eB===null)===okB);tick('speed1_'+imm)}
/* Ion: tirada de 1 dado blanco por ficha al empezar la Activación */
const act=(ion,seed)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:ST}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;S.rng=seed;const X=S.players[0].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=60});
 S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.units[X].tokens.ion=ion;let r=E.apply(D,S,{t:'activate',p:0,uid:X});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)return {err:r.error};const evIon=(r.events||[]).some(e=>e.t==='ion');return {err:null,actions:r.state.cur&&r.state.cur.actions,ionLoss:r.state.cur&&r.state.cur.ionLoss,evIon}};
let n0=0,n1=0,n20=0,bad=0,N=40;for(let s=1;s<=N;s++){const a=act(0,s*7919),b=act(1,s*7919),c=act(20,s*7919);if(a.err||b.err||c.err){bad++;continue}if(a.evIon)n0++;if(b.evIon)n1++;if(c.evIon)n20++;
 if(b.actions!==2-(b.evIon?1:0)||c.actions!==2-(c.evIon?1:0)||a.actions!==2)bad++}
chk('Ion: sin fichas nunca pierde acción (n '+n0+', errores '+bad+')',n0===0&&bad===0);tick('ion0');
chk('Ion: con 1 ficha a veces pierde la acción y a veces no (pierde '+n1+' de '+N+')',n1>0&&n1<N);tick('ion1');
chk('Ion: con 20 fichas (Blank casi seguro) siempre pierde 1 acción, nunca más (pierde '+n20+' de '+N+')',n20===N);tick('ion20');
console.log('ORÁCULO 946 (Immobilize en Moves e Ion al activar) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
