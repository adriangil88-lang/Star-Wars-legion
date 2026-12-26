// Oráculo 325 (coverOf: Cobertura/Obscured por unidad): LOS (js/los.js) contra un cálculo independiente: rayos 3D silueta→silueta contra cajas alineadas a ejes (test de losas), con margen ε.
// Si con las cajas AGRANDADAS ε existe un rayo libre → debe haber LOS; si con las cajas ENCOGIDAS ε no existe ninguno → no debe haber LOS; entre medias = frontera (UNVERIFIED).
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';
const G=require(J+'geometry.js'),L=require(J+'los.js');const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%47===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||325;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function segBox(a,b,bx,e){ // segmento a→b (3D) contra caja [x0-e,x1+e]x[y0-e,y1+e]x[0,h+e]
 let t0=0,t1=1;const lo=[bx[0]-e,bx[1]-e,-1e9],hi=[bx[2]+e,bx[3]+e,bx[4]+e];
 for(let k=0;k<3;k++){const d=b[k]-a[k];if(Math.abs(d)<1e-12){if(a[k]<lo[k]||a[k]>hi[k])return false}else{let u=(lo[k]-a[k])/d,v=(hi[k]-a[k])/d;if(u>v){const w=u;u=v;v=w}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}
 return true}
function pts(sh,h,NR){const out=[];const ring=[];for(let k=0;k<NR;k++){const a=k*2*Math.PI/NR;ring.push([sh.x+sh.r*Math.cos(a),sh.y+sh.r*Math.sin(a)])}ring.push([sh.x,sh.y]);
 for(const p of ring)for(const f of [0.03,.25,.5,.75,1])out.push([p[0],p[1],Math.max(0.03,h*f)]);return out}
function freeRay(A,B,boxes,e,NR){const PA=pts(A.shape,L.silHeight(A),NR),PB=pts(B.shape,L.silHeight(B),NR);
 for(const a of PA)for(const b of PB){let free=true;for(const bx of boxes)if(segBox(a,b,bx,e)){free=false;break}if(free)return true}return false}

const HALF=3,R0=0.53;
const mini=(x,y,u,id)=>({id,unit:u,x,y,shape:{t:'c',x,y,r:R0}});
const dBox=(x,y,bx)=>{const dx=Math.max(bx[0]-x,0,x-bx[2]),dy=Math.max(bx[1]-y,0,y-bx[3]);return Math.hypot(dx,dy)}; // distancia centro→caja
function crosses(A,B,bx,e){const PA=pts(A.shape,L.silHeight(A),16),PB=pts(B.shape,L.silHeight(B),16);for(const a of PA)for(const b of PB)if(segBox(a,b,bx,e))return true;return false}
let cases=0,agree=0,undec=0;
for(let it=0;it<400;it++){
 const lead=mini(2+rnd()*5,4+rnd()*10,1,'L');const nd=1+Math.floor(rnd()*4);const defs=[];
 for(let k=0;k<nd;k++)defs.push(mini(14+rnd()*6,2+rnd()*16,2,'d'+k));
 const nb=1+Math.floor(rnd()*3),terr=[],boxes=[];
 for(let k=0;k<nb;k++){const x0=3+rnd()*15,y0=rnd()*16,w=0.3+rnd()*2.5,hh=0.5+rnd()*6,h=[0.6,1.2,2.2,4][Math.floor(rnd()*4)];const cov=rnd()<.5?'heavy':'light';
  terr.push({id:'t'+k,poly:[[x0,y0],[x0+w,y0],[x0+w,y0+hh],[x0,y0+hh]],h,type:'obstacle',blocks:true,cover:cov});boxes.push([x0,y0,x0+w,y0+hh,h,cov])}
 // excluir mundos con peanas tocando/dentro de cajas o a ±0,04 de umbrales de distancia
 let bad=false;
 for(const bx of boxes){for(const m of [lead,...defs]){if(dBox(m.x,m.y,bx)<R0+0.2)bad=true}
  for(const d of defs){const dd=dBox(d.x,d.y,bx)-R0;if(Math.abs(dd-HALF)<0.04)bad=true}
  if(Math.abs(dBox(lead.x,lead.y,bx)-R0-0.05)<0.04)bad=true}
 if(bad){undec++;continue}
 // esperado
 let n=0,heavy=false,ok=true;
 for(const d of defs){
  const sureFree=freeRay(lead,d,boxes,0.05,16),sureBlocked=!freeRay(lead,d,boxes,-0.05,48);
  let obs=false,hv=false,dec=true;
  if(sureBlocked){obs=true;
   // la cobertura de un bloqueo total solo cuenta como pesada si alguna pieza que contribuye lo es: no se compara el tipo en este caso
   hv=null}
  else if(!sureFree){dec=false}
  if(!obs){
   for(const bx of boxes){const touched=dBox(lead.x,lead.y,bx)-R0<=0.05;if(touched)continue;
    if(dBox(d.x,d.y,bx)-R0>HALF)continue;
    const sureX=crosses(lead,d,bx,-0.05),notX=!crosses(lead,d,bx,0.05);
    if(sureX){obs=true;if(bx[5]==='heavy')hv=true}else if(!notX)dec=false}}
  if(!dec){ok=false;break}
  if(obs){n++;if(hv===null)heavy=null;else if(hv&&heavy!==null)heavy=true}
 }
 if(!ok){undec++;continue}
 const eng=L.coverOf(lead,defs,{terrain:terr});cases++;agree++;
 chk('C1 caso '+it+': nº de defensores obscurecidos '+eng.obscured+' vs '+n,eng.obscured===n);
 const half=n*2>=defs.length&&n>0;
 chk('C2 caso '+it+': cobertura ninguna/alguna',(eng.cover!=='none')===half);
 if(half&&heavy!==null)chk('C3 caso '+it+': tipo '+eng.cover+' vs '+(heavy?'heavy':'light'),eng.cover===(heavy?'heavy':'light'));
}
U.push('Mundos no comparados (peana junto a caja, umbral ±0,04" o rayo en frontera): '+undec+' de '+(cases+undec));U.push('Tipo de cobertura no comparado cuando el bloqueo total contribuye (qué pieza lo causa es ambiguo); solo cajas y peanas circulares; sin elevación ni área');
const out=['ORÁCULO 325 (coverOf vs rayos 3D independientes): '+N+' comprobaciones ('+agree+' mundos)',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,20).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
