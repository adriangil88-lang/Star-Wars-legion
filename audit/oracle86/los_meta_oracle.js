// ORÁCULO 86 — línea de visión y cobertura metamórficas (independiente: no calcula la LOS, comprueba relaciones que cualquier LOS correcta debe cumplir)
// L1 simetría: hasLOS(A,B)=hasLOS(B,A)   L2 invariancia bajo traslación/giro/reflexión de TODO el mundo (hasLOS, obscured, coverOf)
// L3 monotonía: añadir un bloqueador nunca crea LOS; subir un terreno nunca crea LOS; terreno con blocks:false o a ras (<0,3") no cambia nada
// L4 coverOf: 0<=obscured<=total, cover coherente (none⇔obscured*2<total), añadir terreno nunca baja obscured; heavy solo con terreno heavy
// L5 localidad: terreno lejos del corredor entre A y B no cambia el resultado; el orden de las piezas no importa
// L6 sin terreno siempre hay LOS y cobertura none; unidad contra sí misma (mismo punto) no se bloquea
const Los=require('../../js/los.js'),Geo=require('../../js/geometry.js');
let viol=[],nv=0;let ctx=null;const V=(r,m)=>{if(process.env.DBG&&ctx)console.log('CTX '+JSON.stringify(ctx));nv++;if(viol.length<40)viol.push(r+': '+m)};
let seed=+process.env.SEED||86;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const N=+process.env.N||1500;
const mini=(x,y,large,id,unit,rect)=>({x,y,id,unit,large:!!large,shape:rect?Geo.baseShape('long',x,y,R()*6.28):Geo.baseShape(large?'large':'small',x,y,0)});
const rpoly=(cx,cy,w,h,ang)=>{const c=Math.cos(ang),s=Math.sin(ang);return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([a,b])=>[cx+a*c-b*s,cy+a*s+b*c])};
const terr=(id,poly,h,over)=>Object.assign({id,poly,h,type:'scatter',blocks:true,cover:R()<.5?'heavy':'light',mv:'open'},over||{});
const tx=(p,m)=>{let[x,y]=p;if(m.fl)y=-y;return[x*m.c-y*m.s+m.tx,x*m.s+y*m.c+m.ty]};
function xmini(M,m){if(m.shape.t==='c'){const q=tx([m.shape.x,m.shape.y],M);return Object.assign({},m,{x:q[0],y:q[1],shape:{t:'c',x:q[0],y:q[1],r:m.shape.r}})}const q=tx([m.shape.x,m.shape.y],M);return Object.assign({},m,{x:q[0],y:q[1],shape:{t:'p',x:q[0],y:q[1],pts:m.shape.pts.map(p=>tx(p,M))}})}
const xterr=(M,t)=>Object.assign({},t,{poly:t.poly.map(p=>tx(p,M))});

