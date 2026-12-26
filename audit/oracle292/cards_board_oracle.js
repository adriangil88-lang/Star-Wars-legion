// ORÁCULO 292: lógica pura de js/cards.js y js/board.js frente a data.battle y geometría
// P1 ADV (Ventajas) = nombres de cartas «condition» del modo standard; la facción exigida por el texto «[X] Only» = ADV[name]; advAllowed para 5 facciones × todas las cartas coincide con el texto (Mercenarios solo las genéricas) · P2 SECONDARIES = cartas «objective» del modo standard (+ 4 sólo-Recon tratadas aparte) · P3 formation: todas las unidades del juego (1..12 miniaturas): el líder en el centro, distancia mínima entre miniaturas ≥ diámetro de la peana (sin solaparse), todas dentro del radio de anillos esperado, ang conservado, miniaturas muertas apiladas sin romper el resto · P4 board.candidates: punto sobre la peana → unidad; a tol+0.05 → nada; a tol−0.05 del borde → unidad; unidades derrotadas/no desplegadas/ filtradas se ignoran · P5 gapUnitTo = 0 dentro de la peana y crece con la distancia
const path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%53===0)ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json'),C=require(R0+'js/cards.js'),B=require(R0+'js/board.js'),Geo=require(R0+'js/geometry.js');
// P1
const cond=D.battle.filter(b=>b.kind==='condition'&&b.mode==='standard'),condNames=cond.map(b=>b.name);
chk('P1a ADV tiene las mismas cartas que las condition standard ('+Object.keys(C.ADV).length+'/'+condNames.length+')',condNames.length===Object.keys(C.ADV).length&&condNames.every(n=>n in C.ADV));
const TXT={'Republic':'GAR','Separatist Alliance':'CIS','Galactic Empire':'EMPIRE','Rebel Alliance':'REBEL'};
const FACS=['EMPIRE','REBEL','REPUBLIC','SEPARATIST','MERCENARY'];
for(const b of cond){const m=/Special Rules: \[([^\]]+)\] Only/.exec(b.txt||'');const need=m?TXT[m[1]]:null;if(m)chk('P1b '+b.name+' facción del texto «'+m[1]+'» conocida',!!TXT[m[1]]);
 chk('P1c '+b.name+' ADV = '+need+' (data: '+C.ADV[b.name]+')',C.ADV[b.name]===need);
 for(const f of FACS){const exp=need===null?true:C.FAC[f]===need;chk('P1d advAllowed('+b.name+','+f+') = '+exp,C.advAllowed(b.name,f)===exp);chk('P1e advAllowed minúsculas '+f.toLowerCase(),C.advAllowed(b.name,f.toLowerCase())===exp)}}
