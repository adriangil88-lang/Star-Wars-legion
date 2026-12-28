// ORÁCULO 697: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;const S=E.newGame(DD,[{faction:'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')]}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>(n++<nA)?0:(defblock?0:0.95);
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh}}
const W=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const cases=[
 ['Impact 2 + Armor 1 sin Primitive: 4h 2c → armor → 3h 2c',W('Impact 2'),1,false,{},x=>x.hits===3&&x.crits===2&&x.wounds===5],
 ['Primitive + Impact 2 + Armor 1: 2 críticos vuelven a impactos (6h) → Armor 1 → 5h 0c',W('Impact 2, Primitive'),1,false,{},x=>x.hits===5&&x.crits===0&&x.wounds===5],
 ['Primitive sin Armor en el defensor: no cambia (6 impactos, 0 críticos)',W('Primitive'),0,false,{},x=>x.hits===6&&x.crits===0&&x.cut===undefined],
 ['Primitive + Impact 3 + Armor 2 (impar): 3h+3c → 6h → armor 2 → 4h',W('Impact 3, Primitive'),2,false,{},x=>x.hits===4&&x.crits===0&&x.wounds===4],
 ['Armor sin número: cancela todos los impactos',W(''),'',false,{},x=>x.hits===0&&x.wounds===0&&x.cut===6],
 ['Weak Point 2: Rear con atacante por detrás (x menor, objetivo ang 0): Impact 2 efectivo',W(''),'Weak Point 2: Rear',false,{},x=>x.crits===2&&x.hits===3&&x.wounds===5],
 ['Weak Point 2: Front con atacante por detrás: no aplica',W(''),'Weak Point 2: Front',false,{},x=>x.crits===0&&x.hits===5&&x.wounds===5],
 ['Weak Point 2: Front con atacante DELANTE (x mayor): aplica',W(''),'Weak Point 2: Front',false,{ax:54,aang:Math.PI},x=>x.crits===2&&x.hits===3],
 ['Weak Point 2: Rear con atacante DELANTE: no aplica',W(''),'Weak Point 2: Rear',false,{ax:54,aang:Math.PI},x=>x.crits===0&&x.hits===5]];
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===9);
console.log('ORÁCULO 697 (Primitive, Armor sin número y Weak Point X): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Weak Point X geometría (arcos Front/Rear con ang 0 = +x), Primitive sin Armor.');
