// Oráculo 95 (independiente): BARRIDO DE FRONTERAS. En lugar de puntos aleatorios, recorre una variable continua en pasos finos y exige que cada decisión geométrica
//  (a) cambie como mucho UNA vez (sin parpadeo), (b) en el sentido correcto (monótona) y (c) en el punto exacto del reglamento con el error máximo declarado.
// Mide además el error real de cada frontera: esas medidas sustituyen a los límites «±1°», «tolerancia 0,01–0,04″» y «rendijas <0,1″» de los oráculos 85–87.
//  B1 gap exacto: círculo-círculo (|d−r1−r2|), rectángulo-rectángulo alineado y rectángulo girado (esquinas) contra fórmula propia; continuidad (Lipschitz 1)
//  B2 rangeBand/withinRange/inContact: monótonas y con saltos en n·SEG (±1e-3) y en 0,02 (contacto)
//  B3 inArc: barrido angular de 0,01°: cambios solo en ±45° y ±135° (error medido), cada ángulo en algún arco, Front∩Rear=∅, simetría izquierda/derecha
//  B4 LOS contra un muro: barrido del extremo del muro; un solo cambio, en y0 = radio del tirador/objetivo (error medido), igual en 24 giros del mundo, con muro cerca de A, en medio y cerca de B
//  B5 Terrain.inside: barrido de un círculo que entra en un polígono: un solo cambio, en la distancia exacta (error medido)
const Geo=require('../../js/geometry.js'),AT=require('../../js/attack.js'),Los=require('../../js/los.js'),Ter=require('../../js/terrain.js');
let viol=[],nv=0;const V=(r,m)=>{nv++;if(viol.length<30)viol.push(r+': '+m)};const cnt={};const C=k=>cnt[k]=(cnt[k]||0)+1;
const STEP=+process.env.STEP||0.002;const MEAS={};const M=(k,e)=>MEAS[k]=Math.max(MEAS[k]||0,e);
const SEG=Geo.SEG*(process.env.MUT==='seg'?1.01:1),EPS=1e-6;
const small=(x,y)=>Geo.baseShape('small',x,y,0);
function changes(arr){let n=0,at=[];for(let i=1;i<arr.length;i++)if(arr[i].v!==arr[i-1].v){n++;at.push((arr[i].x+arr[i-1].x)/2)}return {n,at}}
// ---------- B1 gap ----------
{const r1=small(0,0).r,r2=small(0,0).r;let prev=null;for(let d=0;d<=40;d+=STEP){const A=small(0,0),B=small(d,0);const g=Geo.gap(A,B),ex=Math.max(0,d-r1-r2);C('B1');M('B1 circulos',Math.abs(g-ex));if(Math.abs(g-ex)>1e-6)V('B1','gap círculo-círculo d='+d.toFixed(3)+': motor '+g.toFixed(5)+' esperado '+ex.toFixed(5));if(prev!==null&&Math.abs(g-prev)>STEP+1e-6)V('B1','gap discontinuo en d='+d.toFixed(3)+' (salto '+Math.abs(g-prev).toFixed(5)+')');prev=g}}
{const rect=(cx,cy,w,h,a)=>{const c=Math.cos(a),s=Math.sin(a);return {t:'p',pts:[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c])}};
 const segd=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
 const polyd=(P,Q)=>{let m=1e9;for(const p of P)for(let i=0;i<Q.length;i++)m=Math.min(m,segd(p,Q[i],Q[(i+1)%Q.length]));for(const q of Q)for(let i=0;i<P.length;i++)m=Math.min(m,segd(q,P[i],P[(i+1)%P.length]));return m};
 for(const ang of [0,0.3,0.785,1.2,2.5]){let prev=null;for(let d=3;d<=25;d+=0.01){const A=rect(0,0,3,2,0),B=rect(d,0.7,2.4,1.6,ang);const g=Geo.gap(A,B),ex=polyd(A.pts,B.pts);C('B1');M('B1 rectangulos',Math.abs(g-ex));if(Math.abs(g-ex)>1e-4&&ex>0)V('B1','gap rect-rect ang='+ang+' d='+d.toFixed(2)+': motor '+g.toFixed(5)+' esperado '+ex.toFixed(5));if(prev!==null&&Math.abs(g-prev)>0.0101+1e-4)V('B1','gap rect discontinuo ang='+ang+' d='+d.toFixed(2));prev=g}}}
