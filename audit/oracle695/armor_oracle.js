// ORÁCULO 695: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock){const DD=JSON.parse(JSON.stringify(D));DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;const S=E.newGame(DD,[{faction:'Empire',units:[{id:148,upgrades:[UP('Twin Missile Pods')]}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=0});
 if(armor)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push('Armor '+armor);S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>(n++<nA)?0:(defblock?0:0.95);
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut}}
const W=k=>['Missile Pods','2-4','red6','Fixed: Front'+(k?', '+k:'')];
const cases=[
 ['Armor 2 sin Impact: 6 impactos → 4',W(''),2,false,x=>x.hits===4&&x.crits===0&&x.wounds===4&&x.cut===2],
 ['Armor 2 + Impact 3: 3 pasan a crítico, Armor corta 2 de los 3 impactos → 1 impacto, 3 críticos',W('Impact 3'),2,false,x=>x.hits===1&&x.crits===3&&x.wounds===4&&x.cut===2],
 ['Armor 1 + Impact 1 + Pierce 2 sin bloqueos: 4 impactos, 1 crítico, pierce 2',W('Impact 1, Pierce 2'),1,false,x=>x.hits===4&&x.crits===1&&x.pierce===2&&x.wounds===5],
 ['Armor 5 > impactos(4): no baja de 0 (6 dados, Impact 2 → 4 impactos... Armor corta 4)',W('Impact 2'),5,false,x=>x.hits===0&&x.crits===2&&x.cut===4&&x.wounds===2],
 ['Armor 2 + Pierce 2: bloqueos reducidos por Pierce, impactos por Armor (independientes)',W('Pierce 2'),2,true,x=>x.hits===4&&x.pierce===2&&x.blocks===2&&x.wounds===2]];
for(const[nm,w,ar,db,f] of cases){tick('Q');const x=atk(w,ar,db);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===5);
console.log('ORÁCULO 695 (Armor X con Impact/Pierce): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: orden Armor/Guardian.');
