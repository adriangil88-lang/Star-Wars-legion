// ORÁCULO 221: peanas y campo. B1 toda unidad vigente tiene base conocida (size) · B2 diámetros circulares (small 27, medium 50, large 70, huge 100, laat 120, epic 150 mm) y rectángulos (long 100×175, snail 100×200 mm) frente a la tabla oficial del mod · B3 baseShape: círculo → radio d/2 en cualquier ángulo; rectángulo: lados exactos, largo a lo largo del rumbo, rotación conserva lados y centro · B4 medium+Vehicle → medium_vehicle y el resto sin cambio · B5 gap simétrico, 0 en contacto y = distancia centro-centro − radios (círculos) · B6 FIELD: standard 72×36, skirmish y recon 36×36; los mapas de data.maps caben en el campo (celdas de 3") y los POI quedan dentro · B7 vehículos con base circular/rectangular coherente con el tipo.
const path=require('path');const R0=path.join(__dirname,'../../');const G=require(R0+'js/geometry.js');const D=require(R0+'data/data.json');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%53===0)ok=!ok;if(!ok)V.push(l)};
const MM=1/25.4,OFF={small:[27],medium:[50],medium_vehicle:[50],large:[70],huge:[100],laat:[120],epic:[150],snail:[100,200],long:[100,175]};
const near=(a,b)=>Math.abs(a-b)<1e-9;
const U=D.units.filter(u=>!u.old&&!u.retired&&!u.dup_of);
for(const u of U){const k=G.baseKey(u);chk('B1 '+u.name+' base '+u.size,k in OFF)}
for(const [k,v] of Object.entries(OFF)){chk('B2 tabla '+k,JSON.stringify(G.BASES[k].map(x=>Math.round(x*25.4)))===JSON.stringify(v));
 for(const a of [0,0.3,1.5707963,3,-2.2]){const s=G.baseShape(k,5,7,a);
  if(v.length===1){chk('B3 '+k+' círculo r a='+a,s.t==='c'&&near(s.r,v[0]*MM/2)&&s.x===5&&s.y===7)}
  else{chk('B3 '+k+' rect '+a,s.t==='p'&&s.pts.length===4);const P=s.pts,d=(i,j)=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);
   chk('B3 '+k+' lados '+a,near(d(0,1),v[1]*MM)&&near(d(1,2),v[0]*MM)&&near(d(2,3),v[1]*MM)&&near(d(3,0),v[0]*MM));
   const cx=P.reduce((q,p)=>q+p[0],0)/4,cy=P.reduce((q,p)=>q+p[1],0)/4;chk('B3 '+k+' centro '+a,near(cx,5)&&near(cy,7));
   const ex=(P[1][0]-P[0][0])/d(0,1),ey=(P[1][1]-P[0][1])/d(0,1);chk('B3 '+k+' largo a lo largo del rumbo '+a,near(ex,Math.cos(a))&&near(ey,Math.sin(a)))}}}
chk('B4 medium vehículo',G.baseKey({size:'medium',type:'Ground Vehicle '})==='medium_vehicle'&&G.baseKey({size:'medium',type:'Repulsor Vehicle'})==='medium_vehicle');chk('B4 medium trooper',G.baseKey({size:'medium',type:'Creature Trooper'})==='medium');chk('B4 large vehículo intacto',G.baseKey({size:'large',type:'Ground Vehicle'})==='large');
for(const k of Object.keys(OFF))for(const j of Object.keys(OFF)){const A=G.baseShape(k,0,0,0.4),B=G.baseShape(j,4,3,1.1);chk('B5 simétrico '+k+'/'+j,near(G.gap(A,B),G.gap(B,A)))}
for(const k of ['small','medium','large','huge']){const r=G.BASES[k][0]/2;chk('B5 círculos '+k,near(G.gap(G.baseShape(k,0,0,0),G.baseShape(k,10,0,0)),10-2*r));chk('B5 contacto '+k,G.gap(G.baseShape(k,0,0,0),G.baseShape(k,2*r,0,0))<1e-9)}
chk('B5 rect contra rect solapado=0',G.gap(G.baseShape('long',0,0,0),G.baseShape('long',1,0,0))===0);
const F=G.FIELD;chk('B6 standard',F.standard[0]===72&&F.standard[1]===36);chk('B6 skirmish',F.skirmish[0]===36&&F.skirmish[1]===36);chk('B6 recon',F.recon[0]===36&&F.recon[1]===36);
for(const [nm,m] of Object.entries(D.maps)){const rows=m.t.length,cols=m.t[0].length;const fmt=/^recon:/.test(nm)?'recon':/^skirm|^sk:/i.test(nm)?'skirmish':'standard';
 chk('B6 '+nm+' filas uniformes',m.t.every(r=>r.length===cols));
 const W=cols*3,H=rows*3;if(fmt==='standard')chk('B6 '+nm+' tamaño '+W+'x'+H+' = 72x36',W===72&&H===36);else if(W===72&&H===36)unv.push('B6 '+nm+': mapa 72×36 asignado heurísticamente a '+fmt);else chk('B6 '+nm+' tamaño '+W+'x'+H+' cabe en '+fmt,W<=F[fmt][0]&&H<=F[fmt][1]);
 for(const p of m.poi||[])chk('B6 '+nm+' POI '+p+' dentro',p[0]>=0&&p[1]>=0&&p[0]<=W&&p[1]<=H)}
for(const u of U){const t=u.type.trim(),k=G.baseKey(u);if(/Vehicle$/.test(t)&&k==='small')chk('B7 vehículo con base small '+u.name,false);
 if(!/Vehicle$/.test(t)&&['laat','epic','snail','long'].includes(k))unv.push('B7 '+u.name+' ('+t+') con base '+k+' no vehículo')}
console.log('ORÁCULO 221 (peanas y campo): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+(unv.length+1));if(process.env.LIST){unv.forEach(x=>console.log('  - '+x));console.log('  - diámetros de peana tomados de la tabla del mod TTS (el reglamento no da mm)')}
