// ORÁCULO 240: contraste WCAG de colores literales. Para cada regla CSS (index.html y js/*.js; troceo por '}', sin regex pesada) con `color:#rrggbb` y `background(-color)?:#rrggbb[aa]` (o gradiente: primer color) en la misma regla, el contraste debe ser ≥ 3 (mínimo tolerado para texto grande/UI) y se cuenta cuántas quedan <4.5. Fondos con alfa se componen sobre --bg (#06080f). L1 ratio≥3 para todas · L2 informe de reglas entre 3 y 4.5 (UNVERIFIED: texto grande/negrita puede bastar) · L3 sanity de la fórmula.
const fs=require('fs');const R=__dirname+'/../../';
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%9===0)ok=!ok;if(!ok)V.push(l)};
const pc=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const a=h.length>=8?parseInt(h.slice(6,8),16)/255:1;return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).concat([a])};
const over=(f,b)=>[0,1,2].map(i=>Math.round(f[i]*f[3]+b[i]*(1-f[3])));
const lum=c=>{const v=c.slice(0,3).map(x=>x/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
chk('L3 negro/blanco=21',Math.abs(cr([0,0,0],[255,255,255])-21)<1e-9);
const BG=[6,8,15,1];const files=['index.html'].concat(fs.readdirSync(R+'js').filter(f=>/\.js$/.test(f)&&!/test\.js$/.test(f)).map(f=>'js/'+f));
let n=0,mid=[],pairs=0;const H='#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])';
const cRe=new RegExp('(?:^|[;{\\s])color\\s*:\\s*'+H),bRe=new RegExp('background(?:-color)?\\s*:\\s*(?:[a-z-]+\\()?[^;#]*?'+H);
for(const f of files){const s=fs.readFileSync(R+f,'utf8');for(const part of s.split('}')){const i=part.lastIndexOf('{');if(i<0)continue;const body=part.slice(i+1);if(body.length>500||body.indexOf('{')>=0)continue;const sel=part.slice(0,i).split('{').pop().split(/[;`'"]/).pop().trim().replace(/\s+/g,' ').slice(0,60);const c=cRe.exec(body),b=bRe.exec(body);if(!c||!b)continue;pairs++;const bg=over(pc('#'+b[1]),BG),fg=over(pc('#'+c[1]),bg);const r=cr(fg,bg);chk('L1 '+f+' «'+sel+'» color #'+c[1]+' sobre #'+b[1]+' = '+r.toFixed(2)+' (<3)',r>=3);if(r<4.5)mid.push(f+' «'+sel+'» '+r.toFixed(2))}}
chk('L0 se encontraron pares color/fondo ('+pairs+')',pairs>=10);
unv.push('L2 '+mid.length+' reglas con contraste entre 3 y 4.5 (aceptable solo para texto grande/negrita/iconos): '+mid.slice(0,10).join('; '));
unv.push('L4 solo reglas con color y fondo literales en la misma regla; heredados, variables CSS (var(--)) y texto sobre imágenes no se evalúan');
console.log('ORÁCULO 240 (contraste de colores literales): '+N+' comprobaciones, '+pairs+' pares');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x.slice(0,500)));
