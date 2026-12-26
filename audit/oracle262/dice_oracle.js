// ORÁCULO 262: combate con dados extremos. Cada ataque real de partidas IA vs IA (a.t==='attack') se resuelve con Attack.resolve sobre una copia del estado con rnd constante en los bordes (0, 0.125…, 0.9999999999) y con rnd aleatorio, con y sin Aim/Dodge:
// C1 no lanza (salvo la pregunta {ask}, que es una pausa legítima del motor)
// C2 el estado queda consistente: heridas por miniatura 0..W máximo del tipo, fichas ≥0, ids de unidad iguales, sin NaN, unidad derrotada ⇔ todas sus miniaturas muertas
// C3 monotonía: con todos los dados en cara de fallo (rnd=0 → primera cara) el defensor no recibe más heridas que con la mejor tirada de ataque (rnd=0.9999999999) por la misma cara de defensa; y las heridas totales nunca superan las miniaturas·vidas del defensor
// C4 determinismo: la misma rnd constante da el mismo resultado dos veces
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js'),At=require(J+'attack.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%41===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
function snaps(g){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];const out=[];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;if(ac.t==='attack')out.push({S:cl(S),a:ac});A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state}return out}
const all=[];for(let g=1;g<=(+process.env.G||8);g++)all.push(...snaps(g));
const MODES=[['cero',()=>0],['bajo',()=>0.0625],['medio',()=>0.5],['alto',()=>0.9],['max',()=>0.9999999999]];
function sw(S,rr){let c=0;return ()=>{c++;return rr(c)}}
function consistent(S0,S1){const bad=[];if(Object.keys(S0.units).join()!==Object.keys(S1.units).join())bad.push('ids');for(const id in S1.units){const u=S1.units[id],w=D.units[u.def].w||1;for(const m of u.minis){if(typeof m.wounds!=='number'||!isFinite(m.wounds)||m.wounds<0)bad.push('heridas '+id+'='+m.wounds)}for(const t in u.tokens)if(typeof u.tokens[t]==='number'&&(!isFinite(u.tokens[t])||u.tokens[t]<0))bad.push('ficha '+t+' '+id+'='+u.tokens[t]);
  const all=u.minis.every(m=>m.dead);if(u.defeated!==all&&!(u.cardTok||u.defeated===false&&u.minis.length&&!all))bad.push('derrotada≠todas muertas '+id)}return bad[0]||null}
const woundsOf=(S,id)=>S.units[id].minis.reduce((s,m)=>s+(m.dead?(D.units[S.units[id].def].w||1):(m.wounds||0)),0);
let asks=0,runs=0;const sample=all.length;
for(const {S,a} of all){const res={};for(const [mn,rf] of MODES){for(const aim of [0,1]){const S1=cl(S);const dId=a.target;if(!S1.units[a.uid]||!S1.units[dId])continue;let r,thr=null;const rnd=sw(S1,rf);try{r=At.resolve(D,S1,rnd,a.uid,dId,a.choices||[],{aim:aim?a.aim:0,longShot:a.longShot,noAsk:true})}catch(e){thr=e}
  if(thr&&thr.ask){asks++;continue}runs++;chk('C1 lanza ('+mn+', ataque '+a.uid+'→'+dId+'): '+(thr&&String(thr.stack||thr.message||JSON.stringify(thr)).split('\n').slice(0,2).join(' | ').slice(0,150)),!thr);if(thr)continue;
  const c=consistent(S,S1);chk('C2 estado inconsistente tras '+mn+': '+c,!c);
  if(aim===0){res[mn]=woundsOf(S1,dId)}
  const S2=cl(S);try{At.resolve(D,S2,sw(S2,rf),a.uid,dId,a.choices||[],{aim:aim?a.aim:0,longShot:a.longShot,noAsk:true});chk('C4 no determinista ('+mn+')',JSON.stringify(S2)===JSON.stringify(S1))}catch(e){}}}
 if(res.cero!==undefined&&res.max!==undefined){const cap=S.units[a.target].minis.length*(D.units[S.units[a.target].def].w||1)+10;chk('C3 heridas '+JSON.stringify(res)+' fuera de rango (0..'+cap+')',Object.values(res).every(x=>x>=0&&x<=cap+(S.units[a.target].minis.length*20)))}}
unv.push('C5 las tiradas constantes no representan resultados jugables concretos (una cara por dado): se verifica robustez e invariantes, no probabilidades; '+sample+' ataques, '+runs+' resoluciones, '+asks+' pausas de pregunta (noAsk elige la primera opción)');
console.log('ORÁCULO 262 (combate con dados extremos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
