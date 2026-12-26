// Oráculo 324 (peanas POLIGONALES rotadas: vehículos de base rectangular): LOS (js/los.js) contra un cálculo independiente: rayos 3D silueta→silueta contra cajas alineadas a ejes (test de losas), con margen ε.
// Si con las cajas AGRANDADAS ε existe un rayo libre → debe haber LOS; si con las cajas ENCOGIDAS ε no existe ninguno → no debe haber LOS; entre medias = frontera (UNVERIFIED).
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';
const G=require(J+'geometry.js'),L=require(J+'los.js');const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%59===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||324;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function segBox(a,b,bx,e){ // segmento a→b (3D) contra caja [x0-e,x1+e]x[y0-e,y1+e]x[0,h+e]
 let t0=0,t1=1;const lo=[bx[0]-e,bx[1]-e,-1e9],hi=[bx[2]+e,bx[3]+e,bx[4]+e];
 for(let k=0;k<3;k++){const d=b[k]-a[k];if(Math.abs(d)<1e-12){if(a[k]<lo[k]||a[k]>hi[k])return false}else{let u=(lo[k]-a[k])/d,v=(hi[k]-a[k])/d;if(u>v){const w=u;u=v;v=w}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}
 return true}
function pts(sh,h,NR){const out=[];const ring=[];if(sh.t==='p'){const n=sh.pts.length,M=Math.ceil(NR/n);for(let k=0;k<n;k++){const p=sh.pts[k],q=sh.pts[(k+1)%n];for(let j=0;j<M;j++){const f=j/M;ring.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}}ring.push([sh.x,sh.y]);for(const p of ring)for(const f of [0.03,.25,.5,.75,1])out.push([p[0],p[1],Math.max(0.03,h*f)]);return out}for(let k=0;k<NR;k++){const a=k*2*Math.PI/NR;ring.push([sh.x+sh.r*Math.cos(a),sh.y+sh.r*Math.sin(a)])}ring.push([sh.x,sh.y]);
 for(const p of ring)for(const f of [0.03,.25,.5,.75,1])out.push([p[0],p[1],Math.max(0.03,h*f)]);return out}
function freeRay(A,B,boxes,e,NR){const PA=pts(A.shape,L.silHeight(A),NR),PB=pts(B.shape,L.silHeight(B),NR);
 for(const a of PA)for(const b of PB){let free=true;for(const bx of boxes)if(segBox(a,b,bx,e)){free=false;break}if(free)return true}return false}

function veh(x,y,a,w,l,u,id){const c=Math.cos(a),s=Math.sin(a),loc=[[-w,-l],[w,-l],[w,l],[-w,l]];return {id,unit:u,x,y,h:1.2+rnd()*1.5,shape:{t:'p',x,y,pts:loc.map(p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c])}}}
const circ=(x,y,u,id)=>({id,unit:u,x,y,shape:{t:'c',x,y,r:0.53}});
let borderline=0,agree=0,cases=0,skipped=0;
function inBoxNear(m,bx,mg){const sh=m.shape,P=sh.t==='c'?[[sh.x-sh.r,sh.y-sh.r],[sh.x+sh.r,sh.y+sh.r]]:sh.pts;return P.some(p=>p[0]>bx[0]-mg&&p[0]<bx[2]+mg&&p[1]>bx[1]-mg&&p[1]<bx[3]+mg)}
for(let it=0;it<500;it++){
 const t=it%3; // 0 vehículo vs círculo, 1 círculo vs vehículo, 2 vehículo vs vehículo
 const mk=(x,y,u,id,vv)=>vv?veh(x,y,rnd()*3.14,.5+rnd()*.5,.8+rnd()*.8,u,id):circ(x,y,u,id);
 const A=mk(3+rnd()*6,3+rnd()*14,1,'a',t!==1),B=mk(13+rnd()*6,3+rnd()*14,2,'b',t!==0);
 const nb=1+Math.floor(rnd()*3),terr=[],boxes=[];
 for(let k=0;k<nb;k++){const x0=8+rnd()*5,y0=rnd()*16,w=0.1+rnd()*2.5,hh=0.5+rnd()*8,h=[1.2,2.2,4,6][Math.floor(rnd()*4)];
  terr.push({id:'t'+k,poly:[[x0,y0],[x0+w,y0],[x0+w,y0+hh],[x0,y0+hh]],h,type:'obstacle',blocks:true,cover:'heavy'});boxes.push([x0,y0,x0+w,y0+hh,h])}
 if(boxes.some(bx=>[A,B].some(m=>inBoxNear(m,bx,0.15)))){skipped++;continue}
 const eng=L.hasLOS(A,B,{terrain:terr});
 const sure=freeRay(A,B,boxes,0.05,16),nope=!freeRay(A,B,boxes,-0.05,56);cases++;
 if(sure){chk('R1 caso '+it+' tipo'+t+': rayo libre con margen → LOS',eng===true);agree++}
 else if(nope){chk('R2 caso '+it+' tipo'+t+': ningún rayo libre con margen → sin LOS',eng===false);agree++}
 else borderline++;
 chk('R3 caso '+it+': simetría',L.hasLOS(B,A,{terrain:terr})===eng);
 // vehículo bloqueante ajeno entre A y B: debe bloquear igual que una caja de su altura (poly = su peana)
}
U.push('Casos frontera no comparados: '+borderline+' de '+cases+'; peana tocando caja: '+skipped);U.push('Solo cajas alineadas; sin elevación');
const out=['ORÁCULO 324 (LOS con peanas poligonales vs rayos 3D): '+N+' comprobaciones ('+agree+' decisivas)',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,20).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
