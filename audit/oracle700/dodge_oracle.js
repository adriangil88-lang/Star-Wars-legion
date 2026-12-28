// ORÁCULO 700: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;const S=E.newGame(DD,[{faction:'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')]}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.akw)(S.units[a].kwTmp=S.units[a].kwTmp||[]).push(o.akw);if(o.dodge!==undefined)S.units[t].tokens.dodge=o.dodge;if(o.dkw)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push(o.dkw);if(o.sup)S.units[t].tokens.suppression=o.sup;if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 let calls=0;const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>{calls++;return (n++<nA)?(o.atkr||0):(o.defr!==undefined?o.defr:(defblock?0:0.95))};
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,calls,dodgeEv:(r.events||[]).filter(e=>e.t==='dodge').map(e=>e.n+(e.outmaneuver?'o':'')).join(','),dtok:S.units[t].tokens.dodge,jink:S.units[t].tokens.jink,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
const W=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const O=(x)=>Object.assign({fac:'Empire',id:103},x);
const cases=[
 ['Esquiva 2 vs 6 impactos (Stormtroopers, sin Nimble): impactos 4, fichas 0',W(''),0,false,O({dodge:2}),x=>x.hits===4&&x.dtok===0&&x.dodgeEv==='2'],
 ['Esquiva 9 vs 6 impactos: solo se gastan 6 (máximo útil); quedan 3',W(''),0,false,O({dodge:9}),x=>x.hits===0&&x.dtok===3&&x.dodgeEv==='6'],
 ['Esquiva 2 vs 6 críticos SIN Outmaneuver: no cancela críticos',W('',6),0,false,O({dodge:2,atkr:0.7}),x=>x.crits===6&&x.hits===0&&x.dtok===2&&x.dodgeEv===''],
 ['Esquiva 2 vs 6 críticos CON Outmaneuver: cancela 2 críticos',W('',6),'Outmaneuver',false,O({dodge:2,atkr:0.7}),x=>x.crits===4&&x.dodgeEv==='2o'],
 ['Nimble (Rebel Troopers): gasta 1 y gana 1 al esquivar → queda 1',W(''),0,false,{dodge:1},x=>x.hits===5&&x.dtok===1],
 ['Sin Nimble gastando la única ficha → 0',W(''),0,false,O({dodge:1}),x=>x.hits===5&&x.dtok===0],
 ['Low Profile con Cobertura ligera: 1 bloqueo automático (dados en blanco)',W(''),0,false,O({sup:1,defr:0.95,dkw:'Low Profile'}),x=>x.cover==='light'&&x.cc===1],
 ['Sin Low Profile: 0 con dados en blanco',W(''),0,false,O({sup:1,defr:0.95}),x=>x.cover==='light'&&x.cc===0],
 ['Jink: Cobertura con dados ROJOS (rnd 0.45 = bloqueo en rojo, blanco en blanco)',W(''),'Jink',false,O({sup:1,defr:0.45}),x=>x.cover==='light'&&x.cc===6&&x.jink===1],
 ['Sin Jink: dados blancos → 0',W(''),0,false,O({sup:1,defr:0.45}),x=>x.cover==='light'&&x.cc===0&&!x.jink]];
{tick('Q');const a=atk(W(''),0,false,O({sup:1,defr:0.95,dkw:'Low Profile'})),b=atk(W(''),0,false,O({sup:1,defr:0.95}));chk('Low Profile: 1 dado de Cobertura menos + 1 de defensa menos (el bloqueo automático cancela 1 impacto) ('+a.calls+' vs '+b.calls+')',a.calls===b.calls-2)}
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===11);
console.log('ORÁCULO 700 (Esquiva, Outmaneuver, Nimble, Low Profile, Jink): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Block (surge de defensa como bloqueo tras esquivar), Dug In, Hit the Dirt, Humo, Rock Hound, Lying in Wait.');