// ---------- B2 bandas ----------
{const rs=small(0,0).r;const arr=[],wi=[[],[],[],[],[]],ct=[];for(let g=0;g<=6*SEG+2;g+=STEP/2){const A=small(0,0),B=small(2*rs+g,0);arr.push({x:g,v:Geo.rangeBand(Geo.gap(A,B))});for(let n=1;n<=5;n++)wi[n-1].push({x:g,v:Geo.withinRange(A,B,n)});ct.push({x:g,v:Geo.inContact(A,B)});C('B2')}
 let last=-1;arr.forEach(o=>{if(o.v<last)V('B2','rangeBand no monótona en gap='+o.x.toFixed(3));last=o.v});
 const ch=changes(arr);const exp=[0.02,1,2,3,4,5].map(k=>k===0.02?0.02:k*SEG);
 if(ch.n!==6)V('B2','rangeBand cambia '+ch.n+' veces (esperado 6: contacto y 5 alcances)');ch.at.forEach((a,i)=>{const e=Math.abs(a-exp[i]);M('B2 banda '+i,e);if(e>0.003)V('B2','banda '+i+' cambia en gap='+a.toFixed(4)+' esperado '+exp[i].toFixed(4)+' (error '+e.toFixed(4)+')')});
 wi.forEach((w,n)=>{const c=changes(w);if(c.n!==1)V('B2','withinRange '+(n+1)+' cambia '+c.n+' veces');else{const e=Math.abs(c.at[0]-(n+1)*SEG);M('B2 withinRange',e);if(e>0.003)V('B2','withinRange '+(n+1)+' cambia en '+c.at[0].toFixed(4)+' (esperado '+((n+1)*SEG).toFixed(4)+')')}});
 const cc=changes(ct);if(cc.n!==1||Math.abs(cc.at[0]-0.02)>0.003)V('B2','inContact: '+cc.n+' cambios, en '+(cc.at[0]||0).toFixed(4)+' (esperado 0,02)')}
// ---------- B3 arcos ----------
{const am={x:30,y:20};for(const base of [0,1.1,-2.4,3.0]){const res={Front:[],Sides:[],Rear:[]};for(let deg=-180;deg<=180;deg+=0.01){const th=deg*Math.PI/180+base;const tgt=[{shape:{t:'c',x:am.x+9*Math.cos(th),y:am.y+9*Math.sin(th),r:0}}];const f=AT.inArc(am,tgt,'Front',base),s=AT.inArc(am,tgt,'Sides',base),r=AT.inArc(am,tgt,'Rear',base);res.Front.push({x:deg,v:f});res.Sides.push({x:deg,v:s});res.Rear.push({x:deg,v:r});C('B3');if(!(f||s||r))V('B3','ángulo '+deg.toFixed(2)+'° (rumbo '+base+') en ningún arco');if(f&&r)V('B3','Front y Rear a la vez en '+deg.toFixed(2)+'°')}
  const cf=changes(res.Front),cr=changes(res.Rear),cs=changes(res.Sides);
  if(cf.n!==2)V('B3','Front cambia '+cf.n+' veces (esperado 2)');else cf.at.forEach((a,i)=>{const e=Math.abs(Math.abs(a)-45);M('B3 Front',e);if(e>0.5)V('B3','Front cambia en '+a.toFixed(2)+'°')});
  if(cr.n!==2)V('B3','Rear cambia '+cr.n+' veces (esperado 2)');else cr.at.forEach(a=>{const e=Math.abs(Math.abs(a)-135);M('B3 Rear',e);if(e>0.5)V('B3','Rear cambia en '+a.toFixed(2)+'°')});
  if(cs.n!==4)V('B3','Sides cambia '+cs.n+' veces (esperado 4)');else cs.at.forEach(a=>{const e=Math.min(Math.abs(Math.abs(a)-45),Math.abs(Math.abs(a)-135));M('B3 Sides',e);if(e>0.5)V('B3','Sides cambia en '+a.toFixed(2)+'°')});
  // simetría izquierda/derecha
  const F=res.Front;for(let i=0;i<F.length;i++){const j=F.length-1-i;if(Math.abs(F[i].x+F[j].x)<1e-9&&Math.abs(Math.abs(F[i].x)-45)>0.5&&F[i].v!==F[j].v&&Math.abs(Math.abs(F[i].x)-180)>0.02){V('B3','Front asimétrico en ±'+Math.abs(F[i].x).toFixed(2)+'°');break}}}}
