// ORÁCULO 964: Tempted (FAQ: «If an allied unit is defeated by an enemy attack and the attacking unit is within 3 of a unit with the Tempted keyword, after the attack is resolved, that unit with the Tempted keyword may make a free Attack action or a Speed-2 Move ignoring difficult terrain. A unit may use the Tempted keyword only once each Round.»). Anakin #157 (Tempted) + R2-D2 #150 aliado vs Stormtroopers #103 atacantes.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),A=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let AF='crit';Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?AF:'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?AF:'blank'});
const AK=157,R2=150,ST=103;
const go=(o)=>{o=o||{};const S=E.newGame(D,[{faction:'Republic',units:[{id:AK},{id:R2}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const [ak,r2]=S.players[0].units,Z=S.players[1].units[0];
 S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[r2].minis.forEach(m=>{m.x=30;m.y=14;m.ang=-Math.PI/2;m.dead=false});
 S.units[ak].minis.forEach(m=>{m.x=o.far?30:(o.adj?31:48);m.y=o.far?70:(o.adj?9:22);m.ang=Math.PI/2;m.dead=false});
 if(o.used)S.units[ak].temptRd=S.round||1;if(o.hurt)S.units[r2].minis.forEach(m=>{m.wounds=o.hurt});
 S.phase='activation';S.sub='acting';S.turn=1;S.units[Z].order={rank:'Corps',faceup:true};S.cur={uid:Z,actions:2,done:[],suppressed:false,needRally:false};
 const po=A.poolOptions(D,S,Z,r2,false);if(!po.ok)return {err:'no atacable '+JSON.stringify(po)};
 const wi=A.weaponsOf(D,S.units[Z]).findIndex(w=>/Blaster/.test(w.n));const ch=po.eligible.map(e=>({mini:e.mini,weapon:wi}));
 let r=E.apply(D,S,{t:'attack',p:1,uid:Z,target:r2,choices:ch});if(r.error)return {err:r.error};let ev=(r.events||[]).slice(),g=0,offered=null,after=null;
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<30){const pd=r.state.pend[0];if(pd.eff==='tempted'||(pd.data&&pd.data.uid===ak&&/Tempted/.test(pd.data.txt||''))){offered=pd.opts.slice();const c=o.choice||'skip';r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c});ev=ev.concat(r.events||[]);after=r.state.pend&&r.state.pend[0]&&{eff:r.state.pend[0].eff,speed:r.state.pend[0].data&&r.state.pend[0].data.speed};if(r.error)return {err:r.error};break}
  r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]});ev=ev.concat(r.events||[]);if(r.error)return {err:r.error}}
 const st=r.state||{};const defd=ev.some(e=>e.t==='defeated'&&e.unit===r2);return {err:null,offered,defd,after,used:st.units&&st.units[ak].temptRd}};
let a=go();chk('Aliado derrotado con el atacante a ≤3 de Anakin: se ofrece Tempted con Movimiento y ataque (err '+a.err+', defeated '+a.defd+', opts '+JSON.stringify(a.offered)+')',!a.err&&a.defd&&a.offered&&a.offered.includes('move')&&a.offered.includes('skip'));tick('offered');
chk('Anakin lejos del enemigo (solo cuerpo a cuerpo): sin opción de ataque libre (opts '+JSON.stringify(go().offered)+')',!go().offered.some(x=>/^atk:/.test(x)));tick('noatk');
a=go({choice:'move'});chk('Elegir Movimiento: queda pendiente un Movimiento de Velocidad 2 (after '+JSON.stringify(a.after)+')',!a.err&&a.after&&a.after.speed===2);tick('move2');
chk('Usar Tempted lo marca para la Ronda (temptRd '+a.used+')',!a.err&&!!a.used);tick('mark');
a=go({choice:'skip'});chk('Rechazar (skip) no hace Movimiento ni gasta el uso por Ronda (after '+JSON.stringify(a.after)+', used '+a.used+')',!a.err&&!a.after&&!a.used);tick('skip');
a=go({far:true});chk('Atacante a más de 3 de Anakin: no se ofrece (offered '+JSON.stringify(a.offered)+', defeated '+a.defd+')',!a.err&&a.defd&&!a.offered);tick('far');
a=go({used:true});chk('Ya usado esta Ronda: no se vuelve a ofrecer (offered '+JSON.stringify(a.offered)+')',!a.err&&a.defd&&!a.offered);tick('once');
AF='blank';a=go();chk('Si el aliado no es derrotado: no se ofrece (defeated '+a.defd+', offered '+JSON.stringify(a.offered)+')',!a.err&&!a.defd&&!a.offered);tick('nokill');
console.log('ORÁCULO 964 (Tempted) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
