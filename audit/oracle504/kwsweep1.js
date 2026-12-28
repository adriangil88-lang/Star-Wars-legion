const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
const D=require(R0+'data/data.json');
let src='';for(const f of fs.readdirSync(R0+'js')){if(/\.test\.js$/.test(f)||!/\.js$/.test(f)||f==='sw.js'||f==='maps.js'||f==='i18n.js')continue;src+='\n'+fs.readFileSync(R0+'js/'+f,'utf8').split('\n').filter(l=>!/^const KWOK=/.test(l)).join('\n')}
const kws={};
const add=(k,w)=>{k=k.replace(/\s*\(.*?\)\s*$/,'').replace(/\s*\d+$/,'').replace(/:.*$/,'').trim();if(!k||k.length<3)return;(kws[k]=kws[k]||new Set()).add(w)};
for(const u of D.units)for(const k of u.kw||[])add(k,'U:'+u.name);
const GAIN=/(?:gains?|has|have)\s+((?:[A-Z][A-Za-z'’-]+(?: [A-Z][A-Za-z'’-]+)*)(?: \d+)?)(?:[.,;]| and\b)/g;
for(const u of D.upgrades){let m;GAIN.lastIndex=0;const t=u.txt||'';while(m=GAIN.exec(t))add(m[1],'G:'+u.name)}
const out=[];
for(const k of Object.keys(kws)){const re=new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');const n=(src.match(new RegExp(re.source,'gi'))||[]).length;if(n<=1)out.push(k+' '+n+' ['+[...kws[k]].slice(0,3).join('; ')+']')}
console.log(Object.keys(kws).length+' keywords, sin mención fuera de KWOK: '+out.length);console.log(out.join('\n'));
