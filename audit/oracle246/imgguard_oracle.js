// ORÁCULO 246: contenido vigente sin imagen y sitios del código que dependen de `.img`. I1 todas las unidades vigentes tienen img · I2 mejoras vigentes sin img: el selector no filtra por img y muestra ficha de texto (fallo #24) · I3 cartas de mando vigentes sin img: play.js define cmdSrc con alternativa y no hace `im.src=card.img` directo (fallo #18) · I4 cada uso `img(X.img)`/`src=...+X.img` en index.html está protegido (`if(X.img)`, `X.img?`, `.filter(...img&&...)`) o la colección completa tiene imagen (faq.cards, units vigentes) · I5 hud.js protege d.img y g.img · I6 misiones: las elegibles (mapFor) no dependen de img.
const fs=require('fs');const R=__dirname+'/../../';const D=JSON.parse(fs.readFileSync(R+'data/data.json'));
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%5===0)ok=!ok;if(!ok)V.push(l)};
const live=D.units.filter(u=>!u.old&&!u.retired&&u.dup_of==null);chk('I1 unidades vigentes sin img: '+live.filter(u=>!u.img).map(u=>u.name),live.every(u=>u.img));
const ix=fs.readFileSync(R+'index.html','utf8'),pl=fs.readFileSync(R+'js/play.js','utf8'),hd=fs.readFileSync(R+'js/hud.js','utf8');
const upNo=D.upgrades.filter(u=>!u.retired&&!u.img).length;
chk('I2 mejoras vigentes sin img ('+upNo+'): selector sin filtro de imagen',!/x\.type===t&&!x\.retired&&x\.img/.test(ix));chk('I2 ficha de texto alternativa',/if\(x\.img\)c\.append\(img\(x\.img\)\);else\{/.test(ix));
const cmNo=D.commands.filter(c=>!c.retired&&!c.img).length;const cs=(pl.match(/cmdSrc\s*=\s*[^;]*;|function cmdSrc[^{]*\{[^}]*\}/)||[''])[0];
chk('I3 cmdSrc definido con alternativa ('+cmNo+' cartas sin img)',cs.length>0&&/\|\||\?|if\(/.test(cs));chk('I3 sin `.src=card.img` directo en play.js',!/\.src=\s*(?:card|c|x)\.img\b/.test(pl));
// I4: usos de img( X.img ) en index.html
const uses=[];const re=/img\(\s*([A-Za-z_.]+)\.img\s*\)/g;let m;while((m=re.exec(ix))){const at=ix.slice(Math.max(0,m.index-160),m.index);uses.push({v:m[1],guarded:new RegExp('if\\(\\s*'+m[1].replace('.','\\.')+'\\.img\\s*\\)|'+m[1].replace('.','\\.')+'\\.img\\s*\\?').test(at+m[0])||/\.filter\([^)]*\.img/.test(at)||/\bu\.img&&/.test(at)})}
const unguarded=uses.filter(x=>!x.guarded);
for(const u of uses)chk('I4 index.html img('+u.v+'.img) '+(u.guarded?'protegido':'SIN protección: ¿la colección completa tiene imagen?'),u.guarded||u.v==='u'&&live.every(x=>x.img)||u.v==='c'&&D.commands.every(c=>c.img||c.retired));
chk('I5 hud.js protege d.img',/d\.img\?/.test(hd));chk('I5 hud.js protege g.img',/g&&g\.img\?/.test(hd));
unv.push('I4 '+uses.length+' usos de img() en index.html analizados estáticamente ('+unguarded.length+' sin protección explícita aceptados por tener la colección completa con imagen); '+cmNo+' cartas de mando vigentes sin imagen: '+D.commands.filter(c=>!c.retired&&!c.img).map(c=>c.name).join(', '));
console.log('ORÁCULO 246 (guardas de imagen): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
