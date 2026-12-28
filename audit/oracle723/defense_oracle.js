// ORÁCULO 723 (resolución de Guardian X en el ataque: cancelación, dados, Pierce, Supresión; arnés de 713). Base 713: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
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
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true,longShot:!!o.ls});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,sgLeft:S.units[a].tokens.surge,adLeft:S.units[a].tokens.dodge,ddLeft:S.units[t].tokens.dodge,supNow:S.units[t].tokens.suppression,dAim:S.units[t].tokens.aim,aSup:S.units[a].tokens.suppression,aliveA:S.units[a].minis.filter(m=>!m.dead).length,aliveA0:S.units[a].minis.length,scEv:(r.events||[]).filter(e=>e.t==='scatterOk').length,sbNow:S.units[t].tokens.standby,dsgLeft:S.units[t].tokens.surge,aupx:JSON.stringify(S.units[a].upx||{}),obsLeft:S.units[t].tokens.observation,obsEv:(r.events||[]).filter(e=>e.t==='observation').length,defEv:(r.events||[]).filter(e=>e.t==='deflect').length,upx:JSON.stringify(S.units[t].upx||{}),aimLeft:S.units[a].tokens.aim,gEv:JSON.stringify((r.events||[]).filter(e=>e.t==='guardian').map(e=>[e.n,e.wounds])),gSup:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.suppression:undefined,gW:S.players[1].units[1]?S.units[S.players[1].units[1]].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0):undefined,gSb:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.standby:undefined,gSg:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.surge:undefined,dDead:S.units[t].minis.filter(m=>m.dead).length,gN:(r.events||[]).filter(e=>e.t==='gpierce').length,calls,dodgeEv:(r.events||[]).filter(e=>e.t==='dodge').map(e=>e.n+(e.outmaneuver?'o':'')).join(','),dtok:S.units[t].tokens.dodge,jink:S.units[t].tokens.jink,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const M=(k,n)=>['Blade','melee','red'+(n||4),k||''];
const RG=(k,n)=>['Missile Pods','2-4','red'+(n||2),'Fixed: Front'+(k?', '+k:'')];
const R4=(k,n)=>['Missile Pods','2-4','red'+(n||4),'Fixed: Front'+(k?', '+k:'')];
const ST={id:103,fac:'Empire'};
const hk=(cb)=>(S,u)=>{S.units[u[0]].cbonus=cb};
const cb9=hk(9);
const base=Object.assign({atkr:0,defr:0,nosd:true,hook:cb9},ST);
const sup=(n,k,extra)=>Object.assign({},base,{sup:n,dkw:k,defr:0.95},extra||{});
const c0=atk(R4(''),0,false,sup(0,undefined)).calls;
const cases=[
 ['Defensa roja con bloqueos: 4 impactos, 4 bloqueos → 0 heridas',R4(''),0,false,base,x=>x.wounds===0&&x.blocks===4],
 ['Defensa en blanco: 4 heridas',R4(''),0,false,Object.assign({},base,{defr:0.95}),x=>x.wounds===4],
 ['Pierce 2: anula 2 de los 4 bloqueos → 2 heridas',R4('Pierce 2'),0,false,base,x=>x.wounds===2&&x.blocks===2],
 ['Pierce 9: anula todos (4 heridas)',R4('Pierce 9'),0,false,base,x=>x.wounds===4&&x.blocks===0],
 ['Danger Sense 2 con 3 Supresión: +2 dados de defensa',R4(''),0,false,sup(3,'Danger Sense 2'),x=>x.calls-c0===2],
 ['Danger Sense 1 con 5 Supresión: +1 dado',R4(''),0,false,sup(5,'Danger Sense 1'),x=>x.calls-c0===1],
 ['Danger Sense 2 con 1 Supresión: +1 dado (limitado por la Supresión)',R4(''),0,false,sup(1,'Danger Sense 2'),x=>x.calls-c0===1],
 ['Danger Sense sin número con 3 Supresión: +3 dados',R4(''),0,false,sup(3,'Danger Sense'),x=>x.calls-c0===3],
 ['Danger Sense 2 sin Supresión: sin dados extra',R4(''),0,false,sup(0,'Danger Sense 2'),x=>x.calls-c0===0],
 ['Sin Danger Sense con 3 Supresión: sin dados extra',R4(''),0,false,sup(3,undefined),x=>x.calls-c0===0],
 // fichas de Surge del defensor
 ['Surge defensa (0.55): sin fichas, surges en blanco: 4 heridas',R4(''),0,false,Object.assign({},base,{defr:0.55}),x=>x.wounds===4],
 ['Surge defensa: 2 fichas, por defecto gasta 2 → 2 heridas, 0 fichas',R4(''),0,false,Object.assign({},base,{defr:0.55,dsg:2}),x=>x.wounds===2&&x.dsgLeft===0],
 ['Surge defensa: 2 fichas, elige gastar 1 → 3 heridas, queda 1',R4(''),0,false,Object.assign({},base,{defr:0.55,dsg:2,ans:{dsurge:'1'}}),x=>x.wounds===3&&x.dsgLeft===1],
 ['Surge defensa: 9 fichas, 4 surges: gasta 4, quedan 5, 0 heridas',R4(''),0,false,Object.assign({},base,{defr:0.55,dsg:9}),x=>x.wounds===0&&x.dsgLeft===5],
 ['Surge defensa: elige 0: no gasta',R4(''),0,false,Object.assign({},base,{defr:0.55,dsg:2,ans:{dsurge:'0'}}),x=>x.wounds===4&&x.dsgLeft===2],
 ['Defensor con surge→block (RT sin nosd): 4 surges = 4 bloqueos (0 heridas)',R4(''),0,false,{atkr:0,defr:0.25,hook:cb9},x=>x.wounds===0],
 // Katarn Pattern Armor / Emergency Stims
 ['Katarn Pattern Armor: 4 heridas → 1 (se gasta, X)',R4(''),0,false,Object.assign({},base,{defr:0.95,dup:[375]}),x=>x.dDead===1&&/Katarn Pattern Armor":"X"/.test(x.upx)],
 ['Katarn: elige "no": no se gasta',R4(''),0,false,Object.assign({},base,{defr:0.95,dup:[375],ans:{upKat:'no'}}),x=>!/Katarn/.test(x.upx)&&x.dDead===4],
 ['Katarn: con 1 herida no se ofrece',R4('',1),0,false,Object.assign({},base,{defr:0.95,dup:[375]}),x=>!/Katarn/.test(x.upx)],
 ['Emergency Stims: aplaza 2 (por defecto), se agota (x)',R4(''),0,false,Object.assign({},base,{defr:0.95,dup:[378]}),x=>/Emergency Stims":"x"/.test(x.upx)&&x.dDead===2],
 ['Emergency Stims elige no: no se agota',R4(''),0,false,Object.assign({},base,{defr:0.95,dup:[378],ans:{upStim:'no'}}),x=>!/Emergency/.test(x.upx)&&x.dDead===4],
 ['Emergency Stims con 1 herida: aplaza 1 (se agota)',R4('',1),0,false,Object.assign({},base,{defr:0.95,dup:[378]}),x=>/Emergency Stims/.test(x.upx)&&x.dDead===0],
 ['Emergency Stims sin heridas: no se ofrece',R4(''),0,false,Object.assign({},base,{defr:0,dup:[378]}),x=>!/Emergency/.test(x.upx)],
 ['Críticos cuentan como heridas (4 críticos, defensa en blanco)',R4(''),0,false,Object.assign({},base,{atkr:0.7,defr:0.95}),x=>x.wounds===4],
 ['Críticos y bloqueos: 4 críticos, 4 bloqueos → 0',R4(''),0,false,Object.assign({},base,{atkr:0.7,defr:0}),x=>x.wounds===0],
 ['Katarn Pattern Armor no se ofrece en melee',['Blade','melee','red4',''],0,false,Object.assign({},base,{atk:103,ax:41,defr:0.95,dup:[375]}),x=>!x.err&&!/Katarn/.test(x.upx)],
];
let ok=0;for(const c of cases){const x=atk(c[1],c[2],c[3],c[4]);let p=false;try{p=!!c[5](x)}catch(e){p=false}tick('Q');chk(c[0]+' => '+JSON.stringify(x).slice(0,300),p)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===cases.length);
console.log('ORÁCULO 723 (tirada de defensa: Pierce, Danger Sense, fichas de Surge, Katarn Pattern Armor, Emergency Stims): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: Despair, Superior Equipment, Vaapad Mastery, Come and Prove It/Full of Surprises, Down on Their Luck, Soresu/Obi-Wan/Clairvoyance defensa, Deflect del defensor (Shien), tope de LOS (losCap), Stims aplazadas al final de la Activación.');
