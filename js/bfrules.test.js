const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js'),AR=require('./army.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||u.title===t)&&!u.dup_of);
const mk=(bf,fac,ids)=>E.newGame(D,[{faction:fac,bf,units:ids.map(id=>({id})),hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
const has=(S,id,k)=>A.ukw(D,S.units[id]).includes(k);
// Ohnaka: Eyes on the Prize: Relentless a las Trooper
{const S=mk('ohnaka','Mercenary',[ui('Weequay Pirates'),ui('WLO-5 Speeder Tank')]);const [a,b]=S.players[0].units;ok(has(S,a,'Eyes on the Prize: Relentless'),'Ohnaka: Trooper gana Eyes on the Prize: Relentless');ok(!has(S,b,'Eyes on the Prize: Relentless'),'Ohnaka: el vehículo no')}
// Tempest: Scout 2 a los vehículos
{const S=mk('tempest','Empire',[ui('AT-ST'),ui('Stormtroopers')]);const [a,b]=S.players[0].units;ok(has(S,a,'Scout 2'),'Tempest: vehículo Scout 2');ok(!has(S,b,'Scout 2'),'Tempest: trooper no')}
// Stormtrooper Battalion: Target 2 a no únicas; Vader no
{const S=mk('stormbn','Empire',[ui('Imperial Officer'),ui('Darth Vader'),ui('Stormtroopers')]);const [a,b,c]=S.players[0].units;ok(has(S,a,'Target 2'),'Stormbn: Commander no único Target 2');ok(!has(S,b,'Target 2'),'Stormbn: único no');ok(!has(S,c,'Target 2'),'Stormbn: Corps no (solo Commander/Operative no únicos, DOC61 p.18)')}
// Field Commander prohibido
{const S=mk('blizzard','Empire',[ui('Darth Vader')]);ok(!has(S,S.players[0].units[0],'Field Commander'),'Blizzard: sin Field Commander')}
// Bright Tree: Rebel Commander gana Allies of Convenience
{const S=mk('brighttree','Rebel',[ui('Han Solo'),ui('Ewok Skirmishers')]);ok(has(S,S.players[0].units[0],'Allies of Convenience'),'Bright Tree: Commander rebelde Allies of Convenience');
 const [h,e]=S.players[0].units;S.units[h].deployed=S.units[e].deployed=true;S.units[e].tokens.suppression=2;ok(require('./cardfx.js').bfNoSupp(D,S,e)===true,'Bright Tree: Ewok no retira Supresión');ok(require('./cardfx.js').bfNoSupp(D,S,h)===false,'Bright Tree: no-Ewok sí')}
// Tenacity 0 pts para Treetop Defenders en WWG
{const ten=D.upgrades.findIndex(u=>u.name==='Tenacity'),w=ui('Wookiee Warriors','Treetop Defenders');
 const pts=(bf)=>AR.validate(D,{format:'standard',battleForce:bf,faction:'Republic',units:[{id:w,upgrades:[ten]}]}).points;
 const p0=D.units[w].points;ok(pts('wookiee')===p0,'WWG: Tenacity 0 pts ('+pts('wookiee')+' vs '+p0+')');ok(pts(null)>p0,'sin WWG Tenacity cuesta')}
// 212th: un Vehículo defensor gasta Dodge de otro Vehículo aliado a Range 2 y con LOS
{let fails2=0;const ui2=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);let got=false,gotNo=false;
 for(const bfv of ['212',null])for(let seed=1;seed<=30;seed++){
  const S=E.newGame(D,[{faction:'Empire',units:[{id:ui2('Stormtroopers')}],hand:[]},{faction:'Republic',bf:bfv,units:[{id:ui2('AT-RT')},{id:ui2('AT-RT')}],hand:[]}],seed,{});
  const a=S.units[S.players[0].units[0]],d=S.units[S.players[1].units[0]],d2=S.units[S.players[1].units[1]];
  const pl=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=Math.PI/2})};pl(a,20,10);pl(d,20,20);pl(d2,24,20);d2.tokens.dodge=1;
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];
  const ch=A.autoChoices(D,S,a.uid,d.uid);if(!ch)continue;let R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});let n=0;
  while(!R.error&&R.state.pend[0]&&n++<30)R=E.apply(D,R.state,{t:'decide',p:R.state.pend[0].p,choice:R.state.pend[0].opts[0]});
  const used=(R.state.units[d2.uid].tokens.dodge||0)===0;if(bfv==='212'&&used)got=true;if(!bfv&&used)gotNo=true}
 if(!got){fails++;console.log('FALLO 212th: no se gastó el Dodge del Vehículo aliado')}if(gotNo){fails++;console.log('FALLO sin BF 212 se gastó Dodge ajeno')}
 }
// Remnant: Independent Aim 1 o Dodge 1 para unidad sin Commander a Range 2
{const S=E.newGame(D,[{faction:'Empire',bf:'remnant',units:[{id:ui('Moff Gideon')},{id:ui('Stormtroopers')},{id:ui('Shoretroopers')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});const [g,t,n]=S.players[0].units;
 for(const [id,x] of [[g,10],[t,50],[n,13]]){S.units[id].deployed=true;S.units[id].minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=20;m.ang=0})}
 const ev=[];S.pend=[];E.independentStart(D,S,ev);const pd=(S.pend||[]).filter(x=>x.eff==='indep').map(x=>x.data.uid);ok(pd.includes(t)&&!pd.includes(n),'Remnant: Independent solo a la unidad lejos del Commander ('+JSON.stringify(pd)+')')}
// Mandalorian Clans, Wren: Mandalorian Trooper gana Guardian 1 si todos los Commander/Operative son Clan Wren
{const S=E.newGame(D,[{faction:'Mercenary',bf:'mando',units:[{id:ui('Ursa Wren')},{id:ui('Mandalorian Warriors')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});const [u,w]=S.players[0].units;ok(has(S,w,'Guardian 1'),'Wren: Mandalorian Warriors gana Guardian 1');
 const S2=E.newGame(D,[{faction:'Mercenary',bf:'mando',units:[{id:ui('Ursa Wren')},{id:ui('Gar Saxon','Head of Clan Saxon')},{id:ui('Mandalorian Warriors')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});ok(!has(S2,S2.players[0].units[2],'Guardian 1'),'Wren: sin afiliación común no hay Guardian')}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)

