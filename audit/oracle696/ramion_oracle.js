// ORÁCULO 696: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;const S=E.newGame(DD,[{faction:'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')]}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=0});
 if(armor)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push('Armor '+armor);S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>(n++<nA)?0:(defblock?0:0.95);
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh}}
const W=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const cases=[
 ['Ram 2, Soldado (4 minis × 1 dado) movido sin fullMove: aplica',W('Ram 2',1),0,false,{atk:103,moved:true,fm:false},x=>x.crits===1&&x.hits===0&&x.wounds===1],
 ['Ram 2, Soldado SIN mover: no aplica',W('Ram 2',1),0,false,{atk:103},x=>x.crits===0&&x.hits===1&&x.wounds===1],
 ['Ram 2, Vehículo (ISP) movido sin fullMove: no aplica',W('Ram 2'),0,false,{moved:true,fm:false},x=>x.hits===6&&x.crits===0],
 ['Ram 2 con movimiento: 6 impactos → 4 impactos + 2 críticos',W('Ram 2'),0,false,{moved:true},x=>x.hits===4&&x.crits===2&&x.wounds===6],
 ['Ram 2 SIN movimiento: no hace nada',W('Ram 2'),0,false,{},x=>x.hits===6&&x.crits===0],
 ['Ram 5 con solo 3 impactos: limitado por impactos (3 críticos)',W('Ram 5',3),0,false,{moved:true},x=>x.hits===0&&x.crits===3&&x.wounds===3],
 ['Ram 2 + Armor 1: Ram antes que Armor → 4 impactos, 2 críticos, Armor corta 1',W('Ram 2'),1,false,{moved:true},x=>x.hits===3&&x.crits===2&&x.cut===1&&x.wounds===5],
 ['Ram 3 + Impact 2 + Armor 1 (Ram, luego Impact, luego Armor): 6→3 h+3 c → impact 2 → 1 h + 5 c → armor 1 → 0 h',W('Ram 3, Impact 2'),1,false,{moved:true},x=>x.hits===0&&x.crits===5&&x.cut===1&&x.wounds===5],
 ['Ion 3 vs Escudo 2 (impactos 4): quita 2',W('Ion 3',4),0,false,{fac:'Republic',id:133,sh:2},x=>x.ion===2],
 ['Ion 1 vs Escudo 3 (Shielded 1+... forzado a 3): quita 1',W('Ion 1',4),0,false,{fac:'Republic',id:133,sh:3},x=>x.ion===1],
 ['Ion 3 con 1 solo impacto: limitado por impactos (1)',W('Ion 3',1),0,false,{fac:'Republic',id:133,sh:2},x=>x.ion===1],
 ['Ion 2 vs 0 escudos activos: no hace nada',W('Ion 2',4),0,false,{fac:'Republic',id:133,sh:0},x=>x.ion===0]];
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===12);
console.log('ORÁCULO 696 (Ram X e Ion X): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Ram X con Vehículo muescado (fullMove); Ion sobre Shielded de unidad aliada.');
