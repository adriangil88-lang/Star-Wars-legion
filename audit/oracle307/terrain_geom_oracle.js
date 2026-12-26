// Oráculo 307: js/terrain.js (catálogo y geometría) contra cálculos independientes (winding number, intersección por segmentos, muestreo denso).
const path=require('path');const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%53===0)ok=!ok;if(!ok)V.push(m)}
const fs=require('fs'),vm=require('vm');const TS=fs.readFileSync(R+'js/terrain.js','utf8');if(!/const API=\{makeMap/.test(TS))throw new Error('API cambió');
const TM={exports:{}};vm.runInNewContext(TS.replace('const API={makeMap','const API={satOverlap,segD,POI_CLEAR,makeMap'),{module:TM,require:p=>require(R+'js/'+p.replace('./','')),console,Math});const T=TM.exports;
let sd=7;const rnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^(sd>>>15),1|sd);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
// independientes
const area=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
function wind(p,P){let w=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(a[1]<=p[1]){if(b[1]>p[1]&&cross(a,b,p)>0)w++}else if(b[1]<=p[1]&&cross(a,b,p)<0)w--}return w!==0}
function segX(a,b,c,d){const d1=cross(a,b,c),d2=cross(a,b,d),d3=cross(c,d,a),d4=cross(c,d,b);return((d1>0)!==(d2>0))&&((d3>0)!==(d4>0))&&d1*d2<0&&d3*d4<0}
function polyX(A,B){for(let i=0;i<A.length;i++)for(let j=0;j<B.length;j++)if(segX(A[i],A[(i+1)%A.length],B[j],B[(j+1)%B.length]))return true;return wind(A[0],B)||wind(B[0],A)}
const isConvex=P=>{const s=Math.sign(area(P));for(let i=0;i<P.length;i++){const c=cross(P[i],P[(i+1)%P.length],P[(i+2)%P.length]);if(c*s<-1e-6)return false}return true};
// catálogo
const CAT=T.CAT;chk('A1 catálogo con 11 piezas colocables + 5 ocultas de Bespin',CAT.filter(c=>!c.hid).length===11&&CAT.filter(c=>c.hid).length===5);const keys=new Set();
for(const c of CAT){chk('A2 clave única '+c.k,!keys.has(c.k));keys.add(c.k);chk('A3 CAT_BY['+c.k+']',T.CAT_BY[c.k]===c||(T.CAT_BY[c.k]&&T.CAT_BY[c.k].k===c.k));
 chk('A4 tipo válido '+c.k,['scatter','obstacle','area'].includes(c.type));chk('A5 mv válido '+c.k,['open','difficult','impassable'].includes(c.mv));chk('A6 cobertura válida '+c.k,['none','light','heavy'].includes(c.cover));
 chk('A7 altura>0 y máx≥1 (las ocultas de Bespin: máx 0) '+c.k,c.h>0&&(c.hid?c.max===0:c.max>=1));chk('A8 casco ≥3 puntos y área>0.5 '+c.k,c.hull.length>=3&&Math.abs(area(c.hull))>0.5);chk('A9 casco convexo '+c.k,isConvex(c.hull));
 chk('A10 casco cabe en un tablero de 36" ('+c.k+')',c.hull.every(p=>Math.abs(p[0])<=18&&Math.abs(p[1])<=18));chk('A11 modelo no vacío (ocultas: null) '+c.k,c.hid?c.model===null:(typeof c.model==='string'&&c.model.length>2))}