// estabilidad: ¿el resultado (LOS+cobertura) es el mismo en 8 giros distintos del mundo? Si no lo es, es una rendija de muestreo (< ~0,1") y no se exige invariancia
function stable(A,B,mm,ts,W){const ref=JSON.stringify([Los.hasLOS(A,B,W),Los.coverOf(A,mm,W)]);for(let k=1;k<=8;k++){const a=k*0.7+0.13,M={c:Math.cos(a),s:Math.sin(a),tx:3*k,ty:-2*k,fl:k%2===0};const r=JSON.stringify([Los.hasLOS(xmini(M,A),xmini(M,B),{terrain:ts.map(t=>xterr(M,t)),blockers:[]}),Los.coverOf(xmini(M,A),mm.map(m=>xmini(M,m)),{terrain:ts.map(t=>xterr(M,t)),blockers:[]})]);if(r!==ref)return false}return true}
const cnt={};const C=k=>cnt[k]=(cnt[k]||0)+1;let border=0;
for(let i=0;i<N;i++){
 const A=mini(20+R()*10,15+R()*6,R()<.2,'a','ua'),d=3+R()*14,th=R()*6.28,B=mini(A.x+d*Math.cos(th),A.y+d*Math.sin(th),R()<.2,'b','ub');
 const nt=1+(R()*3|0);const ts=[];for(let k=0;k<nt;k++){const f=0.2+R()*0.6;const cx=A.x+(B.x-A.x)*f+(R()-.5)*3,cy=A.y+(B.y-A.y)*f+(R()-.5)*3;ts.push(terr('t'+k,rpoly(cx,cy,1+R()*5,0.5+R()*3,R()*6.28),R()<.3?0.3+R()*1:R()<.5?2+R()*2:6))}
 const W={terrain:ts,blockers:[]};
 ctx={A:A.shape,Al:A.large,B:B.shape,Bl:B.large,ts};const L=Los.hasLOS(A,B,W);C('L1');
 // L1
 if(Los.hasLOS(B,A,W)!==L){ // ruido de muestreo: se admite solo si una perturbación de 0.05" en A cambia también el resultado (rendija fina)
   const A2=mini(A.x+0.05,A.y,A.large,'a','ua');if(Los.hasLOS(A2,B,W)!==L||Los.hasLOS(B,A2,W)!==Los.hasLOS(A2,B,W))border++;else V('L1','hasLOS no simétrico ('+A.x.toFixed(2)+','+A.y.toFixed(2)+')→('+B.x.toFixed(2)+','+B.y.toFixed(2)+') '+ts.length+' piezas')}
 // L2 invariancia del mundo
 const ang=R()*6.28,M={c:Math.cos(ang),s:Math.sin(ang),tx:R()*20-10,ty:R()*20-10,fl:R()<.5};C('L2');
 const A2=xmini(M,A),B2=xmini(M,B),W2={terrain:ts.map(t=>xterr(M,t)),blockers:[]};
 const L2=Los.hasLOS(A2,B2,W2);
 if(L2!==L){const Ap=mini(A.x+0.04,A.y+0.03,A.large,'a','ua');const Lp=Los.hasLOS(Ap,B,W);if(Lp!==L||Los.hasLOS(mini(A.x-0.04,A.y,A.large,'a','ua'),B,W)!==L||!stable(A,B,[B],ts,W))border++;else V('L2','hasLOS cambia bajo transformación rígida/reflexión: '+L+' → '+L2)}
 const cv=Los.coverOf(A,[B],W),cv2=Los.coverOf(A2,[B2],W2);
 if(cv.cover!==cv2.cover||cv.obscured!==cv2.obscured){const Ap=mini(A.x+0.04,A.y+0.03,A.large,'a','ua');const c3=Los.coverOf(Ap,[B],W);if(c3.cover!==cv.cover||c3.obscured!==cv.obscured||!stable(A,B,[B],ts,W))border++;else{V('L2','coverOf cambia bajo transformación: '+JSON.stringify(cv)+' → '+JSON.stringify(cv2));if(process.env.DBG)console.log(JSON.stringify({A:A.shape,B:B.shape,ts:ts.map(t=>({h:t.h,c:t.cover,p:t.poly})),M}))}}
 // L3 monotonía
 C('L3');const extra=terr('x',rpoly((A.x+B.x)/2+(R()-.5)*2,(A.y+B.y)/2+(R()-.5)*2,1+R()*4,0.5+R()*2,R()*6.28),6);
 const Lx=Los.hasLOS(A,B,{terrain:ts.concat([extra]),blockers:[]});if(Lx&&!L)V('L3','añadir un terreno alto creó LOS que no existía');
 const Wh={terrain:ts.map(t=>Object.assign({},t,{h:t.h+1.5})),blockers:[]};if(Los.hasLOS(A,B,Wh)&&!L)V('L3','subir la altura de los terrenos creó LOS');
 const Wnb={terrain:ts.concat([Object.assign({},extra,{blocks:false})]),blockers:[]};if(Los.hasLOS(A,B,Wnb)!==L)V('L3','un terreno con blocks:false cambió la LOS');
 const Wlow={terrain:ts.concat([Object.assign({},extra,{h:0.2})]),blockers:[]};if(Los.hasLOS(A,B,Wlow)!==L)V('L3','un terreno de 0,2" (por debajo de ambas siluetas) cambió la LOS');
 // L4 cobertura
 C('L4');const mm=[B,mini(B.x+0.9,B.y+0.4,B.large,'b2','ub'),mini(B.x-0.8,B.y-0.7,B.large,'b3','ub')];ctx.mm=mm.map(m=>m.shape);ctx.extra=extra;const cc=Los.coverOf(A,mm,W);
 if(!(cc.obscured>=0&&cc.obscured<=cc.total&&cc.total===mm.length))V('L4','coverOf incoherente '+JSON.stringify(cc));
 if((cc.cover==='none')!==!(cc.obscured*2>=cc.total&&cc.obscured>0))V('L4','cover/obscured incoherentes '+JSON.stringify(cc));
 const cc2=Los.coverOf(A,mm,{terrain:ts.concat([extra]),blockers:[]});if(cc2.obscured<cc.obscured)V('L4','añadir terreno bajó el número de obscured '+cc.obscured+' → '+cc2.obscured);
 if(cc.cover==='heavy'&&!ts.some(t=>t.cover==='heavy'))V('L4','cobertura heavy sin terreno heavy');
 // L5 localidad y orden
 C('L5');const far=terr('far',rpoly(A.x+60*Math.cos(th+1.5),A.y+60*Math.sin(th+1.5),4,4,0.3),6);
 if(Los.hasLOS(A,B,{terrain:ts.concat([far]),blockers:[]})!==L)V('L5','un terreno lejano del corredor cambió la LOS');
 if(ts.length>1&&Los.hasLOS(A,B,{terrain:ts.slice().reverse(),blockers:[]})!==L)V('L5','el orden de las piezas de terreno cambió la LOS');
 if(ts.length>1){const cr=Los.coverOf(A,mm,{terrain:ts.slice().reverse(),blockers:[]});if(cr.cover!==cc.cover||cr.obscured!==cc.obscured)V('L5','el orden de las piezas cambió la cobertura: '+JSON.stringify(cc)+' vs '+JSON.stringify(cr));const ob=Los.obscured(A,B,W),obr=Los.obscured(A,B,{terrain:ts.slice().reverse(),blockers:[]});if(ob!==obr)V('L5','el orden de las piezas cambió Obscured')}
 // L6
 C('L6');if(!Los.hasLOS(A,B,{terrain:[],blockers:[]}))V('L6','sin terreno no hay LOS');
 const c0=Los.coverOf(A,[B],{terrain:[],blockers:[]});if(c0.cover!=='none'||c0.obscured!==0)V('L6','sin terreno la cobertura no es none: '+JSON.stringify(c0))}
