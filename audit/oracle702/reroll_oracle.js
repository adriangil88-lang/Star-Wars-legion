// ORÁCULO 702: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function atk(w,armor,defblock,o){o=o||{};const DD=JSON.parse(JSON.stringify(D));if(o.nosd)DD.units[o.id||47].surge_def=null;DD.upgrades[UP('Twin Missile Pods')].weapons[0]=w;const S=E.newGame(DD,[{faction:'Empire',units:[{id:o.atk||148,upgrades:[UP('Twin Missile Pods')]}],hand:[]},{faction:o.fac||'Rebel',units:[{id:o.id||47,upgrades:o.dup||[]}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach(m=>{m.x=o.ax||30;m.y=30;m.ang=o.aang||0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=o.tang||0});
 {const K=S.units[t].kwTmp=S.units[t].kwTmp||[];if(armor==='')K.push('Armor');else if(typeof armor==='string'){K.push('Armor 1');K.push(armor)}else if(armor)K.push('Armor '+armor)}S.round=1;S.cur={uid:a,actions:2,done:[]};if(o.ans)S.atkAns=new Proxy({},{get:(tg,k)=>{if(typeof k!=='string')return undefined;for(const p in o.ans)if(k.startsWith(p))return o.ans[p];return undefined}});if(o.upx)S.units[t].upx=Object.assign({},o.upx);if(o.moved){S.cur.moved=true;S.cur.fullMove=o.fm!==false}if(o.akw)(S.units[a].kwTmp=S.units[a].kwTmp||[]).push(o.akw);if(o.dodge!==undefined)S.units[t].tokens.dodge=o.dodge;if(o.dkw)(S.units[t].kwTmp=S.units[t].kwTmp||[]).push(o.dkw);if(o.sup)S.units[t].tokens.suppression=o.sup;if(o.aim!==undefined)S.units[a].tokens.aim=o.aim;if(o.sh!==undefined)S.units[t].sh=o.sh;
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName==='Twin Missile Pods');if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 let calls=0;const nA=+/red(\d+)/.exec(w[2])[1];let n=0;const rnd=()=>{calls++;return (n++<nA)?(o.atkr||0):(o.defr!==undefined?o.defr:(defblock?0:0.95))};
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const ar=(r.events||[]).find(e=>e.t==='atkSum');const am=(r.events||[]).find(e=>e.t==='armor');const io=(r.events||[]).find(e=>e.t==='ionShield');return{hits:ar&&ar.hits,crits:ar&&ar.crits,blocks:ar&&ar.blocks,pierce:ar&&ar.pierce,wounds:ar&&ar.wounds,cut:am&&am.cut,ion:io?io.n:0,sh:S.units[t].sh,aim:S.units[a].tokens.aim,defEv:(r.events||[]).filter(e=>e.t==='deflect').length,upx:JSON.stringify(S.units[t].upx||{}),calls,dodgeEv:(r.events||[]).filter(e=>e.t==='dodge').map(e=>e.n+(e.outmaneuver?'o':'')).join(','),dtok:S.units[t].tokens.dodge,jink:S.units[t].tokens.jink,cover:((r.events||[]).find(e=>e.t==='cover')||{}).cover,cc:((r.events||[]).find(e=>e.t==='coverCancel')||{}).n,roll:((r.events||[]).find(e=>e.t==='roll')||{dice:[]}).dice.length}}
const W=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const CL=349,OB=454;
const cases=[
 ['Soresu Mastery y se acepta relanzar: relanza los 6 dados de defensa (18 tiradas)',W(''),0,false,{defr:0.95,dkw:'Soresu Mastery',ans:{soresu:'reroll'}},x=>x.calls===18],
 ['Soresu Mastery sin aceptar: 12 tiradas',W(''),0,false,{defr:0.95,dkw:'Soresu Mastery',ans:{soresu:'no'}},x=>x.calls===12],
 ['Clairvoyance (defensa) usada: relanza todo (18) y queda GASTADA (X)',W(''),0,false,{defr:0.95,dup:[CL],ans:{upClairD:'use'}},x=>x.calls===18&&x.upx==='{"Clairvoyance":"X"}'],
 ['Clairvoyance no usada: 12 y sin marca',W(''),0,false,{defr:0.95,dup:[CL],ans:{upClairD:'no'}},x=>x.calls===12&&x.upx==='{}'],
 ['Clairvoyance ya gastada: no se ofrece (12) aunque se responda usar',W(''),0,false,{defr:0.95,dup:[CL],upx:{Clairvoyance:'X'},ans:{upClairD:'use'}},x=>x.calls===12],
 ['Clairvoyance + Uncanny Luck 2: tras Clairvoyance NO se modifica más (18, no 20)',W(''),0,false,{defr:0.95,dup:[CL],dkw:'Uncanny Luck 2',ans:{upClairD:'use'}},x=>x.calls===18],
 ['Uncanny Luck 2 sin Clairvoyance usada: 14',W(''),0,false,{defr:0.95,dup:[CL],dkw:'Uncanny Luck 2',ans:{upClairD:'no'}},x=>x.calls===14],
 ['Obi-Wan Kenobi (mejora): relanza todos (18) y queda AGOTADA (x, no gastada)',W(''),0,false,{defr:0.95,dup:[OB],ans:{upObi:'reroll'}},x=>x.calls===18&&x.upx==='{"Obi-Wan Kenobi":"x"}'],
 ['Obi-Wan Kenobi: Immune: Pierce → Pierce 2 del arma queda en 0',W('Pierce 2'),0,false,{defr:0.95,dup:[OB],ans:{upObi:'no'}},x=>x.pierce===0&&x.calls===12],
 ['Control: sin Obi-Wan, Pierce 2 del arma se mantiene',W('Pierce 2'),0,false,{defr:0.95},x=>x.pierce===2&&x.calls===12]];
for(const[nm,w,ar,db,o,f] of cases){tick('Q');const x=atk(w,ar,db,o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===10);
console.log('ORÁCULO 702 (Soresu, Clairvoyance, Obi-Wan (relanzar dados de defensa)): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Soresu + Obi-Wan en la misma defensa (el motor permite relanzar dos veces); Soresu solo contra ataques a distancia (melé no probado); Yoda, Hit the Dirt, Dug In.');