// ---------- B4 LOS contra un muro ----------
{const tall=(x0,x1,y0)=>({id:'w',poly:[[x0,y0-6],[x1,y0-6],[x1,y0],[x0,y0]],h:6,type:'scatter',blocks:true,cover:'heavy',mv:'open'});
 const tx=(p,a,c)=>{const q=[p[0]-15,p[1]];return [q[0]*Math.cos(a)-q[1]*Math.sin(a)+c[0],q[0]*Math.sin(a)+q[1]*Math.cos(a)+c[1]]};
 for(const [xa,xb,xw,nm] of [[0,24,12,'medio'],[0,24,4,'cerca de A'],[0,24,20,'cerca de B']])for(const large of [false,true]){const r=Geo.baseShape(large?'large':'small',0,0,0);const rad=r.r;const arr=[];
  for(const ang of [0,0.37,0.9,1.9,3.3,5.0]){const row=[];for(let y0=-1.5;y0<=2.5+rad;y0+=0.005){const A=Object.assign({x:xa,y:0,id:'a',unit:'ua',large},{shape:Geo.baseShape(large?'large':'small',xa,0,0)}),B=Object.assign({x:xb,y:0,id:'b',unit:'ub',large},{shape:Geo.baseShape(large?'large':'small',xb,0,0)});
    const wall=tall(xw-0.5,xw+0.5,y0);const rot=P=>tx([P[0]+15,P[1]],ang,[40,25]);
    const Ar={x:rot([xa,0])[0],y:rot([xa,0])[1],id:'a',unit:'ua',large},Br={x:rot([xb,0])[0],y:rot([xb,0])[1],id:'b',unit:'ub',large};Ar.shape=Geo.baseShape(large?'large':'small',Ar.x,Ar.y,0);Br.shape=Geo.baseShape(large?'large':'small',Br.x,Br.y,0);
    const wr=Object.assign({},wall,{poly:wall.poly.map(rot)});C('B4');row.push({x:y0,v:Los.hasLOS(Ar,Br,{terrain:[wr],blockers:[]})})}
   const c=changes(row);if(c.n!==1){V('B4','LOS con muro '+nm+' '+(large?'grande':'pequeña')+' giro '+ang+' cambia '+c.n+' veces en el barrido'+(c.n?' ('+c.at.map(a=>a.toFixed(3)).join(',')+')':''));continue}
   // el muro cubre y∈[y0−6,y0]: hay línea libre mientras exista un punto de la base por encima de y0 → y0 < rad (borde de la peana). Frontera exacta: y0 = rad
   const e=Math.abs(c.at[0]-rad);M('B4 LOS '+nm+(large?' grande':' pequeña'),e);if(e>0.12)V('B4','LOS con muro '+nm+' '+(large?'grande':'pequeña')+' giro '+ang+': frontera en y0='+c.at[0].toFixed(3)+' esperada '+rad.toFixed(3)+' (error '+e.toFixed(3)+')')}}}
// ---------- B5 terreno ----------
{const poly=[[10,10],[20,10],[20,20],[10,20]];for(const sh of ['small','large']){const r=Geo.baseShape(sh,0,0,0).r;const row=[];for(let x=5;x<=25;x+=0.001){row.push({x,v:Ter.inside(Geo.baseShape(sh,x,15,0),poly)});C('B5')}
 const c=changes(row);if(c.n!==2)V('B5','inside cambia '+c.n+' veces con base '+sh);else{const e=[Math.abs(c.at[0]-(10+r-0.02)),Math.abs(c.at[1]-(20-r+0.02))];M('B5 inside '+sh,Math.max(...e));if(Math.max(...e)>0.005)V('B5','inside '+sh+': fronteras en '+c.at.map(a=>a.toFixed(3))+' esperadas '+(10+r-0.02).toFixed(3)+'/'+(20-r+0.02).toFixed(3))}}}
console.log('ORÁCULO 95 (barrido de fronteras): '+Object.values(cnt).reduce((a,b)=>a+b,0)+' evaluaciones en '+Object.keys(cnt).length+' familias');
console.log('Error máximo medido: '+Object.entries(MEAS).map(([k,v])=>k+' '+v.toFixed(4)).join(' · '));
console.log('UNVERIFIED: 3');if(process.env.LIST)console.log('  - las fronteras de LOS se miden con muro recto de 1" y bases circulares; muros diagonales y pisos intermedios los cubren los oráculos 86 (metamórfico)\n  - inArc con peana (radio>0) mira también el perímetro: la frontera exacta del perímetro no se barre aquí\n  - rect/giro de peanas largas en B1 se compara con la distancia polígono-polígono propia del oráculo (independiente de geometry.js)');
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+nv);viol.forEach(v=>console.log('   '+v))}
