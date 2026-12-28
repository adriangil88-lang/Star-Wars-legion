// ORÁCULO 662: Guardian X: la unidad que lo usa gana 1 Supresión (no si tiene Boil); si «no puede ser Suprimida» (noSupp) no la gana. Partida a mano con At.resolve (plantilla 661).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const GU=242;
function run(o){const S=E.newGame(D,[{faction:'Rebel',units:[{id:47}],hand:[]},{faction:'Empire',units:[{id:103},{id:GU}],hand:[]}],4);
 const[a]=S.players[0].units,[b,g]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=40;m.y=30+i*2;m.ang=Math.PI});S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*1.5;m.ang=0});S.units[g].minis.forEach((m,i)=>{m.x=o.gx===undefined?34:o.gx;m.y=o.gy===undefined?40:o.gy;m.ang=0});
 S.units[a].cbonus=0;S.units[b].cbonus=20;S.units[g].cbonus=20;
 if(o.cr){S.cmdRound=o.cr;S.units[g].order={rank:'Corps',faceup:true}}
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>!/Unarmed|Grenade/i.test(W[i].n));if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'sin arma'};
 S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k!=='string')return undefined;if(k.startsWith('guard'))return o.gans||undefined;return undefined}});
 const rnd=()=>0.1;const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});
 return{supG:S.units[g].tokens.suppression||0,ev:r.events.filter(e=>/guard/i.test(JSON.stringify(e))).length,errr:r.error}}
if(process.env.DBG)console.log(JSON.stringify(run({})));
const cases=[
 ['Guardian a Range 1 y LOS: la Guardia Real gana 1 Supresión al usar Guardian',{},1],
 ['Guardian con noSupp (Rebellions Are Built on Hope, Orden boca arriba): no gana Supresión',{cr:[{p:1,noSupp:true}]},0],
 ['Guardian a ~20" (fuera de Range 1): no actúa, sin Supresión',{gx:20,gy:55},0]];
for(const[nm,o,ex] of cases){tick('Q');const x=run(o);if(x.err){chk(nm+' error '+x.err,false);continue}chk(nm+': esperado '+ex+' motor '+x.supG+' (eventos guard '+x.ev+')',x.supG===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===3);
console.log('ORÁCULO 662 (Guardian: Supresión del guardián): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Boil, cancelación de impactos, dados de Guardian, Heridas por blanco, Divine Influence.');
