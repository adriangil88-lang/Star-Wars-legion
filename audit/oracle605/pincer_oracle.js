// ORÁCULO 605: Pincer Attack (carta de mando Separatista): «Esta Ronda, cuando una unidad Vehicle aliada ataca, el defensor no se beneficia de Cobertura si está a Alcance 1 (≤6") y en LOS de 1 o más OTRAS unidades Vehicle aliadas». Atacante WLO-5 Speeder Tank Separatista (Heavy Laser Cannon, 5 dados), aliado Persuader-Class Tank Droid (vehículo) o B1 (trooper) o el propio atacante; defensor Rebel Troopers con 1 Humo (Cobertura ligera; dados de Cobertura 0.01 = bloqueo). La carta debe ser la jugada por el dueño del atacante.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const WL=169,PE=172,B1=182,RT=47,PIN=D.commands.findIndex(c=>c.name==='Pincer Attack'),OTH=D.commands.findIndex(c=>c.name==='Ploy');
// o: ally:id|null, gap:distancia objetivo ally-defensor, play:índice carta del dueño del atacante, playDef:índice carta del defensor, atk:id atacante, dead:ally derrotado, wall:true pared entre ally y defensor
function run(o){const armyA=[{id:o.atk||WL}].concat(o.ally!==null&&o.ally!==undefined?[{id:o.ally}]:[]);const S=E.newGame(D,[{faction:'Separatist',units:armyA,hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],777);
 const ids=Object.keys(S.units);const A=ids.filter(k=>S.units[k].owner===0),a=A[0],al=A[1],b=ids.find(k=>S.units[k].owner===1);ids.forEach(i=>S.units[i].deployed=true);S.terrain=[];
 S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*3;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 if(al){const U=S.units[al];const g=d=>{U.minis.forEach((m,i)=>{m.x=30;m.y=30-d+(i?5*i:0);m.ang=0});return Math.min(...U.minis.map((m,i)=>Math.min(...S.units[b].minis.map((q,j)=>Geo.gap(At.miniShape(D,U,i).shape,At.miniShape(D,S.units[b],j).shape)))))};let l=0,h=60;for(let it=0;it<60;it++){const d=(l+h)/2;if(g(d)<o.gap)l=d;else h=d}g((l+h)/2);if(o.dead)U.defeated=true;
  if(o.wall)S.terrain.push({id:'w',poly:[[10,28.5],[50,28.5],[50,28.9],[10,28.9]],h:12,type:'obstacle',mv:'impassable',cover:'none'})}
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.smoke=[];const bm=S.units[b].minis[0];S.smoke.push({x:bm.x,y:bm.y,r:3});
 if(o.play!==undefined)S.players[0].played=o.play;if(o.playDef!==undefined)S.players[1].played=o.playDef;
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===(o.w||'Heavy Laser Cannon'));if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma'};
 let c=0;const rnd=()=>{c++;return c<=na?0.1:c<=2*na?0.01:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 const gp=al?Math.min(...S.units[al].minis.map((m,i)=>Math.min(...S.units[b].minis.map((q,j)=>Geo.gap(At.miniShape(D,S.units[al],i).shape,At.miniShape(D,S.units[b],j).shape))))):null;
 return{hits:sm.hits,cov:(r.events.find(e=>e.t==='cover')||{}).cover,na,gp}}
if(PIN<0||OTH<0)chk('datos',false);else{
 const cases=[
  ['sin carta: Cobertura ligera cancela todo (5 dados de cobertura 0.01)',{ally:PE,gap:4},'light',0],
  ['Pincer + otro vehículo aliado a 4" con LOS: sin Cobertura, 5 impactos',{ally:PE,gap:4,play:PIN},'none',5],
  ['Pincer + aliado a 5.9": dentro de Alcance 1',{ally:PE,gap:5.9,play:PIN},'none',5],
  ['Pincer + aliado a 6.3": fuera de Alcance 1, Cobertura se mantiene',{ally:PE,gap:6.3,play:PIN},'light',0],
  ['Pincer SIN otro vehículo aliado (solo el atacante): Cobertura se mantiene',{ally:null,gap:4,play:PIN},'light',0],
  ['Pincer + aliado Trooper (B1) a 4": no es Vehicle, Cobertura se mantiene',{ally:B1,gap:4,play:PIN},'light',0],
  ['Pincer + aliado vehículo derrotado: Cobertura se mantiene',{ally:PE,gap:4,play:PIN,dead:true},'light',0],
  ['otra carta (Ploy) + aliado a 4": Cobertura se mantiene',{ally:PE,gap:4,play:OTH},'light',0],
  ['Pincer jugada por el DEFENSOR (no por el dueño del atacante): Cobertura se mantiene',{ally:PE,gap:4,playDef:PIN},'light',0],
  ['Pincer + aliado a 4" pero SIN LOS (pared alta entre ellos): Cobertura se mantiene',{ally:PE,gap:4,play:PIN,wall:true},'light',0]];
 for(const[nm,o,ecov,eh] of cases){const x=run(o);tick('P');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+': cobertura '+ecov+' (motor '+x.cov+'), impactos tras Cobertura '+eh+' (motor '+x.hits+', gap ally '+(x.gp&&x.gp.toFixed(2))+')',x.cov===ecov&&x.hits===eh)}
 const t=run({atk:B1,ally:PE,gap:4,play:PIN,w:'E-5 Blaster Rifle'});tick('P');chk('Pincer con atacante Trooper (B1) y vehículo aliado: no es Vehicle → Cobertura se mantiene '+(t.err||'cov '+t.cov),!t.err&&t.cov==='light')}
chk('cobertura '+JSON.stringify(cnt),cnt.P===11);
console.log('ORÁCULO 605 (Pincer Attack): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Cobertura pesada, LOS parcial entre miniaturas del aliado, la carta como orden del dueño en rondas siguientes (solo la Ronda de juego), vehículos aliados con varias miniaturas (TSMEU-6), atacante Vehicle que sea token, defensor Vehículo (sin Cobertura de todos modos)');
