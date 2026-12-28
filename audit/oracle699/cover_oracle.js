// ORÁCULO 699: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;const S=E.newGame(DD,[{faction:'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')]}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.akw)(S.units[a].kwTmp=S.units[a].kwTmp||[]).push(o.akw);if(o.sup)S.units[t].tokens.suppression=o.sup;if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>(n++<nA)?0:(o.defr!==undefined?o.defr:(defblock?0:0.95));
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
const W=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const C=(a)=>a;
const cases=[
 ['Sin cobertura (sin terreno, sin supresión): cover none',W(''),0,true,{},x=>x.cover==='none'&&x.cc===undefined],
 ['Suprimido (1 ≥ Valor 1): Cobertura ligera; 6 dados de cobertura, todos bloqueo → cancela 6',W(''),0,true,{sup:1},x=>x.cover==='light'&&x.cc===6],
 ['Cobertura ligera: surge NO cuenta como bloqueo (rnd 0.25 = surge) → cancela 0',W(''),0,true,{sup:1,defr:0.25},x=>x.cover==='light'&&x.cc===0],
 ['Cover 1 (keyword): ligera; surge no cuenta (cc 0)',W(''),'Cover 1',true,{defr:0.25},x=>x.cover==='light'&&x.cc===0],
 ['Cover 2 (keyword): pesada; surge cuenta como bloqueo → cancela 6',W(''),'Cover 2',true,{defr:0.25},x=>x.cover==='heavy'&&x.cc===6],
 ['Suprimido + Cover 1: pesada; surge cuenta → cancela 6',W(''),'Cover 1',true,{sup:1,defr:0.25},x=>x.cover==='heavy'&&x.cc===6],
 ['Cover 3 se limita a pesada (2); Sharpshooter 1 → ligera: surge no cuenta → 0',W(''),'Cover 3',true,{defr:0.25,akw:'Sharpshooter 1'},x=>x.cover==='light'&&x.cc===0],
 ['Cover 3 limitado a 2; Sharpshooter 0 → pesada',W(''),'Cover 3',true,{defr:0.25},x=>x.cover==='heavy'&&x.cc===6],
 ['Sharpshooter 2 contra ligera: sin cobertura',W(''),0,true,{sup:1,akw:'Sharpshooter 2'},x=>x.cover==='none'&&x.cc===undefined],
 ['Concussive con cobertura: +1 impacto → 7 dados de cobertura, todos bloqueo → cancela 7',W('Concussive'),0,true,{sup:1},x=>x.cover==='light'&&x.cc===7],
 ['Blast ignora Cobertura',W('Blast'),0,true,{sup:1},x=>x.cover===undefined&&x.cc===undefined]];
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===11);
console.log('ORÁCULO 699 (Cobertura (supresión, Cover X, Sharpshooter, Concussive, Blast)): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Cobertura de terreno (Los.coverOf), Low Profile, Jink, Dug In, Hit the Dirt, Humo, Rock Hound.');
