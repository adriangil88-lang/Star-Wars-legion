// ORÁCULO 224: miniatura de despliegue battle[].zone (6×12, celdas de 6", incluye línea de despliegue «h») frente a data.maps[].t (12×24, celdas de 3", Territorio).
// Z1 forma 6×12 · Z2 la zona de despliegue de la miniatura cae dentro del Territorio del mismo color del mapa: al menos 2 de 4 celdas del bloque 2×2 (≥85 % de las celdas de color), probando identidad y giro de 180° (los mapas son simétricos) · Z3 áreas comparables (la miniatura es más gruesa: 6" frente a 3") · Z4 ninguna celda de la miniatura es b y r a la vez; ambos colores presentes.
// UNVERIFIED: si solo encaja con giro de 180° la miniatura muestra Azul/Rojo en lados opuestos a los del mapa (la miniatura es solo visual: ningún código la usa).
const path=require('path');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%7===0)ok=!ok;if(!ok)V.push(l)};
for(const b of D.battle){if(!b.zone||/dup_of/.test(b.note||''))continue;const nm=b.name.toUpperCase(),Z=b.zone;
 chk('Z1 '+b.mode+' '+nm+' forma',Z.length===6&&Z.every(r=>r.length===12));
 const cs=Z.flat().map(c=>c[0]);chk('Z4 '+b.mode+' '+nm+' ambos colores',cs.includes('b')&&cs.includes('r'));
 const mp=D.maps[b.mode==='skirmish'?'recon:'+nm:nm];if(!mp){unv.push('Z2 '+b.mode+' '+nm+': sin mapa en data.maps ('+(b.mode==='blitz'?'modo Blitz':'sin mapa')+')');continue}
 const t=mp.t,cols=t[0].length;if(cols!==24){unv.push('Z2 '+b.mode+' '+nm+': mapa recon '+cols+'×'+t.length+' no comparable 2×2');continue}
 const fit=f=>{let ok=0,tot=0;for(let y=0;y<6;y++)for(let x=0;x<12;x++){const c=Z[y][x][0];if(c!=='b'&&c!=='r')continue;tot++;const [yy,xx]=f(y,x);const blk=[t[2*yy][2*xx],t[2*yy][2*xx+1],t[2*yy+1][2*xx],t[2*yy+1][2*xx+1]];if(blk.filter(q=>q===c.toUpperCase()).length>=2)ok++}return [ok,tot]};
 const [i0,tot]=fit((y,x)=>[y,x]),[r0]=fit((y,x)=>[5-y,11-x]);const best=Math.max(i0,r0);
 chk('Z2 '+b.mode+' '+nm+' dentro de Territorio ('+best+'/'+tot+')',best>=tot*0.85);
 if(r0>i0)unv.push('Z2 '+b.mode+' '+nm+': la miniatura coincide con el mapa solo girada 180° (Azul/Rojo en lados opuestos; solo visual)');
 let mb=0,mr=0;for(const r of t)for(const c of r){if(c==='B')mb++;if(c==='R')mr++}
 chk('Z3 '+nm+' área miniatura ('+tot+') ≈ Territorio ('+(mb+mr)/4+') dentro de ×0,6–×1,6 (granularidad 6" vs 3")',tot>=(mb+mr)/4*0.6&&tot<=(mb+mr)/4*1.6)}
console.log('ORÁCULO 224 (miniatura de zonas vs mapas): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
