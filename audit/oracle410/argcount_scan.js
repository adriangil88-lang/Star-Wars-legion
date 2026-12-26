// Escaneo: funciones (js/*.js) llamadas con distinto número de argumentos según el sitio de llamada; lista las que tienen llamadas con MENOS argumentos que otras.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../js/');
const splitArgs=s=>{const o=[];let d=0,c='',q=null;for(const ch of s){if(q){c+=ch;if(ch===q)q=null;continue}if('\'"`'.includes(ch)){q=ch;c+=ch;continue}if('([{'.includes(ch))d++;if(')]}'.includes(ch))d--;if(ch===','&&d===0){o.push(c.trim());c=''}else c+=ch}if(c.trim())o.push(c.trim());return o};
const files=fs.readdirSync(R0).filter(x=>x.endsWith('.js')&&!/test/.test(x));const src={};files.forEach(f=>src[f]=fs.readFileSync(R0+f,'utf8'));
const callArgs=(s,i)=>{let d=0,j=i;for(;j<s.length;j++){if(s[j]==='(')d++;else if(s[j]===')'){d--;if(d===0)break}}return s.slice(i+1,j)};
const out=[];
for(const f of files){const s=src[f];const re=/function\s+(\w+)\s*\(([^)]*)\)/g;let m;while((m=re.exec(s))){const fn=m[1],params=splitArgs(m[2]);if(params.length<4)continue;const cnt={};
  const cre=new RegExp('(?<![\\w.])'+fn+'\\(','g');let c;while((c=cre.exec(s))){if(s.slice(c.index-9,c.index)==='function ')continue;const n=splitArgs(callArgs(s,c.index+fn.length)).length;(cnt[n]=cnt[n]||[]).push(s.slice(0,c.index).split('\n').length)}
  const ks=Object.keys(cnt).map(Number);if(ks.length>1&&ks.some(k=>k<params.length))out.push(f+' '+fn+'('+params.join(',')+') '+ks.map(k=>k+'args@'+cnt[k].slice(0,3).join('/')).join(' '))}}
console.log(out.join('\n'))
