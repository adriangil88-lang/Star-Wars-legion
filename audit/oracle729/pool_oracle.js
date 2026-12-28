// ORÁCULO 729 (resolución de Guardian X en el ataque: cancelación, dados, Pierce, Supresión; arnés de 713). Base 713: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));if(o.nosd)DD.units[o.id||47].surge_def=null;DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;DD.units[o.atk||148].atk_surge=o.sa||null;const S=E.newGame(DD,[{faction:o.afac||'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')].concat(o.aup||[])}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47,upgrades:o.dup||[]}].concat((o.dal||[]).map(q=>({id:q.id||47,upgrades:q.up||[]}))),hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.ans)S.atkAns=new Proxy({},{get:(tg,k)=>{if(typeof k!=='string')return undefined;for(const p in o.ans)if(k.startsWith(p))return o.ans[p];return undefined}});if(o.upx)S.units[t].upx=Object.assign({},o.upx);if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.akw)(S.units[a].kwTmp=S.units[a].kwTmp||[]).push(...[].concat(o.akw));if(o.dodge!==undefined)S.units[t].tokens.dodge=o.dodge;if(o.dkw)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push(...[].concat(o.dkw));if(o.sup)S.units[t].tokens.suppression=o.sup;if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sg!==undefined)S.units[a].tokens.surge=o.sg;if(o.fat)S.units[a].tours={fatigue:o.fat};if(o.adodge!==undefined)S.units[a].tokens.dodge=o.adodge;(o.dal||[]).forEach((q,i)=>{const u=S.units[S.players[1].units[i+1]];u.minis.forEach((m,k)=>{m.x=q.x;m.y=q.y+k*1.5;m.ang=0})});if(o.dtok)Object.assign(S.units[t].tokens,o.dtok);if(o.sb!==undefined)S.units[t].tokens.standby=o.sb;if(o.playedA!==undefined)S.players[0].played=o.playedA;if(o.dsg!==undefined)S.units[t].tokens.surge=o.dsg;if(o.played!==undefined)S.players[1].played=o.played;if(o.obs!==undefined)S.units[t].tokens.observation=o.obs;if(o.sh!==undefined)S.units[t].sh=o.sh;
 if(o.hook)o.hook(S,S.players[1].units);const po=At.poolOptions(DD,S,a,t,!!o.ls);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>o.wname?W[i].n===o.wname:W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 let calls=0;const nA=o.nA!==undefined?o.nA:+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>{calls++;return (n++<nA)?(Array.isArray(o.atkr)?o.atkr[n-1]:(o.atkr||0)):(o.defr!==undefined?(Array.isArray(o.defr)?o.defr[Math.min(n-1-nA,o.defr.length-1)]:o.defr):(defblock?0:0.95))};
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true,longShot:!!o.ls});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{rerr:r.error,hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,sgLeft:S.units[a].tokens.surge,adLeft:S.units[a].tokens.dodge,ddLeft:S.units[t].tokens.dodge,supNow:S.units[t].tokens.suppression,dAim:S.units[t].tokens.aim,aSup:S.units[a].tokens.suppression,aliveA:S.units[a].minis.filter(m=>!m.dead).length,hd:S.units[t].handDefl,hnd:S.players[1].hand.length,dsc:S.players[1].discard.length,aWd:S.units[a].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0),aliveA0:S.units[a].minis.length,scEv:(r.events||[]).filter(e=>e.t==='scatterOk').length,sbNow:S.units[t].tokens.standby,dsgLeft:S.units[t].tokens.surge,aupx:JSON.stringify(S.units[a].upx||{}),obsLeft:S.units[t].tokens.observation,obsEv:(r.events||[]).filter(e=>e.t==='observation').length,defEv:(r.events||[]).filter(e=>e.t==='deflect').length,upx:JSON.stringify(S.units[t].upx||{}),aimLeft:S.units[a].tokens.aim,gEv:JSON.stringify((r.events||[]).filter(e=>e.t==='guardian').map(e=>[e.n,e.wounds])),gSup:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.suppression:undefined,gW:S.players[1].units[1]?S.units[S.players[1].units[1]].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0):undefined,gSb:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.standby:undefined,gSg:S.players[1].units[1]?S.units[S.players[1].units[1]].tokens.surge:undefined,dDead:S.units[t].minis.filter(m=>m.dead).length,gN:(r.events||[]).filter(e=>e.t==='gpierce').length,calls,dodgeEv:(r.events||[]).filter(e=>e.t==='dodge').map(e=>e.n+(e.outmaneuver?'o':'')).join(','),dtok:S.units[t].tokens.dodge,jink:S.units[t].tokens.jink,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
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
const H=(f)=>(S,u)=>{S.units[u[0]].cbonus=9;f&&f(S,S.units[u[0]],u)};
const pl=i=>H((S)=>{S.players[1].played=i});
const wd=(w)=>(S,U)=>{U.minis.forEach((m,i)=>{m.wounds=w[i]||0})};
const both=(...f)=>H((S,U,u)=>f.forEach(g=>g(S,U,u)));
const played=i=>(S)=>{S.players[1].played=i};
const FB={id:105,fac:'Empire'},SS={id:92,fac:'Empire'},LK={id:8,fac:'Rebel'},MW={id:117,fac:'Rebel'};
const WR={id:47,fac:'Rebel'};
const AT=(f)=>(S,u)=>{f(S.units[S.players[0].units[0]],S.units[u[0]],S)};
const both2=(...f)=>H((S,U,u)=>f.forEach(g=>g(S,U,u)));
const mk=(f)=>both2((S,U)=>f(S.units[S.players[0].units[0]],U,S));
const cases=[
 ['On the Hunt: defensor Trooper herido → ofrece Aim (1 Aim)',R4(''),0,false,Object.assign({},base,WR,{aup:[344],defr:0.95,hook:mk((A,B)=>{B.minis[0].wounds=1})}),x=>x.aimLeft===1],
 ['On the Hunt: elige no → sin Aim',R4(''),0,false,Object.assign({},base,WR,{aup:[344],defr:0.95,ans:{upOtH:'no'},hook:mk((A,B)=>{B.minis[0].wounds=1})}),x=>x.aimLeft===0],
 ['On the Hunt: defensor sin heridas → no se ofrece',R4(''),0,false,Object.assign({},base,WR,{aup:[344],defr:0.95}),x=>x.aimLeft===0],
 ['Sin On the Hunt con defensor herido: sin Aim',R4(''),0,false,Object.assign({},base,WR,{defr:0.95,hook:mk((A,B)=>{B.minis[0].wounds=1})}),x=>x.aimLeft===0],
 ['Guild Member atacante: objetivo con Bounty → +1 Aim',R4(''),0,false,Object.assign({},base,WR,{aup:[22],defr:0.95,hook:mk((A,B)=>{B.tokens.bounty=1})}),x=>x.aimLeft===1],
 ['Guild Member atacante: objetivo sin Bounty → sin Aim',R4(''),0,false,Object.assign({},base,WR,{aup:[22],defr:0.95}),x=>x.aimLeft===0],
 ['Guild Member defensor: atacante con Bounty → +1 Esquiva (se gasta 1 de 4)',R4(''),0,false,Object.assign({},base,WR,{dup:[22],defr:0.95,hook:mk((A,B)=>{A.tokens.bounty=1})}),x=>x.dodgeEv==='1'&&x.hits===3],
 ['Guild Member defensor: atacante sin Bounty → sin Esquiva',R4(''),0,false,Object.assign({},base,WR,{dup:[22],defr:0.95}),x=>x.dodgeEv===''&&x.hits===4],
 ['"Bounty" Programming: objetivo Corps con Bounty → Pierce 1 (anula 1 bloqueo)',R4(''),0,false,Object.assign({},base,WR,{aup:[374],defr:0,hook:mk((A,B)=>{B.tokens.bounty=1})}),x=>x.pierce===1],
 ['"Bounty" Programming: objetivo Corps sin Bounty → sin Pierce',R4(''),0,false,Object.assign({},base,WR,{aup:[374],defr:0}),x=>x.pierce===0],
 ['"Bounty" Programming: objetivo Special Forces con Bounty → Suppressive (como el keyword del arma)',R4(''),0,false,Object.assign({},base,{id:214,fac:'Mercenary',aup:[374],defr:0,hook:mk((A,B)=>{B.tokens.bounty=1})}),x=>x.supNow===atk(R4('Suppressive'),0,false,Object.assign({},base,{id:214,fac:'Mercenary',defr:0})).supNow&&x.supNow>atk(R4(''),0,false,Object.assign({},base,{id:214,fac:'Mercenary',defr:0})).supNow],
 ['"Bounty" Programming: Special Forces sin Bounty → sin Suppressive',R4(''),0,false,Object.assign({},base,{id:214,fac:'Mercenary',aup:[374],defr:0}),x=>x.supNow===atk(R4(''),0,false,Object.assign({},base,{id:214,fac:'Mercenary',defr:0})).supNow],
 ['Battlemind: agota y mejora 2 dados (4 blancos con 0.3: surges → 2 negros dan impacto)',['x','2-4','white4','Fixed: Front'],0,false,Object.assign({},base,WR,{nA:4,atkr:0.3,defr:0.95,aup:[126]}),x=>x.hits===2&&/Battlemind":"x"/.test(x.aupx)],
 ['Battlemind: elige no → sin mejora ni agotar',['x','2-4','white4','Fixed: Front'],0,false,Object.assign({},base,WR,{nA:4,atkr:0.3,defr:0.95,aup:[126],ans:{upBM:'no'}}),x=>x.hits===0&&!/Battlemind/.test(x.aupx)],
 ['Frenzied Gunner: dado defensa blanco/blank → +1 dado blanco (extra 0.4 = blanco en blanco)',R4(''),0,false,Object.assign({},base,WR,{nA:6,atkr:[0.95,0,0,0,0,0.4],defr:0.95,aup:[435]}),x=>x.roll===5&&x.hits===4&&x.crits===0],
 ['Frenzied Gunner: bloqueo → +1 dado NEGRO (0.4 = crítico)',R4(''),0,false,Object.assign({},base,WR,{nA:6,atkr:[0.05,0,0,0,0,0.4],defr:0.95,aup:[435]}),x=>x.roll===5&&x.crits===1],
 ['Frenzied Gunner: surge → +1 dado ROJO (0.4 = impacto)',R4(''),0,false,Object.assign({},base,WR,{nA:6,atkr:[0.6,0,0,0,0,0.4],defr:0.95,aup:[435]}),x=>x.roll===5&&x.hits===5],
 ['Frenzied Gunner: ataque melee: no se ofrece (4 dados)',['Blade','melee','red4',''],0,false,Object.assign({},base,WR,{ax:41,nA:4,atkr:0,defr:0.95,aup:[435]}),x=>!x.err&&x.roll===4],
 ['Frenzied Gunner: elige no → 4 dados',R4(''),0,false,Object.assign({},base,WR,{nA:4,atkr:0,defr:0.95,aup:[435],ans:{upFG:'no'}}),x=>x.roll===4],
 ['Sin Frenzied Gunner: 4 dados',R4(''),0,false,Object.assign({},base,WR,{nA:4,atkr:0,defr:0.95}),x=>x.roll===4],
];
let ok=0;for(const c of cases){const x=atk(c[1],c[2],c[3],c[4]);let p=false;try{p=!!c[5](x)}catch(e){p=false}tick('Q');chk(c[0]+' => '+JSON.stringify(x).slice(0,380),p)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===cases.length);
console.log('ORÁCULO 729 (Frenzied Gunner, Battlemind, On the Hunt, Guild Member, "Bounty" Programming): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: Battlemind de un Trooper aliado a Range 1, Battlemind cancelado (annulCheck), tope de LOS (losCap).');
