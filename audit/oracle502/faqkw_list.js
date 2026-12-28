const fs=require('fs'),path=require('path');
const R0=path.join(__dirname,'../../');
const F=require(R0+'data/faq.json');
let src='';
for(const f of fs.readdirSync(R0+'js')){ if(/\.test\.js$/.test(f)||!/\.js$/.test(f)||f==='sw.js')continue; src+='\n'+fs.readFileSync(R0+'js/'+f,'utf8'); }
const none=[],few=[];
for(const k of Object.keys(F.kw)){
  const base=k.replace(/\s*\d+$/,'').replace(/[:].*$/,'');
  const re=new RegExp(base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g');
  const n=(src.match(re)||[]).length;
  const txt=JSON.stringify(F.kw[k]);
  (n===0?none:n<=2?few:[]).push(k+' ['+n+'] len'+txt.length);
}
console.log('SIN CONSUMIDOR',none.length);console.log(none.join('\n'));
console.log('POCOS',few.length);console.log(few.join('\n'));
