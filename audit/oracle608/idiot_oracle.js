// ORÁCULO 608: «Idiot's Array» (carta de mando Rebelde, texto leído de la imagen oficial: Blank + Surge + Hit → 1 Hit y 1 Surge pasan a Crit; ver tools/RULESAUDIT.md): «Hasta el final de la Ronda, cada vez que una unidad aliada con ficha de Orden BOCA ARRIBA hace un ataque, si el defensor está a Alcance 2 (≤12") y en LOS de Lando Calrissian y la reserva contiene ≥1 Blank, ≥1 Surge y ≥1 Hit en el paso Repetir Dados, puedes cambiar 1 Hit y 1 Surge en Críticos». Atacante Rebel Troopers (4 dados negros, atk_surge anulado en la copia local; 0.1 hit, 0.55 surge, 0.99 blank), Lando Calrissian (3) aliado o atacante, defensor Stormtroopers. Respuesta del jugador «idiot» use/no por S.atkAns.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const LA=3,RT=47,ST=103,IA=D.commands.findIndex(c=>c.name==="Idiot's Array"),OTH=D.commands.findIndex(c=>c.name==='Ploy');
const SURG0=[LA,RT].map(i=>D.units[i].atk_surge);
function run(o){[LA,RT].forEach(i=>D.units[i].atk_surge=null);
 const army=[{id:o.atk}].concat(o.lando===false?[]:(o.atk===LA?[]:[{id:LA}]));const S=E.newGame(D,[{faction:'Rebel',units:army,hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],777);
 const ids=Object.keys(S.units);const a=ids.find(k=>S.units[k].owner===0),la=o.atk===LA?a:ids.filter(k=>S.units[k].owner===0)[1],b=ids.find(k=>S.units[k].owner===1);ids.forEach(i=>S.units[i].deployed=true);S.terrain=[];
 S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*0.003;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 if(la&&la!==a){const U=S.units[la];const g=d=>{U.minis.forEach((m,i)=>{m.x=30;m.y=30-d;m.ang=0});return Geo.gap(At.miniShape(D,U,0).shape,At.miniShape(D,S.units[b],0).shape)};let l=0,h=60;for(let it=0;it<60;it++){const d=(l+h)/2;if(g(d)<(o.lg||6))l=d;else h=d}g((l+h)/2);if(o.dead)U.defeated=true;if(o.undep)U.deployed=false;
  if(o.wall)S.terrain.push({id:'w',poly:[[10,28.8],[50,28.8],[50,29.0],[10,29.0]],h:12,type:'obstacle',mv:'impassable',cover:'none'})}
 S.units[a].order=o.order===undefined?{faceup:true}:o.order;S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;
 if(o.play!==undefined)S.players[0].played=o.play;if(o.playDef!==undefined)S.players[1].played=o.playDef;
 const asked=new Set();S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k==='string'&&k.startsWith('idiot')){asked.add('idiot');return o.ans||'use'}return undefined}});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===o.w);if(wi!==undefined){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+o.w};
 let c=0;const rnd=()=>{c++;return c<=na?o.dice[(c-1)%o.dice.length]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{hits:sm.hits,crits:sm.crits,asked:asked.has('idiot'),cm:r.events.some(e=>e.t==='cmdfx'&&e.card==="Idiot's Array"),na}}
const H=0.1,SU=0.55,BL=0.99,RW='A280 Blaster Rifle';
if([IA,OTH].some(x=>x<0))chk('datos',false);else{
 const cases=[
  ['Hit+Surge+Blank+Hit, carta, Lando a 6" con LOS, «use»: 1 Hit y 1 Surge → Crit: 2 Crit, 1 Hit',{atk:RT,play:IA,w:RW,dice:[H,SU,BL,H]},{crits:2,hits:1,asked:true}],
  ['mismo, «no»: sin cambio: 0 Crit, 2 Hit (Surge sin convertir)',{atk:RT,play:IA,w:RW,dice:[H,SU,BL,H],ans:'no'},{crits:0,hits:2,asked:true}],
  ['Lando a 11.9" del defensor (Alcance 2): sí',{atk:RT,play:IA,lg:11.9,w:RW,dice:[H,SU,BL,H]},{crits:2,hits:1,asked:true}],
  ['Lando a 12.3" del defensor: no se ofrece',{atk:RT,play:IA,lg:12.3,w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['sin LOS de Lando al defensor (pared): no se ofrece',{atk:RT,play:IA,wall:true,w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['sin Blank en la reserva [Hit,Surge,Hit,Hit]: no se ofrece',{atk:RT,play:IA,w:RW,dice:[H,SU,H,H]},{crits:0,hits:3,asked:false}],
  ['sin Surge [Hit,Blank,Blank,Hit]: no se ofrece',{atk:RT,play:IA,w:RW,dice:[H,BL,BL,H]},{crits:0,hits:2,asked:false}],
  ['sin Hit [Surge,Blank,Blank,Blank]: no se ofrece',{atk:RT,play:IA,w:RW,dice:[SU,BL,BL,BL]},{crits:0,hits:0,asked:false}],
  ['Orden BOCA ABAJO del atacante: no',{atk:RT,play:IA,order:{faceup:false},w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['atacante sin ficha de Orden: no',{atk:RT,play:IA,order:null,w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['sin carta: no',{atk:RT,w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['otra carta (Ploy): no',{atk:RT,play:OTH,w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['carta jugada por el RIVAL: no',{atk:RT,playDef:IA,w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['Lando derrotado: no',{atk:RT,play:IA,dead:true,w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['Lando no desplegado: no',{atk:RT,play:IA,undep:true,w:RW,dice:[H,SU,BL,H]},{crits:0,hits:2,asked:false}],
  ['Lando atacando él mismo (unidad aliada, Orden boca arriba, 1 rojo+3 negros: Hit,Surge,Blank,Hit): sí',{atk:LA,play:IA,w:"Lando's X-8 Blaster",dice:[H,SU,BL,H]},{crits:2,hits:1,asked:true}]];
 for(const[nm,o,ex] of cases){const x=run(o);tick('I');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+': Crit '+ex.crits+', Hit '+ex.hits+', pregunta '+ex.asked+' (motor '+x.crits+'/'+x.hits+'/'+x.asked+')',x.crits===ex.crits&&x.hits===ex.hits&&x.asked===ex.asked)}}
[LA,RT].forEach((i,k)=>D.units[i].atk_surge=SURG0[k]);
chk('cobertura '+JSON.stringify(cnt),cnt.I===16);
console.log("ORÁCULO 608 (Idiot's Array): "+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,330)));
console.log("UNVERIFIED: el texto de data.commands/faq.cards difiere de la imagen leída (Crit+Surge → Hit); el motor sigue la imagen oficial (Hit+Surge → Crit). Decisión pendiente del usuario (ya listada: faq.cards ~27 textos distintos). Idiot's Array con Surge convertido por ficha/Critical X antes del paso, Lando con varias miniaturas, qué dado concreto cambia");
