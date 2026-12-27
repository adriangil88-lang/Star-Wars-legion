// ORÁCULO 454: ASIGNACIÓN DE HERIDAS (reglamento p.35): «el jugador elige una miniatura y le asigna Heridas hasta derrotarla; el líder de la unidad (miniatura 0) NO puede recibir Heridas salvo que sea la única; la miniatura Herida con más fichas debe elegirse antes que cualquier otra y recibir Heridas hasta ser derrotada».
//  Unidades normales (≥2 miniaturas, umbral único = 'w' del dato, sin Counterpart/mejoras de miniatura). Se aplican Heridas de 1 en 1 con elecciones aleatorias entre las opciones que ofrece el motor.
//  H1 el líder (minis[0] vivo) no recibe Heridas mientras queden otras miniaturas vivas; H2 como máximo 1 miniatura «parcialmente herida» (0<heridas<umbral) en todo momento y recibe todas las Heridas siguientes hasta morir; H3 Heridas totales = min(n, suma de umbrales) y nº de muertas = floor-compatible;
//  H4 la unidad se derrota exactamente cuando todas las miniaturas caen; H5 una miniatura muerta no recibe más Heridas; H6 las opciones ofrecidas ⊆ miniaturas vivas.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%211===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const _seen={};const U0=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of&&!_seen[u.name]&&(_seen[u.name]=1)&&(u.nmini||1)>=2&&(u.nmini||1)<=8&&typeof u.w==='number'&&!(u.kw||[]).some(k=>/Counterpart|Mixed|Focused/.test(k))).slice(0,40);
let tested=0,steps=0,dead=0;
for(const [u,idx] of U0)for(let sd=1;sd<=3;sd++){
 const S=E.newGame(D,[{faction:/^(REBEL|EMPIRE|REPUBLIC|SEPARATIST)$/i.test(u.faction)?String(u.faction)[0]+String(u.faction).slice(1).toLowerCase():'Rebel',units:[{id:idx}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(x=>x.name==='Stormtroopers'&&x.img&&!x.dup_of)}],hand:[]}],sd,{mission:true});
 const id=S.players[0].units[0],U=S.units[id];if(U.minis.length!==(u.nmini||1)||(U.upgrades||[]).length)continue;const thr=u.w;const rnd=rndf(sd*977+idx);
 if(U.minis.some((m,i)=>At.wThr(D,U,i)!==thr))continue;tested++;const n=U.minis.length;let applied=0;const ev=[];const T=u.name+' s'+sd;
 for(let w=1;w<=n*thr+2;w++){const wasDead=U.minis.map(m=>!!m.dead),wasW=U.minis.map(m=>m.wounds||0);const wasLeaderAlive=!U.minis[0].dead;const partial0=U.minis.map((m,i)=>(!m.dead&&(m.wounds||0)>0)?i:-1).filter(i=>i>=0);
  let offered=null;const ask=(key,opts)=>{offered=opts.map(Number);return opts[Math.floor(rnd()*opts.length)]};
  if(U.defeated)break;const liveN=U.minis.filter(m=>!m.dead).length;At.woundUnit(D,U,1,ev,id,ask,'x');steps++;applied++;
  const changed=U.minis.map((m,i)=>(m.wounds||0)!==wasW[i]||(!!m.dead)!==wasDead[i]?i:-1).filter(i=>i>=0);
  chk(T+' w'+w+': solo una miniatura cambia ('+changed.join(',')+')',changed.length<=1);
  if(changed.length===1){const i=changed[0];chk(T+' w'+w+': la miniatura '+i+' no estaba muerta',!wasDead[i]);
   if(liveN>1&&wasLeaderAlive)chk(T+' w'+w+': el líder no recibe Heridas con '+liveN+' miniaturas vivas (recibió '+i+')',i!==0);
   if(partial0.length)chk(T+' w'+w+': continúa con la herida parcial ('+partial0[0]+' vs '+i+')',i===partial0[0]);
   if(offered)chk(T+' w'+w+': elegida '+i+' ∈ opciones ['+offered.join(',')+']',offered.includes(i)&&offered.every(o=>!wasDead[o]))}
  const parts=U.minis.filter(m=>!m.dead&&(m.wounds||0)>0&&(m.wounds||0)<thr).length;chk(T+' w'+w+': ≤1 miniatura parcialmente herida ('+parts+')',parts<=1)}
 const tot=U.minis.reduce((s,m)=>s+(m.wounds||0),0);chk(T+': Heridas totales '+tot+' = min(aplicadas,'+n*thr+')',tot===Math.min(applied,n*thr));
 chk(T+': derrotada si y solo si cayeron todas ('+!!U.defeated+')',!!U.defeated===U.minis.every(m=>m.dead));chk(T+': derrotada tras '+n*thr+' Heridas',!!U.defeated);dead+=U.minis.filter(m=>m.dead).length}
chk('cobertura ('+tested+' unidades, '+steps+' pasos, '+dead+' bajas)',tested>=40&&steps>=300);
console.log('ORÁCULO 454 (asignación de Heridas) : '+N+' comprobaciones, '+tested+' unidades');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (unidades con Counterpart/Mixed/Focused on the Kill y umbrales distintos por miniatura excluidas; Heridas por Ranged con LOS parcial no probadas; Heridas simultáneas n>1 en una sola llamada no probadas)');
