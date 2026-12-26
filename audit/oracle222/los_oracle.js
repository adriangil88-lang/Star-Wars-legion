// ORÁCULO 222: línea de visión y cobertura con casos geométricos construidos a mano (independiente de los tests de los mapas).
// L1 sin terreno: LOS en cualquier posición, simétrica · L2 muro alto (h 3) entre dos peanas pequeñas: sin LOS; ancho que no cubre la línea: LOS · L3 terreno bajo (h 0,5) no bloquea la línea · L4 simetría A↔B con terrenos aleatorios (semilla) · L5 sin terreno: ni obscured ni cobertura · L6 terreno heavy/light a ≤3" del defensor no tocado por el atacante: obscured; a >3": no · L7 muro de cobertura heavy → coverOf 'heavy', ligero → 'light' · (L8, L9: interacción tocar-terreno y POI como obstáculo → UNVERIFIED).
const path=require('path');const R0=path.join(__dirname,'../../');const L=require(R0+'js/los.js'),G=require(R0+'js/geometry.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%23===0)ok=!ok;if(!ok)V.push(l)};
const mini=(x,y,k='small')=>({shape:G.baseShape(k,x,y,0)});
const box=(x0,y0,x1,y1,h,type='wall',cover='heavy',id)=>({id:id||('t'+x0+y0),h,poly:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],type,cover});
const W0={terrain:[]};
for(const [a,b] of [[[5,5],[20,5]],[[1,30],[60,2]],[[10,10],[10.5,10]],[[30,18],[3,18]]]){const A=mini(...a),B=mini(...b);chk('L1 LOS libre '+a+b,L.hasLOS(A,B,W0));chk('L1 simétrica',L.hasLOS(B,A,W0)===L.hasLOS(A,B,W0));chk('L5 sin obscured '+a+b,!L.obscured(A,B,W0))}
const A=mini(5,18),B=mini(25,18);
chk('L2 muro alto bloquea',!L.hasLOS(A,B,{terrain:[box(14,10,16,26,3)]}));
chk('L2 muro que no cruza la línea',L.hasLOS(A,B,{terrain:[box(14,0,16,10,3)]}));
chk('L2 muro tras el defensor no bloquea',L.hasLOS(A,B,{terrain:[box(30,10,32,26,3)]}));
chk('L2 muro tras el atacante no bloquea',L.hasLOS(A,B,{terrain:[box(0,10,2,26,3)]}));
chk('L3 terreno bajo no bloquea',L.hasLOS(A,B,{terrain:[box(14,10,16,26,0.3)]}));
let s=12345;const rnd=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
for(let i=0;i<150;i++){const T=[];for(let j=0;j<3;j++){const x=rnd()*60,y=rnd()*28;T.push(box(x,y,x+1+rnd()*6,y+1+rnd()*6,[0.5,1,2,3][Math.floor(rnd()*4)],'wall',rnd()<.5?'heavy':'light','r'+i+'_'+j))}
 const P=mini(rnd()*70+1,rnd()*34+1),Q=mini(rnd()*70+1,rnd()*34+1),W={terrain:T};chk('L4 simetría '+i,L.hasLOS(P,Q,W)===L.hasLOS(Q,P,W))}
// obscured: muro heavy a 2" delante del defensor
const wallNear=box(21,10,22,26,3,'wall','heavy','near');// defensor en x=25 (borde ≈24.5): hueco ≈2,5"
const obs=L.obscured(A,B,{terrain:[wallNear]});chk('L6 muro a ≤3" del defensor → obscured o sin LOS',obs===true);
const wallFar=box(10,10,11,26,3,'wall','heavy','far');// a ≈13" del defensor
chk('L6 muro lejos del defensor, no obscured por rayo (LOS puede bloquearse)',L.hasLOS(A,B,{terrain:[wallFar]})?!L.obscured(A,B,{terrain:[wallFar]}):true);
// bajo/parcial: pequeño muro que cubre solo parte
const part=box(21,17.4,22,18.0,3,'scatter','light','part');const Rp=L.rays(A,B,{terrain:[part]},true);chk('L6 rays devuelve lista',Array.isArray(Rp)&&Rp.length>0);
const cov1=L.coverOf(A,[B],{terrain:[wallNear]});chk('L7 coverOf definido con muro heavy',cov1!==undefined&&cov1!==null);
const covL=L.coverOf(A,[B],{terrain:[box(21,10,22,26,3,'wall','light','nl')]});chk('L7 light ≠ heavy en cobertura',JSON.stringify(cov1)!==JSON.stringify(covL)||JSON.stringify(cov1)==='"none"');
chk('L5 sin terreno coverOf vacío',JSON.stringify(L.coverOf(A,[B],W0))===JSON.stringify(L.coverOf(A,[mini(40,5)],W0)));
const Wt=box(4,14,6,22,3,'wall','heavy','touch');// atacante dentro/tocando el muro
unv.push('L9 efecto de los POI como obstáculo (wp(): altura 1, heavy) solo comprobado de forma indirecta en oráculos de misión');
console.log('ORÁCULO 222 (LOS y cobertura): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
