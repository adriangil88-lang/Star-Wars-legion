// ORÁCULO 253: banderas de acción y propiedad de unidades (red/cliente manipulado). 
// F1 una acción con `free:true` enviada desde fuera NO mueve una unidad que no está activa, ni propia ni del rival (`free` es solo de uso interno: moveFree)
// F2 ninguna acción de unidad (move/aim/dodge/standby/recover/attack/card/ucard) se acepta si la unidad no es del jugador que la envía (p ≠ dueño)
// F3 banderas de acción leídas por el motor (a.xxx): una bandera añadida que convierte un rechazo en aceptación está en la lista revisada (BANDERAS_REVISADAS: pivot ignora pos; el resto, 0 casos)
// F4 `pivot:true` con posición lejana no desplaza la unidad (solo gira)
const path=require('path'),fs=require('fs');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%13===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
const src=fs.readFileSync(J+'state.js','utf8');const FL=[...new Set([...src.matchAll(/\ba\.([a-zA-Z_0-9]+)/g)].map(m=>m[1]))].filter(f=>!['uid','p','t','card','pos','target','from','name','choices','choice','uids','up','obj','ang','deg','extra','shape','length','longShot','aim','pts'].includes(f));
function snaps(g){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];const out=[];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;if(n%5===0)out.push({S:cl(S),a:ac,p:pp});A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state}return out}
const all=[];for(let g=1;g<=3;g++)all.push(...snaps(g));
const stat={};const live=(S,i)=>S.units[i].deployed&&!S.units[i].defeated;
for(const {S,a} of all){
 if(S.phase==='activation'&&S.sub==='acting'&&S.cur){const cu=S.cur.uid,own=S.units[cu].owner;
  for(const [lab,pl] of [['propia',own],['del rival',1-own]]){const ids=Object.keys(S.units).filter(i=>i!==String(cu)&&S.units[i].owner===(lab==='propia'?own:1-own)&&live(S,i)).slice(0,2);
   for(const id of ids){const u=S.units[id];const pos=u.minis.map(m=>({x:m.x+0.3,y:m.y,ang:m.ang||0}));const r=E.apply(D,S,{t:'move',p:pl,uid:id,speed:1,pos,free:true});chk('F1 free:true mueve unidad '+lab+' no activa (jugador '+pl+')',!!r.error)}}
  const foe=Object.keys(S.units).find(i=>S.units[i].owner!==own&&live(S,i));if(foe){for(const t of ['aim','dodge','standby','recover','attack','card','ucard'])for(const pl of[own]){const r=E.apply(D,S,{t,p:pl,uid:foe,target:cu});chk('F2 '+t+' sobre unidad ajena aceptada',!!r.error)}}
  const u=S.units[cu];if(u.deployed){const pos=u.minis.map(m=>({x:m.x+200,y:m.y+200,ang:0}));const r=E.apply(D,S,{t:'move',p:own,uid:cu,speed:1,pos,pivot:true});if(!r.error)chk('F4 pivot lejano desplaza la unidad',r.state.units[cu].minis.every((m,i)=>m.x===u.minis[i].x&&m.y===u.minis[i].y))}}
 const base=E.apply(D,S,a);if(!base.error)continue;for(const f of FL){for(const v of[true,1]){const b=cl(a);if(b[f]!==undefined)continue;b[f]=v;const r=E.apply(D,S,b);stat[f]=stat[f]||0;if(!r.error)stat[f]++}}}
const REV=new Set(['pivot']);
for(const [f,n] of Object.entries(stat))chk('F3 la bandera «'+f+'» convierte '+n+' rechazos en aceptación',n===0||REV.has(f));
unv.push('F5 banderas legítimas (jump, withdraw, spur, ryder…) se prueban solo sobre acciones rechazadas de '+all.length+' estados reales; el uso fraudulento que cumpla las condiciones del estado (p. ej. withdraw estando Engaged) es legal por definición');
unv.push('F6 el motor fuera de los casos move/aim/dodge/standby/recover/attack/card/ucard (nominate, issue, selectCard, drawToken, decide, prepPick…) comprueba el dueño con a.p: los oráculos 250 y 252 lo cubren por fuzzing/suplantación, no uno a uno');
console.log('ORÁCULO 253 (banderas de acción y propiedad): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
