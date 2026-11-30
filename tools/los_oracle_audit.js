const R='/home/claude/x/app/js/';
const Los=require(R+'los.js'),Maps=require(R+'maps.js'),T=require(R+'terrain.js'),Geo=require(R+'geometry.js');
let seed=777;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
const inP=T.inPoly;
// (a) blockedBy exacto vs muestreo del segmento
function brute(a,b,P,h){const N=4000;for(let i=0;i<=N;i++){const t=i/N;const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;if(z<h&&inP([x,y],P))return true}return false}
// blockedBy no se exporta; se alcanza vía rays con un único bloqueador
function engineBlocked(a,b,P,h){const A={x:a[0],y:a[1],shape:{t:'c',x:a[0],y:a[1],r:0.001},h:0.0001,unit:'A',id:'a'};
  // usamos rays con siluetas minúsculas: A y B a alturas casi 0 no permiten z arbitrario; en su lugar replicamos la función exportada indirectamente
  return null}
// (b) densidad de muestreo: LOS del motor vs LOS denso (con blockedBy exacto via rays internas no accesibles) -> usamos Los.rays con 'dense' y comparamos con una rejilla propia usando la misma geometría
function ringPts(sh,N){const o=[];if(sh.t==='c'){for(let k=0;k<N;k++){const a=k*2*Math.PI/N;o.push([sh.x+sh.r*Math.cos(a),sh.y+sh.r*Math.sin(a)])}}else{for(let k=0;k<sh.pts.length;k++){const p=sh.pts[k],q=sh.pts[(k+1)%sh.pts.length];for(let j=0;j<Math.ceil(N/4);j++){const f=j/Math.ceil(N/4);o.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}}}o.push([sh.x,sh.y]);return o}
function blocked(a,b,P,h){ // copia independiente: recorte 2D del segmento con el poligono (parametrico por aristas) + altura
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ts=[0,1];
 for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[j],q=P[i],ex=q[0]-p[0],ey=q[1]-p[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-12)continue;const t=((p[0]-a[0])*ey-(p[1]-a[1])*ex)/den,u=((p[0]-a[0])*dy-(p[1]-a[1])*dx)/den;if(t>0&&t<1&&u>=-1e-9&&u<=1+1e-9)ts.push(t)}
 ts.sort((x,y)=>x-y);for(let k=0;k+1<ts.length;k++){const tm=(ts[k]+ts[k+1])/2;if(ts[k+1]-ts[k]>1e-12&&inP([a[0]+dx*tm,a[1]+dy*tm],P)&&Math.min(a[2]+dz*ts[k],a[2]+dz*ts[k+1])<h)return true}return false}
// (a) comprobar 'blocked' contra muestreo fino en prismas aleatorios
let bad=0,n=0;
for(let i=0;i<4000;i++){const cx=rnd()*20,cy=rnd()*20,r=1+rnd()*4;const P=[];const m=3+Math.floor(rnd()*6);for(let k=0;k<m;k++){const a=k*2*Math.PI/m+rnd()*0.3;P.push([cx+r*Math.cos(a)*(0.6+rnd()*0.4),cy+r*Math.sin(a)*(0.6+rnd()*0.4)])}
 const a=[rnd()*20,rnd()*20,rnd()*3],b=[rnd()*20,rnd()*20,rnd()*3],h=0.3+rnd()*4;const e=blocked(a,b,P,h),bf=brute(a,b,P,h);n++;if(e!==bf){// tolerancia: roce
   bad++}}
console.log('(a) prisma/rayo: discrepancias',bad,'de',n,'(roces de aristas incluidos)');
const ov=(m,t)=>inP([m.shape.x,m.shape.y],t.poly);
// (b) suficiencia del muestreo del motor
const SIL={small:1.65,large:2.707};
function mkMini(x,y,r,large,id,unit){return {x,y,shape:{t:'c',x,y,r},large,unit,id}}
let diff=0,tot=0,losE=0,losD=0;const ex=[];
for(const k of ['ts12','ts3','ts4','ts15','ts2','w3196214575','ts8','w2348764427']){
 const M=Maps.MAPS[k];const W={terrain:M.p.map((p,i)=>T.makeMap(p,0,'tm'+i)).map(t=>({id:t.id,poly:t.poly,h:t.h,type:t.type,cover:t.cover}))};
 for(let i=0;i<120;i++){const A=mkMini(rnd()*72,rnd()*36,0.53,false,'a'+i,'U1'),B=mkMini(A.x+(rnd()-.5)*40,A.y+(rnd()-.5)*30,0.53,rnd()<.3,'b'+i,'U2');if(B.x<0||B.x>72||B.y<0||B.y>36)continue;
  const eng=Los.hasLOS(A,B,W);
  // denso: 40 puntos de borde x 8 alturas + centro, ambos lados
  const zA=T.elev({terrain:W.terrain},A.shape),zB=T.elev({terrain:W.terrain},B.shape);const hs=(m,z0)=>{const h=m.large?SIL.large:SIL.small;return [0.05,h*.15,h*.3,h*.45,h*.6,h*.75,h*.9,h].map(v=>v+z0)};
  const pa=[],pb=[];for(const p of ringPts(A.shape,40))for(const z of hs(A,zA))pa.push([p[0],p[1],z]);for(const p of ringPts(B.shape,40))for(const z of hs(B,zB))pb.push([p[0],p[1],z]);
  let dense=false;outer:for(const a of pa)for(const b of pb){let hit=false;for(const t of W.terrain){if(t.type==='area'&&(ov(A,t)||ov(B,t)))continue;if(blocked(a,b,t.poly,t.h)){hit=true;break}}if(!hit){dense=true;break outer}}
  tot++;if(eng)losE++;if(dense)losD++;if(eng!==dense){diff++;if(ex.length<5)ex.push([k,eng,dense,A.x.toFixed(1),A.y.toFixed(1),B.x.toFixed(1),B.y.toFixed(1)])}}
}
console.log('(b) pares',tot,'LOS motor',losE,'LOS denso',losD,'diferencias',diff);console.log(JSON.stringify(ex));
