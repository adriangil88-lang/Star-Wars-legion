// ORÁCULO 721 (resolución de Guardian X en el ataque: cancelación, dados, Pierce, Supresión; arnés de 713). Base 713: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));if(o.nosd)DD.units[o.id||47].surge_def=null;DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;DD.units[o.atk||148].atk_surge=o.sa||null;const S=E.newGame(DD,[{faction:o.afac||'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')].concat(o.aup||[])}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47,upgrades:o.dup||[]}].concat((o.dal||[]).map(q=>({id:q.id||47,upgrades:q.up||[]}))),hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.ans)S.atkAns=new Proxy({},{get:(tg,k)=>{if(typeof k!=='string')return undefined;for(const p in o.ans)if(k.startsWith(p))return o.ans[p];return undefined}});if(o.upx)S.units[t].upx=Object.assign({},o.upx);if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.akw)(S.units[a].kwTmp=S.units[a].kwTmp||[]).push(...[].concat(o.akw));if(o.dodge!==undefined)S.units[t].tokens.dodge=o.dodge;if(o.dkw)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push(o.dkw);if(o.sup)S.units[t].tokens.suppression=o.sup;if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sg!==undefined)S.units[a].tokens.surge=o.sg;if(o.fat)S.units[a].tours={fatigue:o.fat};if(o.adodge!==undefined)S.units[a].tokens.dodge=o.adodge;(o.dal||[]).forEach((q,i)=>{const u=S.units[S.players[1].units[i+1]];u.minis.forEach((m,k)=>{m.x=q.x;m.y=q.y+k*1.5;m.ang=0})});if(o.dtok)Object.assign(S.units[t].tokens,o.dtok);if(o.sb!==undefined)S.units[t].tokens.standby=o.sb;if(o.playedA!==undefined)S.players[0].played=o.playedA;if(o.dsg!==undefined)S.units[t].tokens.surge=o.dsg;if(o.played!==undefined)S.players[1].played=o.played;if(o.obs!==undefined)S.units[t].tokens.observation=o.obs;if(o.sh!==undefined)S.units[t].sh=o.sh;
 if(o.hook)o.hook(S,S.players[1].units);const po=At.poolOptions(DD,S,a,t,!!o.ls);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 let calls=0;const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>{calls++;return (n++<nA)?(Array.isArray(o.atkr)?o.atkr[n-1]:(o.atkr||0)):(o.defr!==undefined?o.defr:(defblock?0:0.95))};
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true,longShot:!!o.ls});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,sgLeft:S.units[a].tokens.surge,adLeft:S.units[a].tokens.dodge,ddLeft:S.units[t].tokens.dodge,supNow:S.units[t].tokens.suppression,dAim:S.units[t].tokens.aim,aSup:S.units[a].tokens.suppression,aliveA:S.units[a].minis.filter(m=>!m.dead).length,aliveA0:S.units[a].minis.length,scEv:(r.events||[]).filter(e=>e.t==='scatterOk').length,sbNow:S.units[t].tokens.standby,dsgLeft:S.units[t].tokens.surge,aupx:JSON.stringify(S.units[a].upx||{}),obsLeft:S.units[t].tokens.observation,obsEv:(r.events||[]).filter(e=>e.t==='observation').length,defEv:(r.events||[]).filter(e=>e.t==='deflect').length,upx:JSON.stringify(S.units[t].upx||{}),aimLeft:S.units[a].tokens.aim,gEv:JSON.stringify((r.events||[]).filter(e=>e.t==='guardian').map(e=>[e.n,e.wounds])),gSup:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.suppression:undefined,gW:S.players[1].units[1]?S.units[S.players[1].units[1]].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0):undefined,gSb:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.standby:undefined,gSg:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.surge:undefined,gUp:S.players[1].units[1]?JSON.stringify(S.units[S.players[1].units[1]].upx||{}):'',gN:(r.events||[]).filter(e=>e.t==='gpierce').length,calls,dodgeEv:(r.events||[]).filter(e=>e.t==='dodge').map(e=>e.n+(e.outmaneuver?'o':'')).join(','),dtok:S.units[t].tokens.dodge,jink:S.units[t].tokens.jink,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const M=(k,n)=>['Blade','melee','red'+(n||4),k||''];
const RG=(k,n)=>['Missile Pods','2-4','red'+(n||2),'Fixed: Front'+(k?', '+k:'')];
const R4=(k,n)=>['Missile Pods','2-4','red'+(n||4),'Fixed: Front'+(k?', '+k:'')];
const ST={id:103,fac:'Empire'};
const B0={atkr:0,defr:0.95,nosd:true};
const dkw=k=>(S,u)=>{S.units[u[0]].kwTmp=(S.units[u[0]].kwTmp||[]).concat(k)};
const FBA={id:47,x:46,y:30,up:[139]},FAA={id:47,x:46,y:30,up:[310]};
const cases=[
 ['Esquiva: 2 fichas contra 4 impactos (defensor sin Nimble): 2 heridas, 0 fichas, evento 2',R4(''),0,false,Object.assign({},B0,ST,{dodge:2,id:103}),x=>x.wounds===2&&x.ddLeft===0&&x.dodgeEv==='2'],
 ['Esquiva: 6 fichas contra 4 impactos: gasta 4 (por defecto), 2 sobran, 0 heridas',R4(''),0,false,Object.assign({},B0,ST,{dodge:6}),x=>x.wounds===0&&x.ddLeft===2],
 ['Esquiva: elige gastar 1: 3 heridas, quedan 1',R4(''),0,false,Object.assign({},B0,ST,{dodge:2,ans:{dodge:'1'}}),x=>x.wounds===3&&x.ddLeft===1],
 ['Esquiva: elige 0: no gasta, 4 heridas',R4(''),0,false,Object.assign({},B0,ST,{dodge:2,ans:{dodge:'0'}}),x=>x.wounds===4&&x.ddLeft===2],
 ['Esquiva: puede gastar más fichas que impactos (2 impactos, 4 fichas, gasta 3)',R4('',2),0,false,Object.assign({},B0,ST,{dodge:4,ans:{dodge:'3'}}),x=>x.wounds===0&&x.ddLeft===1],
 ['Sin fichas: sin evento de esquiva',R4(''),0,false,Object.assign({},B0,ST,{dodge:0}),x=>x.wounds===4&&x.dodgeEv===''],
 ['Nimble: tras gastar Esquiva gana 1 (RT con 2 fichas: 2 gastadas +1)',R4(''),0,false,Object.assign({},B0,{dodge:2}),x=>x.wounds===2&&x.ddLeft===1],
 ['Nimble sin gastar (0 fichas): no gana',R4(''),0,false,Object.assign({},B0,{dodge:0}),x=>x.ddLeft===0],
 ['Nimble: elige gastar 0 con fichas: no gana',R4(''),0,false,Object.assign({},B0,{dodge:2,ans:{dodge:'0'}}),x=>x.ddLeft===2],
 ['Outmaneuver: esquiva críticos (4 críticos, 2 fichas): 2 críticos anulados',R4(''),0,false,Object.assign({},B0,ST,{atkr:0.7,dodge:2,hook:dkw('Outmaneuver')}),x=>x.wounds===2&&x.dodgeEv==='2o'],
 ['Sin Outmaneuver: la esquiva no anula críticos (por defecto no gasta)',R4(''),0,false,Object.assign({},B0,ST,{atkr:0.7,dodge:2}),x=>x.wounds===4&&x.dodgeEv===''&&x.ddLeft===2],
 ['Outmaneuver con impactos y críticos: primero impactos, luego críticos',R4(''),0,false,Object.assign({},B0,ST,{atkr:[0,0.7,0.7,0.7],dodge:3,hook:dkw('Outmaneuver')}),x=>x.wounds===1&&x.dodgeEv==='1,2o'],
 ['Offensive Stance (defensor): no puede gastar Esquiva',R4(''),0,false,Object.assign({},B0,{dodge:2,dup:[135],id:47,ans:{dodge:'2'}}),x=>x.wounds===4&&x.ddLeft===2],
 // Force Barrier / Force Absorb / Plo Koon
 ['Force Barrier aliado a Range 1: anula 2 impactos (4→2 heridas) y se agota',R4(''),0,false,Object.assign({},B0,{dal:[FBA]}),x=>x.wounds===2&&/Force Barrier":"x/.test(x.gUp)],
 ['Force Barrier: con críticos por defecto anula 1 crítico',R4(''),0,false,Object.assign({},B0,{atkr:0.7,dal:[FBA]}),x=>x.wounds===3&&/Force Barrier":"x/.test(x.gUp)],
 ['Force Barrier: elige "no": 4 heridas, no se agota',R4(''),0,false,Object.assign({},B0,{dal:[FBA],ans:{upFB:'no'}}),x=>x.wounds===4&&!/Force Barrier/.test(x.gUp)],
 ['Force Barrier con 4 impactos: solo ofrece anular 2 (h2): una respuesta h1 no ofrecida usa la primera',R4(''),0,false,Object.assign({},B0,{dal:[FBA],ans:{upFB:'h1'}}),x=>x.wounds===2],
 ['Force Barrier lejos (x 80): no actúa',R4(''),0,false,Object.assign({},B0,{dal:[{id:47,x:80,y:30,up:[139]}]}),x=>x.wounds===4],
 ['Force Barrier con 1 solo impacto: anula 1',R4('',1),0,false,Object.assign({},B0,{dal:[FBA]}),x=>x.wounds===0],
 ['Force Absorb aliado: anula 1 impacto y se agota',R4(''),0,false,Object.assign({},B0,{dal:[FAA]}),x=>x.wounds===3&&/Force Absorb":"x/.test(x.gUp)],
 ['Force Absorb: elige "no"',R4(''),0,false,Object.assign({},B0,{dal:[FAA],ans:{upFA:'no'}}),x=>x.wounds===4],
 ['Plo Koon (defensor): por defecto anula 2 impactos y se agota',R4(''),0,false,Object.assign({},B0,{dup:[327]}),x=>x.wounds===2&&/Plo Koon \(Squad Leader\)":"x"/.test(x.upx)],
 ['Plo Koon elige 1',R4(''),0,false,Object.assign({},B0,{dup:[327],ans:{upPlo:'1'}}),x=>x.wounds===3],
 ['Plo Koon elige 0: no se agota',R4(''),0,false,Object.assign({},B0,{dup:[327],ans:{upPlo:'0'}}),x=>x.wounds===4&&!/Plo/.test(x.upx)],
 ['Plo Koon con 1 impacto: máximo 1',R4('',1),0,false,Object.assign({},B0,{dup:[327]}),x=>x.wounds===0],
 ['Sin Outmaneuver gastando 3 fichas contra 1 impacto y 3 críticos: solo anula el impacto',R4(''),0,false,Object.assign({},B0,ST,{atkr:[0,0.7,0.7,0.7],dodge:3,ans:{dodge:'3'}}),x=>x.wounds===3&&x.ddLeft===0&&x.dodgeEv==='1'],
 ['Nimble: gastar Esquiva sin anular nada (solo críticos) también da 1 ficha',R4(''),0,false,Object.assign({},B0,{atkr:0.7,dodge:2,ans:{dodge:'1'}}),x=>x.ddLeft===2],
 ['Sin Nimble: gastar sin anular no da ficha',R4(''),0,false,Object.assign({},B0,ST,{atkr:0.7,dodge:2,ans:{dodge:'1'}}),x=>x.ddLeft===1],
 ['Force Barrier no actúa en melee',['Blade','melee','red2',''],0,false,Object.assign({},B0,{atk:103,ax:41,dal:[{id:47,x:44,y:30,up:[139]}]}),x=>!x.err&&x.wounds===2&&!/Force Barrier/.test(x.gUp)],
 ['Force Barrier a gap >6 (x 55.5): no actúa',R4(''),0,false,Object.assign({},B0,{dal:[{id:47,x:55.5,y:30,up:[139]}]}),x=>x.wounds===4],
 ['Force Absorb con 1 impacto: anula 1 (0 heridas)',R4('',1),0,false,Object.assign({},B0,{dal:[FAA]}),x=>x.wounds===0],
];
let ok=0;for(const c of cases){const x=atk(c[1],c[2],c[3],c[4]);let p=false;try{p=!!c[5](x)}catch(e){p=false}tick('Q');chk(c[0]+' => '+JSON.stringify(x).slice(0,330),p)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===cases.length);
console.log('ORÁCULO 721 (Esquiva/Nimble/Outmaneuver, Force Barrier, Force Absorb, Plo Koon): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: Block (surge→block con Esquiva), Esquiva de unidades clonadas (clones), Force Barrier con Annul, Force Absorb melee, Plo Koon en melee.');
