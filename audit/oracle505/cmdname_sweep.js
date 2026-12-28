const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
const D=require(R0+'data/data.json');
let src='';for(const f of fs.readdirSync(R0+'js')){if(/\.test\.js$/.test(f)||!/\.js$/.test(f)||f==='sw.js'||f==='maps.js')continue;src+='\n'+fs.readFileSync(R0+'js/'+f,'utf8')}
const nz=s=>s.toLowerCase().replace(/[’`]/g,"'");const S=nz(src);const out=[],seen=new Set();
D.commands.forEach((c,i)=>{if(seen.has(c.name))return;seen.add(c.name);if(S.includes(nz(c.name)))return;out.push(i+' '+c.name+' ['+(c.pip||'')+'] '+(c.txt||'').slice(0,140).replace(/\s+/g,' '))});
console.log('cartas de mando sin mención por nombre: '+out.length+' de '+seen.size);console.log(out.join('\n'));
