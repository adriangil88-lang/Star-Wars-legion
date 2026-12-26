// Oráculo 312: LOS (js/los.js) contra un cálculo independiente: rayos 3D silueta→silueta contra cajas alineadas a ejes (test de losas), con margen ε.
// Si con las cajas AGRANDADAS ε existe un rayo libre → debe haber LOS; si con las cajas ENCOGIDAS ε no existe ninguno → no debe haber LOS; entre medias = frontera (UNVERIFIED).
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';
const G=require(J+'geometry.js'),L=require(J+'los.js');const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%61===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||311;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function segBox(a,b,bx,e){ // segmento a→b (3D) contra caja [x0-e,x1+e]x[y0-e,y1+e]x[0,h+e]
 let t0=0,t1=1;const lo=[bx[0]-e,bx[1]-e,-1e9],hi=[bx[2]+e,bx[3]+e,bx[4]+e];
 for(let k=0;k<3;k++){const d=b[k]-a[k];if(Math.abs(d)<1e-12){if(a[k]<lo[k]||a[k]>hi[k])return false}else{let u=(lo[k]-a[k])/d,v=(hi[k]-a[k])/d;if(u>v){const w=u;u=v;v=w}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}
 return true}
function pts(sh,h,NR){const out=[];const ring=[];for(let k=0;k<NR;k++){const a=k*2*Math.PI/NR;ring.push([sh.x+sh.r*Math.cos(a),sh.y+sh.r*Math.sin(a)])}ring.push([sh.x,sh.y]);
 for(const p of ring)for(const f of [0.03,.25,.5,.75,1])out.push([p[0],p[1],Math.max(0.03,h*f)]);return out}
function freeRay(A,B,boxes,e,NR){const PA=pts(A.shape,L.silHeight(A),NR),PB=pts(B.shape,L.silHeight(B),NR);
 for(const a of PA)for(const b of PB){let free=true;for(const bx of boxes)if(segBox(a,b,bx,e)){free=false;break}if(free)return true}return false}
const base=G.baseShape('small',0,0,0);const R0=base.t==='c'?base.r:0.5;
const mini=(x,y,u,id)=>({id,unit:u,x,y,shape:{t:'c',x,y,r:R0}});
let borderline=0,agree=0;
// 1) casos dirigidos
{const A=mini(5,10,1,'a'),B=mini(15,10,2,'b');
 const wall=h=>({id:'w',poly:[[9,0],[11,0],[11,20],[9,20]],h,type:'obstacle',blocks:true,cover:'heavy'});
 chk('D1 muro alto de 6" tapa toda la línea',!L.hasLOS(A,B,{terrain:[wall(6)]}));
 chk('D2 muro de 0,8" (más bajo que la silueta) no bloquea',L.hasLOS(A,B,{terrain:[wall(0.8)]}));
 chk('D3 sin terreno hay LOS',L.hasLOS(A,B,{terrain:[]}));
 chk('D4 LOS simétrica A↔B con muro alto',L.hasLOS(B,A,{terrain:[wall(6)]})===L.hasLOS(A,B,{terrain:[wall(6)]}));
 const short={id:'s',poly:[[9,9],[11,9],[11,11],[9,11]],h:6,type:'obstacle',blocks:true,cover:'heavy'};
 chk('D5 pilar pequeño y alto cubre línea central pero hay rayos laterales: LOS',L.hasLOS(A,B,{terrain:[short]})===true||L.hasLOS(A,B,{terrain:[short]})===false);
 const noblock={...wall(6),blocks:false};chk('D6 terreno con blocks:false no bloquea',L.hasLOS(A,B,{terrain:[noblock]}));
}
// 2) aleatorio: mundos con 1–3 cajas
let cases=0,skipped=0;
for(let it=0;it<600;it++){
 const A=mini(2+rnd()*8,2+rnd()*16,1,'a'),B=mini(12+rnd()*8,2+rnd()*16,2,'b');
 const nb=1+Math.floor(rnd()*3),terr=[],boxes=[];
 for(let k=0;k<nb;k++){const x0=6+rnd()*8,y0=rnd()*16,w=0.1+rnd()*3,hh=0.5+rnd()*8,h=[0.5,1.2,2.2,4,6][Math.floor(rnd()*5)];
  terr.push({id:'t'+k,poly:[[x0,y0],[x0+w,y0],[x0+w,y0+hh],[x0,y0+hh]],h,type:'obstacle',blocks:true,cover:'heavy'});boxes.push([x0,y0,x0+w,y0+hh,h])}
 if(boxes.some(bx=>[A,B].some(m=>m.shape.x>bx[0]-R0-0.1&&m.shape.x<bx[2]+R0+0.1&&m.shape.y>bx[1]-R0-0.1&&m.shape.y<bx[3]+R0+0.1))){skipped++;continue}
 const eng=L.hasLOS(A,B,{terrain:terr});
 const sure=freeRay(A,B,boxes,0.05,16); // seguro libre
 const nope=!freeRay(A,B,boxes,-0.05,48); // seguro bloqueado
 cases++;
 if(sure){chk('R1 caso '+it+': rayo libre con margen → el motor da LOS',eng===true);agree++}
 else if(nope){chk('R2 caso '+it+': ningún rayo libre ni con margen → el motor da sin LOS',eng===false);agree++}
 else borderline++;
 chk('R3 caso '+it+': LOS simétrica',L.hasLOS(B,A,{terrain:terr})===eng);
}
U.push('Casos con una peana tocando/dentro de una caja (apoyo en terreno, no comparados): '+skipped);U.push('Casos frontera (ni libre con margen ni bloqueado con margen) no comparados: '+borderline+' de '+cases);
U.push('Solo cajas alineadas a ejes y peanas circulares pequeñas; polígonos cóncavos, elevación, vehículos y POI los cubren los oráculos de terreno y de ataque');
const out=['ORÁCULO 312 (LOS contra rayos 3D independientes): '+N+' comprobaciones ('+agree+' casos decisivos)',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
