// ORÁCULO 692: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(upname,halve,seed,DD){DD=DD||D;const D_=D;const S=E.newGame(DD,[{faction:'Empire',units:[{id:148,upgrades:[UP(upname)]}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=30;m.y=30;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=0});
 S.units[t].cbonus=20;if(DD.__armor)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push('Armor 1');S.round=1;S.cur={uid:a,actions:2,done:[]};if(halve)S.cur.halve=[upname];
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName===upname);if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 const rnd=()=>0.8;
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const roll=(r.events||[]).find(e=>e.t==='roll');const ar=(r.events||[]).find(e=>e.t==='atkSum');return{dice:roll?roll.dice.length:null,crits:ar?ar.crits:null}}
function mkD(w){const D2=JSON.parse(JSON.stringify(D));D2.upgrades[163].weapons[0]=w;return D2}
const cases=[
 ['Critical 4 sin halve (6 surges)',['Missile Pods','2-4','red6','Fixed: Front, Critical 4'],false,x=>x.dice===6&&x.crits===4],
 ['Critical 4 con halve → 2, 3 dados',['Missile Pods','2-4','red6','Fixed: Front, Critical 4'],true,x=>x.dice===3&&x.crits===2],
 ['Critical 3 impar con halve → 2, 3 dados (floor daría 1)',['Missile Pods','2-4','red5','Fixed: Front, Critical 3'],true,x=>x.dice===3&&x.crits===2],
 ['Critical 1 con halve → 1',['Missile Pods','2-4','red4','Fixed: Front, Critical 1'],true,x=>x.dice===2&&x.crits===1],
 ['Critical 5 con halve → 3 pero solo 2 surges',['Missile Pods','2-4','red4','Fixed: Front, Critical 5'],true,x=>x.dice===2&&x.crits===2]];
for(const[nm,w,h,f] of cases){tick('Q');const x=atk('Twin Missile Pods',h,5,mkD(w));chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===5);
console.log('ORÁCULO 692 (Critical X reducido): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log("UNVERIFIED: Gunslinger efectivo de las armas Twin, Force Enhanced Defense.");
