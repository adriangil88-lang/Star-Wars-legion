// Oráculo 317: accesibilidad estática de index.html y specops.html (nombre accesible de controles, alt de imágenes, ids únicos, contraste de los pares color/fondo declarados)
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%47===0)ok=!ok;if(!ok)V.push(m)}
const strip=h=>h.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'');
const lum=c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(x=>x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4));return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
const hex=c=>{c=c.trim().toLowerCase();if(/^#[0-9a-f]{3}$/.test(c))c='#'+c.slice(1).split('').map(x=>x+x).join('');return /^#[0-9a-f]{6}$/.test(c)?c:null};
for(const f of ['index.html','specops.html']){
 const h=fs.readFileSync(R+f,'utf8'),b=strip(h);
 // imágenes
 for(const m of b.matchAll(/<img\b[^>]*>/g))chk(f+' A1 <img> con alt: '+m[0].slice(0,80),/\balt=/.test(m[0]));
 // botones con nombre accesible
 for(const m of b.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)){const txt=m[2].replace(/<[^>]*>/g,'').trim();chk(f+' A2 <button> con nombre accesible: '+(txt||m[1]).slice(0,60),txt.length>0||/aria-label=|title=/.test(m[1]))}
 // enlaces
 for(const m of b.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)){const txt=m[2].replace(/<[^>]*>/g,'').trim();chk(f+' A3 <a> con nombre accesible: '+(txt||m[1]).slice(0,60),txt.length>0||/aria-label=|title=/.test(m[1]))}
 // campos de formulario con etiqueta
 for(const m of b.matchAll(/<(input|select|textarea)\b([^>]*)>/g)){if(/type=["']?(hidden|file|checkbox|radio|range)/.test(m[2])&&!/type=["']?(range)/.test(m[2]))continue;const id=(m[2].match(/\bid=["']?([\w-]+)/)||[])[1];
  const lab=/aria-label=|aria-labelledby=|title=|placeholder=/.test(m[2])||(id&&new RegExp('<label[^>]*for=["\']?'+id+'\\b').test(b));
  const wrapped=false;chk(f+' A4 <'+m[1]+'> '+(id||m[0].slice(0,40))+' con etiqueta/nombre accesible',lab)}
 // ids únicos
 const ids=[...b.matchAll(/\bid=["']?([\w-]+)/g)].map(m=>m[1]);const seen=new Set();for(const i of ids){chk(f+' A5 id único «'+i+'»',!seen.has(i));seen.add(i)}
 chk(f+' A6 <title> no vacío',/<title>[^<]{3,}<\/title>/.test(h));
 // contraste de los pares declarados en el CSS (color + background en la misma regla, hex)
 const css=[...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');
 let pairs=0;for(const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)){const col=(m[2].match(/(?:^|;)\s*color:\s*(#[0-9a-fA-F]{3,6})\b/)||[])[1],bg=(m[2].match(/background(?:-color)?:\s*(#[0-9a-fA-F]{3,6})\b/)||[])[1];const c=col&&hex(col),g=bg&&hex(bg);if(c&&g){pairs++;chk(f+' C1 contraste ≥ 3:1 en «'+m[1].trim().slice(0,40)+'» ('+c+' sobre '+g+' = '+cr(c,g).toFixed(1)+')',cr(c,g)>=3)}}
 U.push(f+': pares color/fondo analizados '+pairs+' (solo reglas con ambos colores en hex en la misma regla)')}
{const so=fs.readFileSync(R+'specops.html','utf8');for(const m of so.matchAll(/<select\b([^>]*)>/g))chk('specops.html A7 <select> creado por JS con aria-label: '+m[1].slice(0,30),/aria-label=|title=/.test(m[1]))}
U.push('Solo el HTML estático y el CSS en <style>: controles creados por JS (innerHTML) y el contraste de colores heredados o con variables no se analizan');
const out=['ORÁCULO 317 (accesibilidad estática de index.html y specops.html): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,200)));console.log(out.join('\n'));
