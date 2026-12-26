// ORÁCULO 220: distancias y herramientas de medición (reglamento DOC61 p.11: segmentos de 6", Half-Range 3", Melee = contacto de peana).
// G1 rangeBand frente a modelo independiente (barrido d=0..40 paso 0,01 y en cada frontera 6k±ε) · G2 withinRange/withinHalf con círculos separados d exacto · G3 plantillas: pequeña 75/125/175 mm, con muesca −6 mm, monótonas y clamp 1..3 · G4 canMoveTo ⇔ gap ≤ plantilla · G5 inContact con peanas tangentes
const path=require('path');const R0=path.join(__dirname,'../../');const G=require(R0+'js/geometry.js');
let N=0,V=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%251===0)ok=!ok;if(!ok)V.push(l)};
const model=d=>{if(d<=0.02)return 0;const k=Math.ceil(d/6-1e-9);return k>5?6:k};
for(let i=0;i<=4000;i++){const d=i/100;chk('G1 d='+d,G.rangeBand(d)===model(d))}
for(let k=1;k<=6;k++){chk('G1 frontera '+6*k+' dentro',G.rangeBand(6*k)===Math.min(k,6)||k===6&&G.rangeBand(36)===6);chk('G1 frontera '+6*k+'+0.01',G.rangeBand(6*k+0.01)===Math.min(k+1,6))}
const C=(x,r=0.5)=>({t:'c',x,y:0,r});
for(const g of [0.5,1,2.99,3,3.01,5.99,6,6.01,12,18,24,30,30.01]){const A=C(0),B=C(1+g);chk('G2 gap '+g+' half',G.withinHalf(A,B)===(g<=3+1e-6));for(let n=1;n<=5;n++)chk('G2 gap '+g+' R'+n,G.withinRange(A,B,n)===(g<=6*n+1e-6))}
const mm=[75,125,175],nmm=[69,119,169];for(let s=1;s<=3;s++){chk('G3 small '+s,Math.abs(G.templateLen(s,false)-mm[s-1]/25.4)<1e-9);chk('G3 notched '+s,Math.abs(G.templateLen(s,true)-nmm[s-1]/25.4)<1e-9)}
chk('G3 clamp bajo',G.templateLen(0,false)===G.templateLen(1,false));chk('G3 clamp alto',G.templateLen(7,false)===G.templateLen(3,false));chk('G3 monótona',G.templateLen(1)<G.templateLen(2)&&G.templateLen(2)<G.templateLen(3));
for(let s=1;s<=3;s++)for(const nt of [false,true]){const L=G.templateLen(s,nt);for(const e of [-0.05,-1e-3,0,1e-3,0.05]){chk('G4 s'+s+(nt?'n':'')+' '+e,G.canMoveTo(C(0),C(1+L+e),s,0,nt)===(e<=1e-6))}}
chk('G4 modificador +1',G.canMoveTo(C(0),C(1+G.templateLen(2)),1,1,false));
chk('G5 tangentes contacto',G.inContact(C(0),C(1)));chk('G5 separadas 0,1 no contacto',!G.inContact(C(0),C(1.1)));chk('G5 rangeBand contacto=0',G.rangeBand(G.gap(C(0),C(1)))===0);
console.log('ORÁCULO 220 (geometría de medición): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: 1');if(process.env.LIST)console.log('  - longitudes de las herramientas de Speed (75/125/175 mm) tomadas de la fórmula del mod TTS, el reglamento no da cifras en mm');
