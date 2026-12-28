const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
const D=require(R0+'data/data.json');
let src='';for(const f of fs.readdirSync(R0+'js')){if(/\.test\.js$/.test(f)||!/\.js$/.test(f)||f==='sw.js'||f==='maps.js')continue;src+='\n'+fs.readFileSync(R0+'js/'+f,'utf8')}
const nz=s=>s.toLowerCase().replace(/[’`]/g,"'");const S=nz(src);
const EFF=/\b(When|At the start|At the end|After|Before|During|While|expend this card|exhaust this card|flip this card|may|once per)\b/;
const out=[],seen=new Set();
D.upgrades.forEach((u,i)=>{if(!u.txt||u.retired||seen.has(u.name))return;seen.add(u.name);const t=u.txt.replace(/\[[^\]]*\]/g,'');if(!EFF.test(t))return;
 const base=nz(u.name).replace(/\s*\(.*?\)\s*$/,'');if(S.includes(base))return;out.push(i+' '+u.name+' ['+u.type+'] '+t.slice(0,150).replace(/\s+/g,' '))});
console.log('mejoras con texto de efecto y sin mención por nombre en js/: '+out.length);console.log(out.join('\n'));
