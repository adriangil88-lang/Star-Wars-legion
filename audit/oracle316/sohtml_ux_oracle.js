// Oráculo 316: UX móvil de specops.html (iPhone 14 Pro 393×852): viewport/safe-area, zonas táctiles 44 px, tamaños de letra, manifest e iconos; mismo listón que index.html (oráculos 235/238)
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%5===0)ok=!ok;if(!ok)V.push(m)}
const idx=fs.readFileSync(R+'index.html','utf8'),so=fs.readFileSync(R+'specops.html','utf8');
const css=h=>[...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');
const cs=css(so),ci=css(idx);
for(const [nm,h] of [['index.html',idx],['specops.html',so]]){
 chk(nm+' H1 lang="es"',/<html[^>]*lang="es"/.test(h));
 chk(nm+' H2 meta charset utf-8',/<meta charset="utf-8">/i.test(h));
 chk(nm+' H3 viewport con width=device-width y viewport-fit=cover',/name="viewport"[^>]*width=device-width/.test(h)&&/viewport-fit=cover/.test(h));
 chk(nm+' H4 viewport no bloquea el zoom (sin user-scalable=no ni maximum-scale<2)',!/user-scalable=no/.test(h)&&!/maximum-scale=1(\.0)?[,"]/.test(h));
 chk(nm+' H5 apple-touch-icon y theme-color',/rel="apple-touch-icon"/.test(h)&&/name="theme-color"/.test(h));
 chk(nm+' H6 enlace al manifest',/rel="manifest"/.test(h));
 chk(nm+' H7 apple-mobile-web-app-capable',/apple-mobile-web-app-capable/.test(h))}
chk('S1 specops.html respeta el área segura (env(safe-area-inset-…)) a izquierda/derecha/abajo',/safe-area-inset-left/.test(cs)&&/safe-area-inset-right/.test(cs)&&/safe-area-inset-bottom/.test(cs));
chk('S2 specops.html: botones y selectores con altura táctil ≥ 44 px',/(select|button)[^{}]*\{[^}]*min-height:\s*44px/.test(cs));
const fs2=[...cs.matchAll(/font(?:-size)?:\s*(?:[a-z0-9 ]*\s)?(\d+(?:\.\d+)?)px/g)].map(m=>+m[1]);
chk('S3 specops.html: ninguna letra por debajo de 12 px ('+fs2.join(',')+')',fs2.length>0&&fs2.every(x=>x>=12));
chk('S4 el canvas tiene touch-action:none (gestos propios sin scroll)',/canvas[^{}]*\{[^}]*touch-action:\s*none/.test(cs));
chk('S5 el canvas ocupa el ancho disponible en móvil (width:100%)',/canvas[^{}]*\{[^}]*width:\s*100%/.test(cs));
chk('S6 index.html tiene la misma regla de 44 px (referencia)',/min-height:\s*44px/.test(ci));
chk('S7 el contenido no se desborda: body sin ancho fijo en px > 393',!/body\s*\{[^}]*width:\s*(\d{4,}|[4-9]\d\d)px/.test(cs));
// botones creados desde JS/HTML sin pasar por la regla global (estilos en línea con altura menor)
const small=[...so.matchAll(/<button[^>]*style="[^"]*(?:height|padding):\s*(\d+)px[^"]*"/g)].filter(m=>+m[1]<10);
chk('S8 ningún botón con estilo en línea más pequeño que el listón',small.length===0);
U.push('Análisis estático del CSS: no se mide el diseño real renderizado ni el tamaño de los botones añadidos dinámicamente por el 3D');
const out=['ORÁCULO 316 (UX móvil de specops.html): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
