// ORÁCULO 821 (acciones de carta concedidas por mejoras: «[free action] X» vs «[card action] X» → sufijo y coste libre)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const AT=require(J+'attack.js'),Army=require(J+'army.js');
const NAMES=/^(Jump|Observe|Spotter|Bolster|Strategize|Calculate Odds|Quick Thinking|Take Cover|Distract|Master Storyteller)$/;
const G=[];D.upgrades.forEach(x=>{if(!x||x.retired||/would make a Move/.test(x.txt||''))return;for(const g of (x.txt||'').matchAll(/\[(free action|card action)\]\s*(Jump|Observe|Spotter|Bolster|Strategize|Calculate Odds|Quick Thinking|Take Cover|Distract|Master Storyteller)(?: (\d+))?/g))G.push({up:x.i,free:g[1]==='free action',nm:g[2],x:g[3]})});
const F=n=>n[0]+n.slice(1).toLowerCase();
const hostFor=(ui)=>{for(let i=0;i<D.units.length;i++){const u=D.units[i];if(!u||u.old||!u.nmini)continue;const r=Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]});if(!r.errors.some(e=>/no permitida|retirada|ranura|restric/i.test(e)))return i}return -1};
let n=0;const seen=new Set();
for(const g of G){const key=g.up+'|'+g.nm;if(seen.has(key))continue;seen.add(key);const id=hostFor(g.up);if(id<0){tick('sinhost');continue}
 const fac=D.units[id].faction;const eq=fac==='EMPIRE'?47:60,ally=D.units.findIndex(u=>u.faction===fac&&u.type.trim()==='Trooper'&&u.rank==='Corps'&&u.nmini>0);
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[g.up]},{id:ally}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:eq}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const q in S.units){const u=S.units[q];u.deployed=true;u.activated=false;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.wounds=0})}
 const [uid,al]=S.players[0].units,en=S.players[1].units[0];const pl=(q,x,y)=>S.units[q].minis.forEach((m,i)=>{m.x=x+i*1.15;m.y=y});pl(uid,20,20);pl(al,26,20);pl(en,20,26);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};S.units[uid].order={rank:'Commander',faceup:true};
 tick('up');const U=S.units[uid];const ks=AT.ukw(D,U).filter(k=>k.startsWith(g.nm));
 const want=g.nm+(g.x?' '+g.x:'')+(g.free?' (free action)':' (action)');
 chk('mejora '+g.up+' '+D.upgrades[g.up].name+' en '+D.units[id].name+': concede «'+want+'» (tiene: '+ks.join(' | ')+')',ks.some(k=>k===want||(g.nm==='Distract'&&k.replace(/ \(.*\)/,'')==='Distract'&&/free/.test(k)===g.free)));
 if(g.nm!=='Jump'){const acts=E.ucardActions(D,S,uid).filter(a=>a.name===g.nm);tick('act');
  if(acts.length)chk('mejora '+g.up+' '+g.nm+': acción '+(g.free?'libre':'de carta')+' → free='+acts[0].free,!!acts[0].free===g.free);
  else tick('noact')}
 else{tick('jump');const S2=JSON.parse(JSON.stringify(S));const u2=S2.units[uid];const L=0.9;const r=E.apply(D,S2,{t:'move',p:0,uid,speed:1,jump:true,pos:u2.minis.map(m=>({x:m.x,y:m.y+L,ang:m.ang}))});
  if(r&&!r.error)chk('mejora '+g.up+' Jump: coste '+(2-r.state.cur.actions)+' ('+(g.free?'libre':'carta')+')',(2-r.state.cur.actions)===(g.free?0:1));else tick('jumperr')}}
chk('cobertura mejoras',(cnt.up||0)>=15);chk('cobertura acciones',(cnt.act||0)>=10);
console.log('ORÁCULO 821 (acciones de carta concedidas por mejoras):',nchk,'comprobaciones',JSON.stringify(cnt),'patrones',G.length);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v))