chk('P1f ninguna ventaja específica para Mercenarios',cond.every(b=>!/\[Mercenary/.test(b.txt||'')));
// P2
const obj=D.battle.filter(b=>b.kind==='objective');const objStd=obj.filter(b=>b.mode==='standard').map(b=>b.name);
chk('P2a SECONDARIES ⊆ objective ('+C.SECONDARIES.filter(n=>!obj.some(b=>b.name===n)).join(',')+')',C.SECONDARIES.every(n=>obj.some(b=>b.name===n)));
chk('P2b sin duplicados en SECONDARIES',new Set(C.SECONDARIES).size===C.SECONDARIES.length);
chk('P2c cada objective standard está en SECONDARIES o es principal ('+objStd.filter(n=>!C.SECONDARIES.includes(n)).join(',')+')',objStd.every(n=>C.SECONDARIES.includes(n)));
const notSec=objStd.filter(n=>!C.SECONDARIES.includes(n));if(notSec.length)unv.push('Objetivos «standard» fuera de SECONDARIES: '+notSec.join(', '));
// P3
let formUnits=0;
for(const [id,def] of Object.entries(D.units)){if(!def||!def.name||def.dup_of!=null)continue;let key;try{key=Geo.baseKey(def)}catch(e){continue}const sh=Geo.baseShape(key,0,0,0);const r=(sh.r||1.2)+0.12;formUnits++;
 for(const n of [1,2,5,7,12]){const u={def:id,minis:Array.from({length:n},()=>({x:null,y:null,dead:false}))};const f=C.formation(D,u,20,15,0.7);
  chk('P3a '+def.name+' n='+n+' devuelve '+n+' posiciones',f.length===n);chk('P3b '+def.name+' líder en el centro',f[0].x===20&&f[0].y===15);chk('P3c '+def.name+' ang conservado',f.every(p=>p.ang===0.7));
  let mind=1e9,maxd=0;for(let i=0;i<n;i++){maxd=Math.max(maxd,Math.hypot(f[i].x-20,f[i].y-15));for(let j=i+1;j<n;j++)mind=Math.min(mind,Math.hypot(f[i].x-f[j].x,f[i].y-f[j].y))}
  if(n>1)chk('P3d '+def.name+' n='+n+' sin solapar (mín '+mind.toFixed(2)+' ≥ '+(2*r-0.2).toFixed(2)+')',mind>=2*r-0.2);chk('P3e '+def.name+' n='+n+' todas dentro de '+(2*r*Math.ceil((n-1)/6)+0.01).toFixed(2)+'"',maxd<=2*r*Math.ceil(Math.max(0,n-1)/6)+0.01)}
 const u2={def:id,minis:[{dead:false},{dead:true},{dead:false},{dead:false}]};const f2=C.formation(D,u2,5,5,0);chk('P3f '+def.name+' miniatura muerta apilada en el centro y las vivas siguen sin solaparse',f2[1].x===5&&f2[1].y===5&&Math.hypot(f2[0].x-f2[2].x,f2[0].y-f2[2].y)>=2*r-0.2)}
chk('P3g unidades probadas ('+formUnits+')',formUnits>=100);
// P4/P5
const uid=Object.keys(D.units).find(id=>D.units[id].name&&D.units[id].dup_of==null&&D.units[id].rank==='Corps');const def=D.units[uid];const key=Geo.baseKey(def);const sh=Geo.baseShape(key,10,10,0);
const S={units:{a:{def:uid,deployed:true,defeated:false,minis:[{x:10,y:10,ang:0,dead:false}]},b:{def:uid,deployed:true,defeated:true,minis:[{x:30,y:30,ang:0,dead:false}]},c:{def:uid,deployed:false,defeated:false,minis:[{x:20,y:20,ang:0,dead:false}]},d:{def:uid,deployed:true,defeated:false,minis:[{x:40,y:10,ang:0,dead:true},{x:null,y:null,ang:0,dead:false}]}}};
chk('P4a punto sobre la miniatura → a',B.candidates(D,S,10,10).join()==='a');chk('P4b punto lejano → ninguna',B.candidates(D,S,60,5).length===0);
chk('P4c derrotada, no desplegada y miniaturas muertas/sin posición se ignoran',B.candidates(D,S,30,30).length===0&&B.candidates(D,S,20,20).length===0&&B.candidates(D,S,40,10).length===0);
chk('P4d filtro excluye',B.candidates(D,S,10,10,u=>false).length===0&&B.candidates(D,S,10,10,u=>true).join()==='a');
if(sh.t==='c'){const r=sh.r;chk('P4e borde: a r+tol−0.05 sí ('+r+')',B.candidates(D,S,10+r+0.35,10).join()==='a');chk('P4f borde: a r+tol+0.05 no',B.candidates(D,S,10+r+0.45,10).length===0);chk('P4g tol personalizado 1.0',B.candidates(D,S,10+r+0.95,10,null,1.0).join()==='a'&&B.candidates(D,S,10+r+1.05,10,null,1.0).length===0)}else unv.push('Unidad de prueba con base no circular: no se probó el borde exacto (tolerancia) de board.candidates');
const g0=C.gapUnitTo(D,S.units.a,10,10),g1=C.gapUnitTo(D,S.units.a,15,10),g2=C.gapUnitTo(D,S.units.a,25,10);chk('P5a gap dentro de la peana ≤ 0 ('+g0+')',g0<=0);chk('P5b gap crece con la distancia ('+g1.toFixed(2)+'<'+g2.toFixed(2)+')',g1<g2&&g1>0);chk('P5c unidad sin miniaturas vivas: 1e9',C.gapUnitTo(D,S.units.d,0,0)===1e9||C.gapUnitTo(D,S.units.d,0,0)>1e6);
unv.push('board.js dibuja en canvas/pointer events (zoom, arrastre, toques): solo se verifican candidates() y la lógica pura; el dibujo no se ejecuta');
unv.push('Las cartas de misión con elección del jugador (S.pend) se verifican en los oráculos de misión/ventajas (22 y siguientes)');
console.log('ORÁCULO 292 (cards.js / board.js lógica pura): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
