// ORÁCULO 698: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;const S=E.newGame(DD,[{faction:'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')]}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>(n++<nA)?0:(defblock?0:0.95);
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,lethal:(r.events||[]).filter(e=>e.t==='lethal').map(e=>e.n)}}
const W=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const cases=[
 ['Lethal 2 con 3 Apuntar: gasta 2, Pierce 2, quedan 1',W('Lethal 2'),0,false,{aim:3},x=>x.pierce===2&&x.aim===1],
 ['Lethal 3 con 1 Apuntar: gasta 1, Pierce 1, quedan 0',W('Lethal 3'),0,false,{aim:1},x=>x.pierce===1&&x.aim===0],
 ['Lethal 2 sin Apuntar: Pierce 0',W('Lethal 2'),0,false,{aim:0},x=>x.pierce===0],
 ['Pierce 1 + Lethal 2 con 2 Apuntar: Pierce total 3',W('Pierce 1, Lethal 2'),0,false,{aim:2},x=>x.pierce===3&&x.aim===0],
 ['Pierce 3 contra Impervious: Pierce 2',W('Pierce 3'),'Impervious',false,{},x=>x.pierce===2],
 ['Pierce 3 + Lethal 2 (2 Apuntar) contra Impervious: 5-1 = 4',W('Pierce 3, Lethal 2'),'Impervious',false,{aim:2},x=>x.pierce===4],
 ['Pierce 3 contra Immune: Pierce: 0',W('Pierce 3'),'Immune: Pierce',false,{},x=>x.pierce===0],
 ['Pierce 3 + Lethal 2 contra Immune: Pierce: 0',W('Pierce 3, Lethal 2'),'Immune: Pierce',false,{aim:2},x=>x.pierce===0]];
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===8);
console.log('ORÁCULO 698 (Lethal X, Impervious e Immune: Pierce): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Lethal gasta Apuntar aunque el defensor sea Immune: Pierce (el motor sí lo gasta); Lethal con Defensive Stance; Duelist con Pierce en melé; Impervious 2 con Pierce.');