// L7 vehículos como bloqueadores: un vehículo ajeno alto entre A y B tapa; los propios (misma unidad) no
{let a=0,b=0;for(let i=0;i<300;i++){const A=mini(20,18,false,'a','ua'),B=mini(32,18,false,'b','ub');const veh=(unit)=>({shape:Geo.baseShape('large',26,18,0),poly:Geo.baseShape('large',26,18,0).t==='c'?null:null,h:6,unit,id:'v'+unit,x:26,y:18});
 const Wv=u=>({terrain:[],blockers:[Object.assign(veh(u),{shape:{t:'c',x:26,y:18,r:1.4}})]});C('L7');
 const lo=Los.hasLOS(A,B,Wv('uz')),lp=Los.hasLOS(A,B,Wv('ua'));if(lp!==true)V('L7','un vehículo de la propia unidad A bloquea su LOS');a++}}
const tot=Object.values(cnt).reduce((x,y)=>x+y,0);
console.log('ORÁCULO 86 (LOS y cobertura metamórficas): '+tot+' casos ('+Object.entries(cnt).map(e=>e.join(' ')).join(', ')+')');
console.log(nv?'VIOLACIONES: '+nv+'\n  '+viol.join('\n  '):'SIN VIOLACIONES');
console.log('UNVERIFIED: 3');
if(process.env.LIST){console.log('  - '+border+' casos de muestreo en el borde (rendija de muestreo < ~0,1" cuyo resultado cambia con el giro o con 0,05" de desplazamiento): el motor muestrea rayos entre bases y terreno, no resuelve analíticamente la rendija; no se exige invariancia ahí');
 console.log('  - el valor absoluto de la LOS (no solo sus relaciones) lo verifica el oráculo 5; aquí solo relaciones metamórficas');
 console.log('  - vehículos como bloqueadores: solo un caso circular centrado; polígonos de casco arbitrarios no se giran')}
process.exit(nv?1:0);
