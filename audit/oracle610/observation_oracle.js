// ORÁCULO 610: fichas de Observation del defensor (FAQ «Observe»: «en el paso Reroll Attack Dice puede gastar cualquier número de fichas de Observation del defensor; relanza 1 dado de ataque por ficha; se gastan de una en una y el mismo dado puede relanzarse varias veces; Aim y Observation en cualquier orden») e «Imperial Probe Droid» («al declarar un ataque contra una unidad con ≥1 Observation, en Declare Defender puedes gastar 1 ficha y agotar la carta; si lo haces la unidad gana 1 Aim»). Atacante Rebel Troopers (4 dados negros; atk_surge anulado en copia local; 0.1 hit, 0.55 surge, 0.99 blank) contra Stormtroopers con Observation; respuestas 'obsN_' use/no por S.atkAns. El motor elige el dado: primero un Blank, si no un Surge sin conversión (decisión del jugador sin popup: UNVERIFIED).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const RT=47,ST=103,LE=42,PD=D.upgrades.findIndex(u=>u.name==='Imperial Probe Droid');const S0=[RT,LE].map(i=>D.units[i].atk_surge);
function run(o){D.units[RT].atk_surge=o.surgeOn?S0[0]:null;D.units[LE].atk_surge=o.surgeOn?S0[1]:null;const af=o.fac||'Rebel',df=af==='Rebel'?'Empire':'Rebel';
 const S=E.newGame(D,[{faction:af,units:[{id:o.atk||RT,upgrades:o.up?[o.up]:[]}],hand:[]},{faction:df,units:[{id:o.def||ST}],hand:[]}],777);
 const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*0.003;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.units[b].tokens.observation=o.obs;if(o.upx)S.units[a].upx=Object.assign({},o.upx);
 const asked=[];S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k!=='string')return undefined;if(k.startsWith('probeDroid')){asked.push('P');return o.probe||'no'}const m=/^obs(\d+)_/.exec(k);if(m){const n=+m[1];asked.push('o'+n);return (o.ans||[])[n]||'no'}return undefined}});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===o.w);if(wi!==undefined){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma'};
 let c=0;const rnd=()=>{c++;if(c<=na)return o.init[(c-1)%o.init.length];const k=c-na-1;return k<(o.re||[]).length?o.re[k]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{hits:sm.hits,crits:sm.crits,obs:S.units[b].tokens.observation,asked:asked.join(','),aim:S.units[a].tokens.aim,upx:S.units[a].upx||{},nre:r.events.filter(e=>e.t==='observation').length}}
const H=0.1,SU=0.55,BL=0.99,RW='A280 Blaster Rifle',U='use',N='no';
const cases=[
 ['Observation 2, dos «use» sobre 4 Blank, rerolls Hit,Hit: 2 impactos, 0 fichas',{obs:2,ans:[U,U],init:[BL],re:[H,H],w:RW},{hits:2,obs:0,nre:2}],
 ['Observation 2, «use» y «no»: 1 impacto, 1 ficha',{obs:2,ans:[U,N],init:[BL],re:[H,H],w:RW},{hits:1,obs:1,nre:1}],
 ['Observation 2, «no»: 0 impactos, 2 fichas (se pregunta pero no se gasta)',{obs:2,ans:[N],init:[BL],re:[H,H],w:RW},{hits:0,obs:2,nre:0}],
 ['sin fichas de Observation: no se pregunta',{obs:0,ans:[U],init:[BL],re:[H],w:RW},{hits:0,obs:0,nre:0,asked:''}],
 ['Observation 5, siempre «use», 4 Blank y rerolls Hit: se relanzan 4 dados, quedan 1 ficha (no hay más Blank que relanzar), 4 impactos',{obs:5,ans:[U,U,U,U,U],init:[BL],re:[H,H,H,H,H],w:RW},{hits:4,obs:1,nre:4}],
 ['el MISMO dado se relanza varias veces: rerolls [Blank,Blank,Hit] con 3 fichas: 1 impacto, 0 fichas',{obs:3,ans:[U,U,U],init:[BL],re:[BL,BL,H],w:RW},{hits:1,obs:0,nre:3}],
 ['dados [Surge,Hit,Hit,Hit] sin conversión: se relanza el Surge (sin Blank): 4 impactos con reroll Hit, 0 fichas',{obs:1,ans:[U],init:[SU,H,H,H],re:[H],w:RW},{hits:4,obs:0,nre:1}],
 ['atacante CON conversión de Surge (Leia, crit): el Surge no se relanza → no se pregunta',{obs:1,ans:[U],init:[0.8,H,H],re:[H],w:"Leia's Blaster",atk:LE,surgeOn:true},{obs:1,nre:0,asked:''}],
 ['con Blank y Surge a la vez [Surge,Blank,Hit,Hit]: relanza antes el Blank: reroll Hit → 3 impactos (el Surge sin convertir)',{obs:1,ans:[U],init:[SU,BL,H,H],re:[H],w:RW},{hits:3,obs:0,nre:1}]];
for(const[nm,o,ex] of cases){const x=run(o);tick('O');if(x.err){chk(nm+' '+x.err,false);continue}
 let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify({hits:x.hits,obs:x.obs,nre:x.nre,asked:x.asked}),ok)}
if(PD<0)chk('datos',false);else{
 const P=[['Imperial Probe Droid «use», Observation 2: gasta 1 ficha (queda 1), se agota la carta (x) y el atacante gana 1 Aim (todos los dados Hit: no se usa)',{atk:ST,fac:'Empire',def:RT,up:PD,obs:2,probe:U,init:[H],w:'E-11 Blaster Rifle'},{obs:1,aim:1,upx:{'Imperial Probe Droid':'x'}}],
  ['Probe Droid «no»: sin cambios (2 fichas, 0 Aim, carta lista)',{atk:ST,fac:'Empire',def:RT,up:PD,obs:2,probe:N,init:[H],w:'E-11 Blaster Rifle'},{obs:2,aim:0,upx:{}}],
  ['Probe Droid sin fichas de Observation: no se ofrece',{atk:ST,fac:'Empire',def:RT,up:PD,obs:0,probe:U,init:[H],w:'E-11 Blaster Rifle'},{obs:0,aim:0,upx:{}}],
  ['Probe Droid con la carta agotada: no se ofrece, 2 fichas, 0 Aim',{atk:ST,fac:'Empire',def:RT,up:PD,obs:2,probe:U,upx:{'Imperial Probe Droid':'x'},init:[H],w:'E-11 Blaster Rifle'},{obs:2,aim:0,upx:{'Imperial Probe Droid':'x'}}]];
 for(const[nm,o,ex] of P){const x=run(o);tick('P');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify({obs:x.obs,aim:x.aim,upx:x.upx}),x.obs===ex.obs&&x.aim===ex.aim&&JSON.stringify(x.upx)===JSON.stringify(ex.upx))}}
D.units[RT].atk_surge=S0[0];D.units[LE].atk_surge=S0[1];
chk('cobertura '+JSON.stringify(cnt),cnt.O===9&&cnt.P===4);
console.log('ORÁCULO 610 (Observation / Imperial Probe Droid): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: el jugador no elige el dado a relanzar (el motor toma Blank, luego Surge sin conversión; la FAQ no lo restringe), orden Aim/Observation (el motor lo decide), Observation con Surge convertido por ficha, Probe Droid en unidad Corps con minis añadida (cuenta como dado extra), Observation Scout (custclone)');
