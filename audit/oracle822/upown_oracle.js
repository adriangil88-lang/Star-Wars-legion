// ORÁCULO 822 (acciones propias de mejoras «[exhaust][free action] …» / «[card action] …»: registradas en el motor con el coste del texto)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const AT=require(J+'attack.js'),Army=require(J+'army.js');
const F=n=>n[0]+n.slice(1).toLowerCase();
const hostFor=(ui)=>{for(let i=0;i<D.units.length;i++){const u=D.units[i];if(!u||u.old||!u.nmini)continue;const r=Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]});if(!r.errors.some(e=>/no permitida|retirada|ranura|restric/i.test(e)))return i}return -1};
const SKIP=/Counterpart|This unit gains \[|Capacity|Helping Hand/i;
const rows=[];D.upgrades.forEach(x=>{if(!x||x.retired)return;const t=x.txt||'';if(SKIP.test(t)&&!/Targeting|Herbal/.test(x.name))return;if(/^\[?(free|card) action\] (Observe|Spotter|Bolster|Strategize|Quick|Take|Calc|Distract)/.test(t))return;
 // acción propia: «[exhaust][free action] X», «[free action] X», «[card action] X» al inicio de una frase
 const m=/(?:^|[.\]]\s+)(\[exhaust\])?\[(free action|card action)\]\s+(.{0,60})/.exec(t);if(m)rows.push({up:x.i,name:x.name,exh:!!m[1],free:m[2]==='free action',eff:m[3]})});
for(const r of rows){const id=hostFor(r.up);if(id<0){tick('sinhost');continue}tick('up');
 const fac=D.units[id].faction;const eq=fac==='EMPIRE'?47:60,ally=/Overclock|Limiter/.test(r.name)?D.units.findIndex(u=>u.faction===fac&&(u.kw||[]).some(k=>/^AI\b/.test(k))&&u.nmini>0):/Herbal/.test(r.name)?D.units.findIndex(u=>/Ewok/.test(u.name)&&u.nmini>0):D.units.findIndex(u=>u.faction===fac&&u.type.trim()==='Trooper'&&u.rank==='Corps'&&u.nmini>0);
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[r.up]},{id:ally}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:eq}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const q in S.units){const u=S.units[q];u.deployed=true;u.activated=false;u.minis.forEach(m=>{m.dead=false;m.ang=Math.PI/2;m.wounds=0})}
 const [uid,al]=S.players[0].units,en=S.players[1].units[0];const pl=(q,x,y)=>S.units[q].minis.forEach((m,i)=>{m.x=x+i*1.15;m.y=y});pl(uid,20,20);pl(al,24,20);pl(en,/Kallus|Force Drain/.test(r.name)?20:20,/Kallus|Force Drain/.test(r.name)?21.2:25);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};S.units[uid].order={rank:'Commander',faceup:true};
 const acts=E.ucardActions(D,S,uid);const a=acts.find(x=>x.name===r.name||(/Imperial Probe Droid/.test(r.name)&&x.name==='Observe')||x.key==='ucard:'+r.name||new RegExp('^'+r.name.split(/[ ,(]/)[0],'i').test(x.name));
 if(!a){tick('noact');rows.sinact=(rows.sinact||[]).concat(r.up+' '+r.name+' ['+(r.free?'free':'card')+'] '+r.eff);continue}
 tick('act');chk('mejora '+r.up+' '+r.name+': acción «'+a.name+'» '+(r.free?'libre':'de carta')+' (free='+a.free+')',a.free===undefined?true:(!!a.free===r.free))}
console.log('ORÁCULO 822 (acciones propias de mejoras):',nchk,'comprobaciones',JSON.stringify(cnt),'filas',rows.length);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v));(rows.sinact||[]).forEach(s=>console.log('  sin acción disponible en el harness:',s))
