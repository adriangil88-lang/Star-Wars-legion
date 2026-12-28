// ORÁCULO 709: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));if(o.nosd)DD.units[o.id||47].surge_def=null;DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;DD.units[o.atk||148].atk_surge=o.sa||null;const S=E.newGame(DD,[{faction:'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')].concat(o.aup||[])}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47,upgrades:o.dup||[]}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.ans)S.atkAns=new Proxy({},{get:(tg,k)=>{if(typeof k!=='string')return undefined;for(const p in o.ans)if(k.startsWith(p))return o.ans[p];return undefined}});if(o.upx)S.units[t].upx=Object.assign({},o.upx);if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.akw)(S.units[a].kwTmp=S.units[a].kwTmp||[]).push(...[].concat(o.akw));if(o.dodge!==undefined)S.units[t].tokens.dodge=o.dodge;if(o.dkw)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push(o.dkw);if(o.sup)S.units[t].tokens.suppression=o.sup;if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sg!==undefined)S.units[a].tokens.surge=o.sg;if(o.fat)S.units[a].tours={fatigue:o.fat};if(o.adodge!==undefined)S.units[a].tokens.dodge=o.adodge;if(o.obs!==undefined)S.units[t].tokens.observation=o.obs;if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t,!!o.ls);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 let calls=0;const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>{calls++;return (n++<nA)?(o.atkr||0):(o.defr!==undefined?o.defr:(defblock?0:0.95))};
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true,longShot:!!o.ls});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,sgLeft:S.units[a].tokens.surge,adLeft:S.units[a].tokens.dodge,aupx:JSON.stringify(S.units[a].upx||{}),obsLeft:S.units[t].tokens.observation,obsEv:(r.events||[]).filter(e=>e.t==='observation').length,defEv:(r.events||[]).filter(e=>e.t==='deflect').length,upx:JSON.stringify(S.units[t].upx||{}),aimLeft:S.units[a].tokens.aim,calls,dodgeEv:(r.events||[]).filter(e=>e.t==='dodge').map(e=>e.n+(e.outmaneuver?'o':'')).join(','),dtok:S.units[t].tokens.dodge,jink:S.units[t].tokens.jink,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
const W=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const M=(k,n)=>['Blade','melee','red'+(n||4),k||''];
const RG=(k,n)=>['Missile Pods','2-4','red'+(n||4),'Fixed: Front'+(k?', '+k:'')];
const JK="Jar'Kai Mastery";
const cases=[
 ['Melee base: Pierce 1, sin Aim: pierce 1',M('Pierce 1'),0,false,{atkr:0.95,ax:40},x=>x.pierce===1&&!x.err],
 ['Duelist + Aim gastado en melee: Pierce 2',M('Pierce 1'),0,false,{atkr:0.95,ax:40,aim:1,akw:'Duelist'},x=>x.pierce===2&&x.aimLeft===0],
 ['Duelist sin Aim: Pierce 1',M('Pierce 1'),0,false,{atkr:0.95,ax:40,aim:0,akw:'Duelist'},x=>x.pierce===1],
 ['Aim gastado sin Duelist: Pierce 1',M('Pierce 1'),0,false,{atkr:0.95,ax:40,aim:1},x=>x.pierce===1&&x.aimLeft===0],
 ['Duelist + Aim con todos impactos (no se gasta): Pierce 1',M('Pierce 1'),0,false,{atkr:0,ax:40,aim:1,akw:'Duelist',defr:0.95},x=>x.pierce===1&&x.aimLeft===1],
 ['Duelist + Marksman: el Aim de Marksman no cuenta: Pierce 1',M('Pierce 1'),0,false,{atkr:0.95,ax:40,aim:1,akw:['Duelist','Marksman'],defr:0.95},x=>x.pierce===1&&x.aimLeft===0],
 ['Duelist a distancia con Aim: Pierce 1 (no es melee, sin bonus)',RG('Pierce 1'),0,false,{atkr:0.95,aim:1,akw:'Duelist'},x=>x.pierce===1&&x.aimLeft===0],
 ['Immune: Melee Pierce en melee: Pierce 0',M('Pierce 2'),0,false,{atkr:0,ax:40,dkw:'Immune: Melee Pierce',defr:0.95},x=>x.pierce===0],
 ['Immune: Melee Pierce a distancia: Pierce 2 (no melee)',RG('Pierce 2'),0,false,{atkr:0,dkw:'Immune: Melee Pierce',defr:0.95},x=>x.pierce===2],
 ['Impervious en melee: Pierce 2 -> 1',M('Pierce 2'),0,false,{atkr:0,ax:40,dkw:'Impervious',defr:0.95},x=>x.pierce===1],
 ['Makashi sí con Pierce 2: baja a 1 e ignora Immune: Melee Pierce',M('Pierce 2'),0,false,{atkr:0,ax:40,dkw:'Immune: Melee Pierce',akw:'Makashi Mastery',ans:{makashi:'yes'},defr:0.95},x=>x.pierce===1],
 ['Makashi sí con Pierce 2 e Impervious: 1 (no se aplica Impervious)',M('Pierce 2'),0,false,{atkr:0,ax:40,dkw:'Impervious',akw:'Makashi Mastery',ans:{makashi:'yes'},defr:0.95},x=>x.pierce===1],
 ['Makashi no con Immune: Melee Pierce: 0',M('Pierce 2'),0,false,{atkr:0,ax:40,dkw:'Immune: Melee Pierce',akw:'Makashi Mastery',ans:{makashi:'no'},defr:0.95},x=>x.pierce===0],
 ['Makashi respuesta inválida: primero (no): 0',M('Pierce 2'),0,false,{atkr:0,ax:40,dkw:'Immune: Melee Pierce',akw:'Makashi Mastery',ans:{makashi:'zz'},defr:0.95},x=>x.pierce===0],
 ['Makashi sí con Pierce 1: baja a 0',M('Pierce 1'),0,false,{atkr:0,ax:40,akw:'Makashi Mastery',ans:{makashi:'yes'},defr:0.95},x=>x.pierce===0],
 ['Makashi sin Pierce: sin pregunta, 0',M(''),0,false,{atkr:0,ax:40,akw:'Makashi Mastery',ans:{makashi:'yes'},defr:0.95},x=>x.pierce===0],
 ['Makashi a distancia: no actúa (Pierce 2 sigue en 2)',RG('Pierce 2'),0,false,{atkr:0,akw:'Makashi Mastery',ans:{makashi:'yes'},defr:0.95},x=>x.pierce===2],
 ['Defensor Duelist gasta Dodge en melee: Pierce 0',M('Pierce 2'),0,false,{atkr:0,ax:40,dkw:'Duelist',dodge:1,ans:{dodge:'1'},defr:0.95},x=>x.pierce===0],
 ['Defensor Duelist sin gastar Dodge (respuesta 0): Pierce 2',M('Pierce 2'),0,false,{atkr:0,ax:40,dkw:'Duelist',dodge:1,ans:{dodge:'0'},defr:0.95},x=>x.pierce===2],
 ['Defensor Duelist con Dodge a distancia: Pierce 2',RG('Pierce 2'),0,false,{atkr:0,dkw:'Duelist',dodge:1,ans:{dodge:'1'},defr:0.95},x=>x.pierce===2],
 ['Jar\'Kai: 2 Esquivas, 4 blancos, Blank->Hit x2: 2 impactos, 0 fichas',M(''),0,false,{atkr:0.95,ax:40,akw:JK,adodge:2,ans:{jarkai:'2',jk0:'bh',jk1:'bh'},defr:0.95},x=>x.hits===2&&x.adLeft===0],
 ['Jar\'Kai: Blank->Hit y luego Hit->Crit: 1 crítico, 0 impactos',M(''),0,false,{atkr:0.95,ax:40,akw:JK,adodge:2,ans:{jarkai:'2',jk0:'bh',jk1:'hc'},defr:0.95},x=>x.hits===0&&x.crits===1&&x.adLeft===0],
 ['Jar\'Kai respuesta 1 de 2: 1 impacto y queda 1 Esquiva',M(''),0,false,{atkr:0.95,ax:40,akw:JK,adodge:2,ans:{jarkai:'1',jk0:'bh'},defr:0.95},x=>x.hits===1&&x.adLeft===1],
 ['Jar\'Kai respuesta 0: sin cambios, 2 Esquivas',M(''),0,false,{atkr:0.95,ax:40,akw:JK,adodge:2,ans:{jarkai:'0'},defr:0.95},x=>x.hits===0&&x.adLeft===2],
 ['Jar\'Kai 1 dado blanco, 3 Esquivas, respuesta 3 inválida -> máximo 2: crítico, queda 1',M('',1),0,false,{atkr:0.95,ax:40,akw:JK,adodge:3,ans:{jarkai:'3',jk0:'bh',jk1:'hc'},defr:0.95},x=>x.crits===1&&x.hits===0&&x.adLeft===1],
 ['Jar\'Kai con todos impactos y 2 Esquivas: Hit->Crit x2 (4 impactos, 2 críticos)',M('',4),0,false,{atkr:0,ax:40,akw:JK,adodge:2,ans:{jarkai:'2',jk0:'hc',jk1:'hc'},defr:0.95},x=>x.hits===2&&x.crits===2&&x.adLeft===0],
 ['Jar\'Kai a distancia: no actúa, Esquivas intactas',RG(''),0,false,{atkr:0.95,akw:JK,adodge:2,ans:{jarkai:'2',jk0:'bh'},defr:0.95},x=>x.hits===0&&x.adLeft===2]];
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===27);
console.log('ORÁCULO 709 (Melee: Duelist, Makashi Mastery, Jar-Kai Mastery, Immune: Melee Pierce): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Jar\'Kai y Duelist con fichas bloqueadas (lockA/lockB), Duelist defensor con Dodge clonado, Makashi con Pierce de Lethal, Saber Throw, Jedi Training Master Duelist (Critical 1).');
