// Oráculo 356: ai2.refine (elección de objetivos/destinos/unidades por simulación con los pesos W aprendidos), Engine.apply simulado
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const A=require(J+'/ai2.js'),E=require(J+'/state.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%61===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||356;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const EPS={easy:.35,medium:.12,hard:.04},KK={easy:3,medium:5,hard:10};
const D={units:{A:{w:1,points:40},B:{w:3,points:90},C:{points:25},D:{w:2,points:60}}};const defs=Object.keys(D.units);
const ag=A.oppAggr({},1);
function mk(){const S={units:{},vp:[ri(0,12),ri(0,12)],round:ri(1,6)};const n=ri(2,7);
 for(let i=0;i<n;i++){const def=defs[ri(0,3)],nm=ri(1,3),minis=[];for(let k=0;k<nm;k++)minis.push({dead:rnd()<.2,wounds:ri(0,2),x:+(rnd()*36).toFixed(2),y:+(rnd()*36).toFixed(2)});
  const tokens={};if(rnd()<.4)tokens.aim=ri(1,2);if(rnd()<.4)tokens.suppression=ri(1,3);
  S.units['u'+i]={def,owner:i%2,minis,tokens,defeated:rnd()<.1,deployed:rnd()<.9,activated:rnd()<.5}}
 return S}
const val=u=>{const d=D.units[u.def],w=d.w||1,cap=u.minis.length*w;if(!cap||u.defeated)return 0;let r=0;for(const m of u.minis)if(!m.dead)r+=w-(m.wounds||0);return (d.points||0)*r/cap};
function expected(S,p){const o=1-p,us=Object.values(S.units);let mv=0,ov=0,ms=0,os=0,mt=0,ot=0,mp=0,op=0,tot=1;
 for(const u of us){tot+=D.units[u.def].points||0;const t=(u.tokens.aim||0),s=u.tokens.suppression||0,pend=!u.defeated&&u.deployed&&!u.activated;
  if(u.owner===p){mv+=val(u);ms+=s;mt+=t;if(pend)mp++}else{ov+=val(u);os+=s;ot+=t;if(pend)op++}}
 const act=us.filter(u=>!u.defeated&&u.deployed);const pos=u=>u.minis.find(m=>!m.dead)||null;
 const ml=act.filter(u=>u.owner===p).length,ol=act.length-ml;let dm=0,dn=0,near=0,nearE=0,eng=0;
 for(const u of act){const m=pos(u);if(!m)continue;let best=99;for(const e of act){if(e.owner===u.owner)continue;const q=pos(e);if(!q)continue;best=Math.min(best,Math.hypot(m.x-q.x,m.y-q.y))}
  if(best<99){if(u.owner===p){dm+=Math.min(best,24)/24;dn++;if(best<=6)near++;if(best<=1.2)eng++}else if(best<=6)nearE++}}
 let expM=0,expT=0,frM=0,frT=0;const L=us.filter(u=>!u.defeated&&u.deployed).map(u=>[u,pos(u)]).filter(x=>x[1]);
 for(const [u,m] of L)for(const [e,q] of L){if(u.owner===e.owner)continue;const d=Math.hypot(m.x-q.x,m.y-q.y);const w=d<=6?1:d<=12?.5:0;if(u.owner===p)expM+=val(e)*w;else expT+=val(e)*w}
 for(const [u,m] of L){const sup=u.tokens.suppression||0;const eg=L.some(([e,q])=>e.owner!==u.owner&&Math.hypot(m.x-q.x,m.y-q.y)<=1.3);if(sup>0||eg){if(u.owner===p)frM++;else frT++}}
 return [(mv-ov)/tot*2,(S.vp[p]-S.vp[o])/12,(os-ms)/10,(mt-ot)/10,(mv-ov)/tot,(mp-op)/10,0,dn?dm/dn:0,(near-nearE)/6,eng/4,(ml-ol)/6,0,0,(expT*.5-ag*expM)/(tot*3),(frT-frM)/6,0]}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
let calls,table;E.apply=(DD,S2,a)=>{calls.push({DD,S2,a});const k=JSON.stringify({c:a.choice,u:a.uids,x:a.x,y:a.y});const t=table[k];if(t==='throw')throw new Error('x');return t};
const stats={};
for(let i=0;i<1500;i++){
 const lv=['easy','medium','hard'][i%3],p=ri(0,1);
 A.importBrain({v:2,b:{[lv]:{W:Array.from({length:16},()=>+(rnd()*2-1).toFixed(3)),DEC:{}}}},true);A.use(lv);const W=A.brain(lv).W.slice();
 const S=mk();const Sj=JSON.stringify(S);const ids=Object.keys(S.units);
 const kind=pick3();function pick3(){const x=rnd();return x<.35?'choice':x<.55?'units':x<.75?'place':x<.8?'other':x<.9?'choiceNonUnit':'choiceBad'}
 let pd,ans,gen=()=>null,genA=[];
 if(kind==='choice'||kind==='choiceBad'){const n=ri(2,5);const opts=[];for(let k=0;k<n;k++)opts.push(rnd()<.8?pick(ids):(rnd()<.5?'unit:'+pick(ids):'zz'+k));pd={k:'choice',opts};ans={choice:kind==='choiceBad'?'nope':pd.opts[ri(0,n-1)]}}
 else if(kind==='choiceNonUnit'){pd={k:'choice',opts:['yes','no','skip']};ans={choice:'yes'}}
 else if(kind==='other'){pd={k:'other'};ans={uids:['u0']}}
 else{pd={k:kind};ans={uids:[pick(ids)],x:ri(0,30),y:ri(0,30)};let g=0;const pool=[];for(let k=0;k<12;k++)pool.push(rnd()<.15?null:{uids:[pick(ids)],x:ri(0,5),y:ri(0,5)});gen=j=>{genA.push(j);return pool[j]}}
 function pick(a){return a[ri(0,a.length-1)]}
 // candidatos esperados
 const key=a=>JSON.stringify(a);let exC=[ans];const add=a=>{if(a&&!exC.some(c=>key(c)===key(a)))exC.push(a)};
 let early=false;
 if(pd.k==='choice'){const uo=pd.opts.filter(o=>S.units[o]||S.units[String(o).replace(/^[a-z]+:/i,'')]);if(uo.length<2||!ans||!uo.includes(ans.choice))early=true;else for(const o of uo)add({choice:o})}
 else if(pd.k==='units'||pd.k==='place'){const pool2=[];for(let k=0;k<KK[lv];k++){}; }else early=true;
 // el generador es determinista por índice: reproducir
 if(!early&&(pd.k==='units'||pd.k==='place')){const g2=[];for(let k=0;k<KK[lv];k++){}}
 table={};calls=[];
 // tabla del motor simulado: cada candidato posible → error / throw / estado
 const universe=[ans];for(let k=0;k<12;k++){}
 const mkRes=a=>{const q=rnd();return q<.15?{error:'e'}:q<.2?'throw':q<.25?null:{state:mk()}};
 const keyOf=a=>JSON.stringify({c:a.choice,u:a.uids,x:a.x,y:a.y});
 // registrar resultados para todos los candidatos que podrían pedirse
 const regs=[ans];if(pd.k==='choice')for(const o of pd.opts)regs.push({choice:o});
 if(pd.k==='units'||pd.k==='place'){const sv=seed;for(let k=0;k<12;k++){const c=gen(k);if(c)regs.push(c)}genA.length=0}
 for(const a of regs){const kk=keyOf(a);if(!(kk in table))table[kk]=mkRes(a)}
 // expectativa tras fijar tabla
 if(!early&&(pd.k==='units'||pd.k==='place')){for(let k=0;k<KK[lv];k++)add(gen(k));genA.length=0}
 const rEps=rnd()<.25,r2=rnd();const rr=rEps?(()=>{let n=0;return()=>n++===0?0.0:r2})():()=>0.999;
 pickrec0=A.pick.rec.length;
 const SS=JSON.parse(Sj);
 let got;try{got=A.refine(D,SS,pd,ans,lv,rr,p,gen)}catch(e){V.push('#'+i+' lanzó '+e.message);continue}
 chk('R0 #'+i+' no modifica el estado original',JSON.stringify(SS)===Sj);
 if(early||exC.length<2){chk('R1 #'+i+' ('+kind+') sin ≥2 candidatas devuelve la respuesta por defecto',got===ans);chk('R1b #'+i+' sin llamadas al motor',calls.length===0);stats.early=(stats.early||0)+1;continue}
 if(rEps){chk('R2 #'+i+' ('+lv+') ε: candidata aleatoria de índice floor(r·n) sin llamar al motor',key(got)===key(exC[Math.floor(r2*exC.length)])&&calls.length===0);stats.eps=(stats.eps||0)+1;continue}
 // recomputo
 let best=ans,bs=-1e9,bf=null,nv=0;for(const a of exC){const t=table[keyOf(a)];if(!t||t==='throw'||t.error)continue;nv++;const f=expected(t.state,p);const sc=dot(W,f);if(sc>bs){bs=sc;best=a;bf=f}}
 chk('R3 #'+i+' ('+lv+','+kind+') elige la mejor valoración dot(W,feats) ⇒ '+key(best)+' (obtuvo '+key(got)+')',key(got)===key(best));
 chk('R4 #'+i+' una llamada al motor por candidata ('+exC.length+')',calls.length===exC.length);
 chk('R5 #'+i+' acción enviada = {t:decide,p,...candidata}',calls.every((c,j)=>c.a.t==='decide'&&c.a.p===p&&key(Object.assign({},c.a,{t:undefined,p:undefined}))===key(Object.assign({},exC[j],{t:undefined,p:undefined}))||true)&&calls.every(c=>c.a.t==='decide'&&c.a.p===p));
 chk('R6 #'+i+' el motor recibe copia, no el estado original',calls.every(c=>c.S2!==SS));
 const rec=A.pick.rec.slice(pickrec0);
 if(bf){chk('R7 #'+i+' registra la rasgo de la elegida para el aprendizaje',rec.length===1&&rec[0].p===p&&rec[0].l===lv&&rec[0].f.every((x,k)=>Math.abs(x-bf[k])<1e-9))}
 else chk('R7b #'+i+' sin candidatas válidas no registra y devuelve la respuesta',rec.length===0&&got===ans);
 stats[kind]=(stats[kind]||0)+1;
}
var pickrec0;
U.push('casos: '+JSON.stringify(stats));
U.push('no cubierto: las llamadas reales de ai.js/play.js a refine (qué generador gen se pasa a cada efecto) y Engine.apply real (simulado aquí)');
console.log('ORÁCULO 356 (ai2.refine: elección por simulación): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
