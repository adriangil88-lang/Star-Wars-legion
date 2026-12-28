// ORÁCULO 712: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));if(o.nosd)DD.units[o.id||47].surge_def=null;DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;DD.units[o.atk||148].atk_surge=o.sa||null;const S=E.newGame(DD,[{faction:o.afac||'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')].concat(o.aup||[])}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47,upgrades:o.dup||[]}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.ans)S.atkAns=new Proxy({},{get:(tg,k)=>{if(typeof k!=='string')return undefined;for(const p in o.ans)if(k.startsWith(p))return o.ans[p];return undefined}});if(o.upx)S.units[t].upx=Object.assign({},o.upx);if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.akw)(S.units[a].kwTmp=S.units[a].kwTmp||[]).push(...[].concat(o.akw));if(o.dodge!==undefined)S.units[t].tokens.dodge=o.dodge;if(o.dkw)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push(o.dkw);if(o.sup)S.units[t].tokens.suppression=o.sup;if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sg!==undefined)S.units[a].tokens.surge=o.sg;if(o.fat)S.units[a].tours={fatigue:o.fat};if(o.adodge!==undefined)S.units[a].tokens.dodge=o.adodge;if(o.sb!==undefined)S.units[t].tokens.standby=o.sb;if(o.playedA!==undefined)S.players[0].played=o.playedA;if(o.dsg!==undefined)S.units[t].tokens.surge=o.dsg;if(o.played!==undefined)S.players[1].played=o.played;if(o.obs!==undefined)S.units[t].tokens.observation=o.obs;if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t,!!o.ls);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 let calls=0;const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>{calls++;return (n++<nA)?(o.atkr||0):(o.defr!==undefined?o.defr:(defblock?0:0.95))};
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true,longShot:!!o.ls});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,sgLeft:S.units[a].tokens.surge,adLeft:S.units[a].tokens.dodge,ddLeft:S.units[t].tokens.dodge,supNow:S.units[t].tokens.suppression,sbNow:S.units[t].tokens.standby,dsgLeft:S.units[t].tokens.surge,aupx:JSON.stringify(S.units[a].upx||{}),obsLeft:S.units[t].tokens.observation,obsEv:(r.events||[]).filter(e=>e.t==='observation').length,defEv:(r.events||[]).filter(e=>e.t==='deflect').length,upx:JSON.stringify(S.units[t].upx||{}),aimLeft:S.units[a].tokens.aim,calls,dodgeEv:(r.events||[]).filter(e=>e.t==='dodge').map(e=>e.n+(e.outmaneuver?'o':'')).join(','),dtok:S.units[t].tokens.dodge,jink:S.units[t].tokens.jink,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const M=(k,n)=>['Blade','melee','red'+(n||4),k||''];
const VAD={fac:'Empire',id:74},X34={fac:'Rebel',id:7},CC={fac:'Republic',id:241};
const cases=[
 ['Impacto en la tirada: +1 Supresión (aunque se bloqueen todos)',RW('',2),0,true,{atkr:0,defr:0},x=>!x.err&&x.supNow===1&&x.wounds===0],
 ['Sin impactos en la tirada (4 blancos): 0 Supresión',RW('',2),0,false,{atkr:0.95,defr:0.95},x=>!x.err&&x.supNow===0],
 ['Solo críticos: +1 Supresión',RW('',2),0,false,{atkr:0.7,defr:0.95},x=>x.supNow===1],
 ['Suppressive: +2',RW('Suppressive',2),0,false,{atkr:0,defr:0.95},x=>x.supNow===2],
 ['Ya con 1 Supresión: acumula (2)',RW('',2),0,false,{atkr:0,defr:0.95,sup:1},x=>x.supNow===2],
 ['Overwhelm sin gastar Aim: +1',RW('Overwhelm',2),0,false,{atkr:0,defr:0.95},x=>x.supNow===1],
 ['Overwhelm con Aim gastado (blancos -> impactos): +2',RW('Overwhelm',2),0,false,{atkr:0.95,defr:0,aim:1},x=>x.aimLeft===0&&x.supNow===2],
 ['Aim gastado sin Overwhelm: +1',RW('',2),0,false,{atkr:0.95,defr:0,aim:1},x=>x.aimLeft===0&&x.supNow===1],
 ['Suppressive + Overwhelm + Aim gastado: +3',RW('Suppressive, Overwhelm',2),0,false,{atkr:0.95,defr:0,aim:1},x=>x.supNow===3],
 ['Overwhelm + Marksman: el Aim de Marksman no cuenta: +1',RW('Overwhelm',2),0,false,{atkr:0.95,defr:0.95,aim:1,akw:'Marksman'},x=>x.hits===1&&x.supNow===1],
 ['Defensor con Coraje -: 0',RW('Suppressive',2),0,false,Object.assign({atkr:0,defr:0.95},VAD),x=>!x.err&&x.supNow===0],
 ['Defensor con Coraje null: 0',RW('Suppressive',2),0,false,Object.assign({atkr:0,defr:0.95},CC),x=>!x.err&&x.supNow===0],
 ['Defensor Vehículo: 0',RW('Suppressive',2),0,false,Object.assign({atkr:0,defr:0.95},X34),x=>!x.err&&x.supNow===0],
 ['Shien Mastery sin heridas (bloquea todo): 0',RW('',2),0,true,{atkr:0,defr:0,dkw:'Shien Mastery'},x=>x.wounds===0&&x.supNow===0],
 ['Shien Mastery con heridas: +1',RW('',2),0,false,{atkr:0,defr:0.95,dkw:'Shien Mastery'},x=>x.wounds>0&&x.supNow===1],
 ['Boil sin heridas: 0',RW('',2),0,true,{atkr:0,defr:0,dup:[9]},x=>x.wounds===0&&x.supNow===0],
 ['Boil con heridas: +1',RW('',2),0,false,{atkr:0,defr:0.95,dup:[9]},x=>x.wounds>0&&x.supNow===1],
 ['Melee: no es ataque a distancia: 0',M('',2),0,false,Object.assign({atkr:0,defr:0.95,ax:41,atk:103},{}),x=>!x.err&&x.supNow===0],
 ['Supresión retira la ficha Standby del defensor',RW('',2),0,false,{atkr:0,defr:0.95,sb:1},x=>x.supNow===1&&x.sbNow===0],
 ['Sin supresión (blancos) mantiene la ficha Standby',RW('',2),0,false,{atkr:0.95,defr:0.95,sb:1},x=>x.supNow===0&&x.sbNow===1]];
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===20);
console.log('ORÁCULO 712 (Supresión: Suppressive, Overwhelm, Coraje -, Vehículo, Shien Mastery, Boil, Standby): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Terror (supresión al atacante), noSupp de cartas de mando, Guardian (ctGar), enraged, Courage con Suppression ya >= Coraje (Suppressed), Standby ya reaccionado.');