chk('A12 MAX_PIECES = 14',T.MAX_PIECES===14);chk('A13 SEG=6 y siluetas small<large',T.SEG===6&&T.SIL.small<T.SIL.large&&T.SIL.small>1&&T.SIL.large<3.5);
// segmentos de altura
for(const [h,e] of [[0,1],[0.6,1],[5.99,1],[6,1],[6.01,2],[12,2],[12.5,3],[18,3],[18.01,4]])chk('B1 hseg('+h+')='+e,T.hseg(h)===e);
// rot
for(let i=0;i<60;i++){const a=rnd()*6.283,x=rnd()*30,y=rnd()*30,p=[rnd()*10-5,rnd()*10-5];const r=T.rot([p],x,y,a)[0];const ex=[x+p[0]*Math.cos(a)-p[1]*Math.sin(a),y+p[0]*Math.sin(a)+p[1]*Math.cos(a)];
 chk('B2 rot coincide con la fórmula',Math.hypot(r[0]-ex[0],r[1]-ex[1])<1e-9);chk('B3 rot conserva distancias al centro',Math.abs(Math.hypot(r[0]-x,r[1]-y)-Math.hypot(p[0],p[1]))<1e-9)}
chk('B4 rot 0 = traslación',JSON.stringify(T.rot([[1,2]],5,5,0)[0].map(v=>+v.toFixed(9)))==='[6,7]');
// inPoly vs winding en cascos reales rotados, puntos aleatorios
let dif=0,tot=0;for(const c of CAT){for(let k=0;k<3;k++){const P=T.rot(c.hull,20,20,rnd()*6.283);for(let i=0;i<150;i++){const p=[20+rnd()*24-12,20+rnd()*24-12];tot++;if(T.inPoly(p,P)!==wind(p,P))dif++}}}
chk('C1 inPoly = winding number ('+tot+' puntos, '+dif+' diferencias)',dif===0);
// satOverlap vs intersección independiente
let d2=0,t2=0,hit=0;for(let i=0;i<3000;i++){const a=CAT[Math.floor(rnd()*CAT.length)],b=CAT[Math.floor(rnd()*CAT.length)];const A=T.rot(a.hull,15+rnd()*6,15+rnd()*6,rnd()*6.283),B=T.rot(b.hull,15+rnd()*14,15+rnd()*14,rnd()*6.283);t2++;const e=polyX(A,B),g=T.satOverlap(A,B,0);if(g)hit++;if(e!==g)d2++}
chk('C2 satOverlap = intersección de polígonos convexos ('+t2+' pares, '+d2+' diferencias, '+hit+' solapes)',d2===0&&hit>100&&hit<t2-100);
// satOverlap con separación
const sq=(x,y,s)=>[[x,y],[x+s,y],[x+s,y+s],[x,y+s]];
chk('C3 cuadrados separados 1" no solapan con gap 0',T.satOverlap(sq(0,0,2),sq(3,0,2),0)===false);chk('C4 …pero sí con gap 1,5',T.satOverlap(sq(0,0,2),sq(3,0,2),1.5)===true);chk('C5 cuadrados que se tocan no solapan',T.satOverlap(sq(0,0,2),sq(2,0,2),0)===false);chk('C6 cuadrados que se cruzan solapan',T.satOverlap(sq(0,0,2),sq(1,1,2),0)===true);
// toolHits vs muestreo denso
let d3=0,t3=0;for(let i=0;i<1500;i++){const c=CAT[Math.floor(rnd()*CAT.length)];const P=T.rot(c.hull,20,20,rnd()*6.283),a=[rnd()*40,rnd()*40],b=[rnd()*40,rnd()*40],w=rnd()*1.5;
 const e=T.toolHits(a,b,w,P);let dmin=Infinity,inside=false;for(let s=0;s<=400;s++){const p=[a[0]+(b[0]-a[0])*s/400,a[1]+(b[1]-a[1])*s/400];if(wind(p,P))inside=true;for(let k=0;k<P.length;k++){const q=P[k],r=P[(k+1)%P.length];const dx=r[0]-q[0],dy=r[1]-q[1];let u=((p[0]-q[0])*dx+(p[1]-q[1])*dy)/(dx*dx+dy*dy||1);u=Math.max(0,Math.min(1,u));dmin=Math.min(dmin,Math.hypot(p[0]-q[0]-u*dx,p[1]-q[1]-u*dy))}}
 const ref=inside||dmin<=w;t3++;if(e!==ref&&Math.abs(dmin-w)>0.05)d3++}
