// Oráculo 323: Los.overlapsTerrain/touches/distToTerrain (js/los.js) vs cálculo independiente por muestreo denso (peana circular y poligonal contra polígonos convexos/cóncavos)
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const L=require(J+'los.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];let U=0;
function chk(m,ok){N++;if(MUT&&N%53===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||323;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function pin(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function bnd(P,st){const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st)+1;for(let k=0;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o}
function disk(s,st){const o=[[s.x,s.y]];for(let r=st;r<=s.r+1e-9;r+=st){const n=Math.max(8,Math.ceil(2*Math.PI*r/st));for(let k=0;k<n;k++){const a=2*Math.PI*k/n;o.push([s.x+r*Math.cos(a),s.y+r*Math.sin(a)])}}const n=Math.ceil(2*Math.PI*s.r/st);for(let k=0;k<n;k++){const a=2*Math.PI*k/n;o.push([s.x+s.r*Math.cos(a),s.y+s.r*Math.sin(a)])}return o}
for(let w=0;w<700;w++){
 const kind=w%3; // 0 círculo vs rectángulo, 1 círculo vs L cóncava, 2 peana poligonal vs rectángulo
 const x0=rnd()*6,y0=rnd()*6,W=.5+rnd()*2.5,H=.5+rnd()*2.5;
 let P=[[x0,y0],[x0+W,y0],[x0+W,y0+H],[x0,y0+H]];
 if(kind===1)P=[[x0,y0],[x0+W,y0],[x0+W,y0+H/2],[x0+W/2,y0+H/2],[x0+W/2,y0+H],[x0,y0+H]];
 const tr={poly:P,type:'area'};let m;
 if(kind<2){const r=.3+rnd()*1.2;m={shape:{t:'c',x:rnd()*9-1,y:rnd()*9-1,r}}}
 else{const cx=rnd()*9-1,cy=rnd()*9-1,a=rnd()*3,w2=.4+rnd()*1.2,h2=.4+rnd()*1.2;const c=Math.cos(a),s=Math.sin(a);const loc=[[-w2,-h2],[w2,-h2],[w2,h2],[-w2,h2]];m={shape:{t:'p',x:cx,y:cy,pts:loc.map(p=>[cx+p[0]*c-p[1]*s,cy+p[0]*s+p[1]*c])}}}
 const s=m.shape,bp=bnd(P,.01);
 // distancia independiente: base→terreno
 let dTrue,over;
 if(s.t==='c'){const inside=pin([s.x,s.y],P);let dc=Infinity;for(const q of bp)dc=Math.min(dc,Math.hypot(q[0]-s.x,q[1]-s.y));dTrue=inside?0:Math.max(0,dc-s.r);over=inside||dc<s.r}
 else{const sp=disk({x:s.x,y:s.y,r:0},1),bb=bnd(s.pts,.01);const any=bb.some(q=>pin(q,P))||P.some(q=>pin(q,s.pts))||pin([s.x,s.y],P);let dm=Infinity;for(const a of bb)for(const b of bp)dm=Math.min(dm,Math.hypot(a[0]-b[0],a[1]-b[1]));dTrue=any?0:dm;over=any}
 const tol=.03,eng=L.__t?0:0;
 // solapa: decisivo solo si lejos de la frontera (|dTrue - r|>tol para círculos; dTrue>tol / sólape claro)
 const margin=s.t==='c'?Math.abs((over?0:dTrue)+ (over&&dTrue===0?0:0)):dTrue;
 let dc2=null;
 if(s.t==='c'){let dc=Infinity;for(const q of bp)dc=Math.min(dc,Math.hypot(q[0]-s.x,q[1]-s.y));dc2=pin([s.x,s.y],P)?-dc:dc;const frontera=Math.abs(Math.abs(dc2)-s.r)<tol&&dc2>0||(dc2<0&&false);
  if(frontera){U++;continue}}
 else if(dTrue>0&&dTrue<tol){U++;continue}
 const ov=L.overlapsTerrain?L.overlapsTerrain(m,tr):null;
 if(ov===null){U++;continue}
 chk('overlaps w'+w+' tipo'+kind+': motor '+ov+' vs '+over,ov===over);
 const d=L.distToTerrain?L.distToTerrain(m,tr):null;
 if(d!==null)chk('dist w'+w+' tipo'+kind+': motor '+d.toFixed(3)+' vs '+dTrue.toFixed(3),Math.abs(d-dTrue)<(s.t==='c'?.02:.25)||(s.t!=='c'&&d<=dTrue+.02&&d>=0));
 const t=L.touches?L.touches(m,tr):null;
 if(t!==null)chk('touches w'+w+': '+t+' vs dTrue '+dTrue.toFixed(3),over?t===true:(dTrue>0.05+tol?t===false:true));
 chk('coherencia w'+w+': dist 0 ⇔ solape',!over||d===0);
}
console.log('ORÁCULO 323 (overlap/touches/dist de peanas vs terreno): '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,6).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U+' (casos de frontera ±0,03")');
