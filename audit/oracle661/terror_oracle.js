// ORÁCULO 661: Terror (330): cuando una unidad enemiga a Range 2 y en LOS de la unidad con Terror (no Engaged) hace un ataque a distancia contra OTRA unidad aliada, el atacante gana 1 Supresión tras el ataque (no un Vehículo ni un atacante que «no puede ser Suprimido»; el propio defensor no la provoca).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const TERR=D.upgrades.findIndex(u=>u.name==='Terror');
function run(o){const S=E.newGame(D,[{faction:'Rebel',units:[{id:o.atk||47}].concat(o.eng?[{id:47}]:[]),hand:[]},{faction:'Empire',units:[{id:103,upgrades:o.selfT?[TERR]:[]},{id:103,upgrades:o.terr===false||o.selfT?[]:[TERR]}],hand:[]}],4);
 const[a,e2]=S.players[0].units,[b,t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=40;m.y=30+i*2;m.ang=Math.PI});S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=o.tx===undefined?36:o.tx;m.y=o.ty===undefined?40:o.ty;m.ang=0});
 S.units[a].cbonus=0;S.units[b].cbonus=20;S.units[a].tokens.suppression=0;
 if(o.cr){S.cmdRound=o.cr;S.units[a].order={rank:'Corps',faceup:true}}
 if(o.eng){const tm=S.units[t].minis[0];S.units[e2].minis.forEach((m,i)=>{m.x=tm.x+1.0;m.y=tm.y+i*2;m.ang=0})}
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>!/Unarmed|Grenade/i.test(W[i].n));if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'sin arma'};
 const rnd=()=>0.99;const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});return{supA:S.units[a].tokens.suppression||0,errr:r.error}}
const cases=[
 ['Control: sin Terror en la unidad aliada: el atacante no gana Supresión',{terr:false},0],
 ['Terror a ~6" y en LOS: el atacante gana 1 Supresión',{},1],
 ['Terror a ~40" (> Range 2): no',{tx:60,ty:60},0],
 ['Terror a ~15" (entre Range 2 y 3): no',{tx:36,ty:56},0],
 ['Unidad con Terror Engaged: no se aplica',{eng:1},0],
 ['El propio defensor tiene Terror (no cuenta: debe ser OTRA unidad aliada)',{selfT:1},0],
 ['Atacante con noSupp (Rebellions Are Built on Hope, Orden boca arriba): no gana',{cr:[{p:0,noSupp:true}]},0],
 ['Atacante Vehículo (Chewbacca Ground Vehicle, Coraje nulo): no gana Supresión',{atk:14},0]];
for(const[nm,o,ex] of cases){tick('Q');const x=run(o);if(x.err){chk(nm+' error '+x.err,false);continue}chk(nm+': esperado '+ex+' motor '+x.supA,x.supA===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===8);
console.log('ORÁCULO 661 (Terror: Supresión al atacante): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Terror con la unidad Engaged, LOS bloqueada, varias unidades Terror (¿1 o N Supresión?), ataques cuerpo a cuerpo.');
