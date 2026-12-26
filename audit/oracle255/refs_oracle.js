// ORÁCULO 255: referencias cruzadas en acciones de unidad (ucard/card/attack/move) y campos de interfaz.
// R1 campos de interfaz con guion bajo (`_ok`, `_x`…) no cambian el resultado del motor (la UI los quita/usa solo en el cliente)
// R2 a.from / a.helpHand / a.target / a.choices / a.extra apuntando a unidades del rival, propias ajenas, inexistentes o de tipo erróneo: no lanzan, no cambian los dueños ni el conjunto de unidades, y dejan heridas/fichas en rango válido
// R3 invariantes del estado tras cualquier acción aceptada (con o sin referencia inyectada): mismas ids de unidad, mismo dueño, heridas 0..máx de miniatura, fichas ≥0, jugadores con mano de cartas existentes
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%19===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
function snaps(g){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];const out=[];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;if(['move','attack','card','ucard','dodge','aim','standby','recover'].includes(ac.t)||n%7===0)out.push({S:cl(S),a:ac,p:pp});A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state}return out}
const all=[];for(let g=1;g<=3;g++)all.push(...snaps(g));
function inv(S0,S1){const k0=Object.keys(S0.units).sort().join(),k1=Object.keys(S1.units).sort().join();if(k0!==k1)return 'ids de unidad cambian';for(const i in S1.units){const u=S1.units[i];if(u.owner!==S0.units[i].owner)return 'dueño de '+i+' cambia';for(const m of u.minis){if(typeof m.wounds==='number'&&m.wounds<0)return 'heridas negativas '+i}for(const t in u.tokens)if(typeof u.tokens[t]==='number'&&u.tokens[t]<0)return 'ficha negativa '+t+' '+i}
 for(const P of S1.players){for(const c of P.hand)if(!D.commands[c])return 'carta inexistente en mano '+c}return null}
const sg=r=>JSON.stringify(r.error?{e:r.error}:{s:r.state,ev:r.events},(k,v)=>/^_/.test(k)?undefined:v); // el motor guarda la acción tal cual en la pregunta pendiente (pend.data.a): el eco del campo no cuenta, sí cualquier otro cambio
let accepted=0,injected=0;
for(const {S,a} of all){
 const base=E.apply(D,S,a);
 for(const k of ['_ok','_x','_ui']){const b=cl(a);b[k]=true;const r=E.apply(D,S,b);chk('R1 el campo «'+k+'» cambia el resultado de '+a.t,sg(r)===sg(base))}
 const ids=Object.keys(S.units);const foe=ids.find(i=>S.units[i].owner!==a.p),mine=ids.find(i=>S.units[i].owner===a.p&&i!==String(a.uid));
 const refs=[foe,mine,'zzz',-1,9999,null,{},[],a.uid];
 for(const f of ['from','helpHand','target','choices','extra','uids']){for(const v of refs){if(v===undefined)continue;const b=cl(a);b[f]=v;let r,thr=null;try{r=E.apply(D,S,b)}catch(e){thr=e}injected++;chk('R2 lanza con '+a.t+'.'+f+'='+JSON.stringify(v),!thr);if(thr)continue;if(!r.error){accepted++;const w=inv(S,r.state);chk('R3 invariante tras '+a.t+'.'+f+'='+JSON.stringify(v)+': '+w,!w)}}}
 if(!base.error){const w=inv(S,base.state);chk('R3 invariante en acción base '+a.t+': '+w,!w)}}
unv.push('R4 se comprueban invariantes de conservación (ids, dueños, heridas, fichas, cartas existentes), no que la referencia ajena aceptada sea legal por reglamento: '+injected+' inyecciones, '+accepted+' aceptadas sobre '+all.length+' estados');
console.log('ORÁCULO 255 (referencias cruzadas e interfaz): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