chk('C7 toolHits = muestreo denso del segmento ('+t3+' casos, '+d3+' diferencias)',d3===0);
// make / checkPlace
for(const b of T.BESPIN)chk('A14 Bespin '+b[0]+' usa una pieza del catálogo',!!T.CAT_BY[b[0]]&&b[4].length>=3);
const rock=CAT.find(c=>c.type==='scatter'&&!c.hid);const m=T.make(rock.k,10.123,12.456,0.5,'t1',0);
chk('D1 make: poly con 2 decimales, altura/tipo del catálogo',m.h===rock.h&&m.type===rock.type&&m.cover===rock.cover&&m.poly.every(p=>Math.abs(p[0]*100-Math.round(p[0]*100))<1e-6));
chk('D2 make: centro y owner',m.cx===10.123&&m.cy===12.456&&m.owner===0&&m.id==='t1');
chk('D3 make: poly = rot del casco',(()=>{const P=T.rot(rock.hull,10.123,12.456,0.5);return P.every((p,i)=>Math.abs(p[0]-m.poly[i][0])<0.006&&Math.abs(p[1]-m.poly[i][1])<0.006)})());
const S0={terrain:[]};chk('E1 checkPlace en zona libre = null',T.checkPlace(S0,rock.k,18,18,0,36,36,[])===null);
chk('E2 fuera del campo (borde)',T.checkPlace(S0,rock.k,0.5,18,0,36,36,[])==='fuera del campo'&&T.checkPlace(S0,rock.k,18,35.8,0,36,36,[])==='fuera del campo');
chk('E3 pieza desconocida',T.checkPlace(S0,'nope',18,18,0,36,36,[])==='pieza desconocida');
const S1={terrain:[T.make(rock.k,18,18,0,'a',0)]};chk('E4 solapa otra pieza',T.checkPlace(S1,rock.k,18.5,18,0,36,36,[])==='solapa otra pieza de terreno');chk('E5 lejos no solapa',T.checkPlace(S1,rock.k,30,30,0,36,36,[])===null);
chk('E6 las barricadas no cuentan como solape',T.checkPlace({terrain:[Object.assign(T.make(rock.k,18,18,0,'a',0),{barricade:true})]},rock.k,18,18,0,36,36,[])===null);
chk('E7 un POI dentro de la pieza se rechaza',T.checkPlace(S0,rock.k,18,18,0,36,36,[[18,18]])==='cubre un POI');
chk('E8 un POI a <1,5" del borde se rechaza',/demasiado cerca/.test(T.checkPlace(S0,rock.k,18,18,0,36,36,[[18+Math.max(...rock.hull.map(p=>p[0]))+1,18]])||''));
chk('E9 un POI a >1,5" del borde se acepta',T.checkPlace(S0,rock.k,18,18,0,36,36,[[18+Math.max(...rock.hull.map(p=>p[0]))+1.6,18]])===null);
// mvOf / isObst
chk('F1 mvOf por clase de unidad (g/r) y por defecto',T.mvOf({mv:'open',mvc:{g:'impassable'}},'g')==='impassable'&&T.mvOf({mv:'open',mvc:{g:'impassable'}},'r')==='open'&&T.mvOf({mv:'difficult'})==='difficult'&&T.mvOf({})==='open');
chk('F2 isObst: obstáculo no impasable',T.isObst({type:'obstacle',mv:'open'})===true&&T.isObst({type:'obstacle',mv:'impassable'})===false&&T.isObst({type:'scatter',mv:'open'})===false);
U.push('Solo geometría y catálogo; el movimiento (Climb, difícil, silueta) se verifica en B9 y en los oráculos de movimiento/tests; maps.js en el oráculo 296');
const out=['ORÁCULO 307 (terrain.js: catálogo y geometría): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
