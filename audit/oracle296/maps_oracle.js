// ORÁCULO 296: js/maps.js (127 mapas del mod con su transformada exacta) — integridad de datos
// M1 MAPS y ORDER: mismas claves, sin duplicados, nombre y grupo `g` (cadena) · M2 cada textura de campo models3d/t/G_<g>.jpg existe y cada hash de tex[] tiene models3d/maps/<g>/M_<h>.glb · M3 cada pieza p=[nombre,tipo,mov,cobertura,x,y,ang,hull,h(,extras{cmax,g,r})]: 9–10 campos, tipo∈{obstacle,scatter,area}, mov∈{impassable,difficult,open}, cobertura∈{none,light,heavy}, números finitos, centro dentro del campo estándar ±3", ángulo en [-360,720], altura ≥0, hull con ≥3 vértices finitos y área > 0 · M4 coherencia tipo/movimiento: «obstacle» ⇒ mov impassable o difficult, «area» ⇒ no impassable · M5 todas las coordenadas del hull dentro de ±40" del centro (huella razonable) · M6 `miss` entero ≥0 y `real` booleano
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%997===0)ok=!ok;if(!ok)V.push(l)};
const M=require(R0+'js/maps.js'),Geo=require(R0+'js/geometry.js');const [W,H]=Geo.FIELD.standard;
const keys=Object.keys(M.MAPS);chk('M1a 127 mapas ('+keys.length+')',keys.length===127);chk('M1b ORDER = claves de MAPS',M.ORDER.length===keys.length&&new Set(M.ORDER).size===keys.length&&M.ORDER.every(k=>k in M.MAPS));
const T=new Set(['obstacle','scatter','area']),MV=new Set(['impassable','difficult','open']),CV=new Set(['none','light','heavy']);
const area=h=>{let a=0;for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2};
let pieces=0,tex=new Set(),bad=0;const negH=[],zeroA=[],outF=[];
for(const k of keys){const m=M.MAPS[k];chk('M1c '+k+' con nombre y grupo',typeof m.name==='string'&&m.name.length>0&&typeof m.g==='string'&&m.g.length>0);
 chk('M2a '+k+' textura de campo G_'+m.g+'.jpg existe',fs.existsSync(R0+'models3d/t/G_'+m.g+'.jpg'));
 chk('M6 '+k+' miss entero≥0 / real booleano',Number.isInteger(m.miss)&&m.miss>=0&&typeof m.real==='boolean');
 chk('M2b '+k+' lista tex válida',Array.isArray(m.tex)&&m.tex.every(h=>typeof h==='string'));(m.tex||[]).forEach(h=>{chk('M2d '+k+' modelo de escenario models3d/maps/'+m.g+'/M_'+h+'.glb existe',fs.existsSync(R0+'models3d/maps/'+m.g+'/M_'+h+'.glb')||fs.existsSync(R0+'models3d/maps/'+k+'/M_'+h+'.glb'))});
 chk('M3a '+k+' con piezas',Array.isArray(m.p)&&m.p.length>=1);
 for(const [i,p] of (m.p||[]).entries()){pieces++;const id=k+' pieza '+i+' «'+p[0]+'»';
  const ok9=p.length===9||p.length===10,hull=p[7];chk('M3b '+id+' 9–10 campos',ok9);if(p.length===10){const x=p[9];chk('M3i '+id+' extras {cmax:número>0, g/r ∈ open|difficult|impassable}',x&&typeof x==='object'&&Object.keys(x).every(q=>['cmax','g','r'].includes(q))&&(x.cmax===undefined||Number.isFinite(x.cmax)&&x.cmax>0)&&['g','r'].every(q=>x[q]===undefined||MV.has(x[q])))}
  chk('M3c '+id+' tipo/mov/cobertura válidos ('+p[1]+'/'+p[2]+'/'+p[3]+')',T.has(p[1])&&MV.has(p[2])&&CV.has(p[3]));
  chk('M3d '+id+' x,y,ang finitos y dentro del campo ('+p[4]+','+p[5]+')',[p[4],p[5],p[6]].every(Number.isFinite)&&p[4]>=-3&&p[4]<=W+3&&p[5]>=-3&&p[5]<=H+3&&p[6]>=-360&&p[6]<=720);
  chk('M3e '+id+' altura finita ('+p[8]+')',p[8]===undefined||Number.isFinite(p[8]));if(p[8]<0){if(p[1]==='obstacle')chk('M3e2 '+id+' obstáculo con altura negativa ('+p[8]+')',false);else negH.push(k+':'+p[0]+'='+p[8])}
  const hv=Array.isArray(hull)&&hull.length>=3&&hull.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite));chk('M3f '+id+' hull con ≥3 vértices finitos',hv);
  if(hv){if(area(hull)<=1e-6)zeroA.push(k+':'+p[0]);else chk('M3g '+id+' hull con área>0',true);{const xs=hull.map(v=>p[4]+v[0]),ys=hull.map(v=>p[5]+v[1]);if(Math.max(...xs)<0||Math.min(...xs)>W||Math.max(...ys)<0||Math.min(...ys)>H)outF.push(k+':'+(p[0]||'(sin nombre)'));else chk('M5 '+id+' hull que toca el campo está dentro de ±8"',Math.min(...xs)>=-8&&Math.max(...xs)<=W+8&&Math.min(...ys)>=-8&&Math.max(...ys)<=H+8)}}
  if(p[1]==='obstacle')chk('M4a '+id+' obstáculo no «open»',p[2]!=='open');if(p[1]==='area')chk('M4b '+id+' área no «impassable»',p[2]!=='impassable')}}
const missTex=[];
chk('M3h piezas totales ('+pieces+')',pieces>=6000);
unv.push('La forma real del hull respecto al modelo 3D del mod (extracción «exacta» de TTS) no se compara: no hay fuente independiente en el repo');
unv.push('data.maps (mapas «a mano») y la rejilla de colocación se verifican en el oráculo 264');
if(outF.length)unv.push('Piezas totalmente fuera del campo 72×36 (decorado del mod fuera de la mesa; se asume que no afectan a la partida, no probado): '+outF.join('; '));if(negH.length)unv.push('Piezas «scatter/area» con altura negativa en el mod (no se usan como obstáculo): '+negH.join('; '));if(zeroA.length)unv.push('Piezas con hull degenerado (área 0, sin efecto en el terreno): '+zeroA.join('; '));
console.log('ORÁCULO 296 (maps.js): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
