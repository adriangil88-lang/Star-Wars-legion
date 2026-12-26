// ORÁCULO 239: contraste WCAG AA de la paleta (:root de index.html). Cálculo independiente de luminancia relativa (sRGB lineal). W1 texto principal --tx sobre --bg/--bg2/--pn/--pn2 ≥ 4.5 · W2 texto atenuado --mut sobre los mismos fondos ≥ 4.5 (texto normal) · W3 --bad y --ok (avisos) sobre --bg/--pn ≥ 4.5 · W4 texto oscuro #1a1405 sobre --ac/--ac2 (botón principal) ≥ 4.5 · W5 --ac sobre --bg ≥ 4.5 · W6 --line (borde) sobre --bg ≥ 1.2 (solo orientativo). Referencia: fórmula WCAG 2.1; sanity: negro/blanco = 21.
const fs=require('fs');const h=fs.readFileSync(__dirname+'/../../index.html','utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%6===0)ok=!ok;if(!ok)V.push(l)};
const root=(h.match(/:root\{([^}]*)\}/)||[])[1]||'';const C={};root.split(';').forEach(x=>{const m=x.match(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/);if(m)C[m[1]]=m[2]});
const lum=hex=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
chk('W0 contraste negro/blanco = 21',Math.abs(cr('#000000','#ffffff')-21)<1e-9);chk('W0 paleta leída ('+Object.keys(C).length+' colores)',Object.keys(C).length>=10);
const bgs=['bg','bg2','pn','pn2'];const rep=[];
for(const b of bgs){for(const t of ['tx','mut']){const r=cr(C[t],C[b]);rep.push(t+'/'+b+'='+r.toFixed(2));chk('W1/W2 '+t+' sobre '+b+' = '+r.toFixed(2)+' (<4.5)',r>=4.5)}}
for(const t of ['bad','ok','ac']){for(const b of ['bg','pn']){const r=cr(C[t],C[b]);chk('W3/W5 '+t+' sobre '+b+' = '+r.toFixed(2)+' (<4.5)',r>=4.5)}}
for(const b of ['ac','ac2']){const r=cr('#1a1405',C[b]);chk('W4 texto oscuro sobre '+b+' = '+r.toFixed(2)+' (<4.5)',r>=4.5)}
chk('W6 borde --line distinguible de --bg',cr(C.line,C.bg)>=1.2);
unv.push('W7 solo se evalúan los pares de la paleta :root; los colores literales de js/*.js (HUD, popups) y el texto sobre imágenes no se evalúan');
console.log('ORÁCULO 239 (contraste WCAG AA): '+N+' comprobaciones ['+rep.join(' ')+']');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
