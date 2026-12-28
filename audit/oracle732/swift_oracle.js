// ORÁCULO 732 (resolución de Guardian X en el ataque: cancelación, dados, Pierce, Supresión; arnés de 713). Base 713: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));if(o.nosd)DD.units[o.id||47].surge_def=null;DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;DD.units[o.atk||148].atk_surge=o.sa||null;const S=E.newGame(DD,[{faction:o.afac||'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')].concat(o.aup||[])}].concat((o.aal||[]).map(q=>({id:q.id,upgrades:q.up||[]}))),hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47,upgrades:o.dup||[]}].concat((o.dal||[]).map(q=>({id:q.id||47,upgrades:q.up||[]}))),hand:[]}],4);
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
const B0=Object.assign({},base,{defr:0.95,atkr:0,nA:4});
const place=(S,id,x,y)=>{S.units[id].minis.forEach(m=>{m.x=x;m.y=y})};
const RB={id:47,fac:'Rebel'};
const SW=(opt)=>Object.assign({},B0,RB,{dal:[{id:46}],hook:mk((A,B,S)=>{const U=S.units[S.players[1].units[1]];place(S,S.players[1].units[1],opt&&opt.x!==undefined?opt.x:44,opt&&opt.y!==undefined?opt.y:36);if(!(opt&&opt.nocard))S.cmdRound=[{p:1,card:'Swift Protector',swift:true}];if(opt&&opt.dead)U.defeated=true})});
const TERR=(c)=>{return (S)=>{S.terrain=[{id:'T',poly:[[40,25],[44,25],[44,45],[40,45]],h:0.5,type:'area',mv:'open',cover:c}]}};
const PA=(opt)=>Object.assign({},B0,{defr:0.25,aal:[{id:148}],hook:mk((A,B,S)=>{TERR('light')(S);if(!(opt&&opt.nocard))S.players[0].played=237;place(S,S.players[0].units[1],opt&&opt.x!==undefined?opt.x:44,opt&&opt.y!==undefined?opt.y:24)})});
const KR=(withK)=>Object.assign({},base,{atk:182,afac:'Separatist',aup:withK?[450]:[],id:47,fac:'Rebel',nA:99,atkr:0.3,defr:0.3,hook:mk((A,B,S)=>{A.minis[A.minis.length-1].dead=true})});
const W4=['x','2-4','white4','Fixed: Front'];
const cases=[
 ['Swift Protector: pequeño Trooper a Range 1 de Ahsoka con la carta → puede ganar 1 Esquiva (se gasta: 3 impactos)',R4(''),0,false,SW(),x=>!x.err&&x.dodgeEv==='1'&&x.hits===3],
 ['Swift Protector: elige no → sin Esquiva (4 impactos)',R4(''),0,false,Object.assign({},SW(),{ans:{swiftDodge:'no'}}),x=>!x.err&&x.dodgeEv===''&&x.hits===4],
 ['Swift Protector: sin la carta → sin Esquiva',R4(''),0,false,SW({nocard:true}),x=>!x.err&&x.dodgeEv===''&&x.hits===4],
 ['Swift Protector: Ahsoka a más de Range 1 → sin Esquiva',R4(''),0,false,SW({x:60,y:60}),x=>!x.err&&x.dodgeEv===''&&x.hits===4],
 ['Swift Protector: Ahsoka derrotada → sin Esquiva',R4(''),0,false,SW({dead:true}),x=>!x.err&&x.dodgeEv===''&&x.hits===4],
 ['Swift Protector: defensor no pequeño Trooper (ISP vehículo) → sin Esquiva',R4(''),0,false,Object.assign({},SW(),{id:148,fac:'Republic'}),x=>!x.err&&x.dodgeEv===''],
 ['Swift Protector: Ahsoka defiende (no es «otra» unidad) → sin Esquiva',R4(''),0,false,Object.assign({},B0,{id:46,fac:'Rebel',hook:mk((A,B,S)=>{S.cmdRound=[{p:1,card:'Swift Protector',swift:true}]})}),x=>!x.err&&x.dodgeEv===''&&x.hits===4],
 ['Swift Protector: carta jugada por el atacante con SU Ahsoka a Range 1 del defensor → el defensor no gana Esquiva',R4(''),0,false,Object.assign({},B0,RB,{aal:[{id:46}],hook:mk((A,B,S)=>{S.cmdRound=[{p:0,card:'Swift Protector',swift:true}];place(S,S.players[0].units[1],44,36)})}),x=>!x.err&&x.dodgeEv===''&&x.hits===4],
 ['Pincer Attack: LOS del otro vehículo al defensor bloqueada por muro → Cobertura aplica',R4(''),0,false,Object.assign({},PA(),{hook:mk((A,B,S)=>{TERR('light')(S);S.terrain.push({id:'W',poly:[[41,25.5],[46,25.5],[46,26.5],[41,26.5]],h:3,type:'area',mv:'blocked',cover:'none',los:'block'});S.players[0].played=237;place(S,S.players[0].units[1],44,22)})}),x=>!x.err&&x.cover==='light'],
 ['Pincer Attack: control sin carta → Cobertura ligera aplica',R4(''),0,false,PA({nocard:true}),x=>!x.err&&x.cover==='light'],
 ['Pincer Attack: vehículo atacante con otro vehículo aliado a Range 1 con LOS del defensor → sin Cobertura',R4(''),0,false,PA(),x=>!x.err&&x.cover!=='light'&&x.cover!=='heavy'],
 ['Pincer Attack: el otro vehículo aliado a >Range 1 → Cobertura aplica',R4(''),0,false,PA({x:10,y:10}),x=>!x.err&&x.cover==='light'],
 ['Pincer Attack: atacante no vehículo (Stormtroopers) → Cobertura aplica',R4(''),0,false,Object.assign({},PA(),{atk:103,afac:'Empire'}),x=>!x.err&&x.cover==='light'],
 ['Kraken: 1 miniatura derrotada → mejora 1 dado (blanco→negro: surge→impacto): +1 impacto',W4,0,false,KR(true),x=>!x.err&&x.hits===atk(W4,0,false,KR(false)).hits+1],
 ['Kraken: sin la mejora no hay impacto extra (control)',W4,0,false,KR(false),x=>!x.err&&x.hits===atk(W4,0,false,KR(false)).hits],
];
let ok=0;for(const c of cases){const x=atk(c[1],c[2],c[3],c[4]);let p=false;try{p=!!c[5](x)}catch(e){p=false}tick('Q');chk(c[0]+' => '+JSON.stringify(x).slice(0,380),p)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===cases.length);
console.log('ORÁCULO 732 (Swift Protector, Pincer Attack, Kraken): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: Tactical Download (fichas de la carta, Inmovilización), Kraken «una vez por turno», Swift Protector con Guardian 2 de Ahsoka, tope de LOS (losCap).');
