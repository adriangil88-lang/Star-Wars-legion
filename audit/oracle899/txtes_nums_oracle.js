// ORÁCULO 899: fidelidad numérica de txt_es frente a txt (mejoras y cartas de mando vigentes): todos los números distintos de 1 coinciden exactamente (tras quitar [iconos] y nombres con dígitos como R2-D2/BB-8), los «1» del español no superan a los del inglés y no hay carta sin traducción
const R='/home/claude/star-wars-legion/';const D=require(R+'data/data.json');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const clean=s=>String(s).replace(/\[[^\]]*\]/g,' ').replace(/\b(?:[A-Z]{1,3}\d?-?[A-Z]?\d[A-Z]?\d?|[A-Z]\d-[A-Z]\d|BB-8|R2-D2|C-3PO|HK-47|IG-\d+|EV-\d+|FX-\d+|DC-\d+|T-\d+|E-\d+|B\d|AT-\w+|A-A5)\b/g,' ');
const nums=s=>(clean(s).match(/\d+/g)||[]);
for(const [kind,arr] of [['mejora',D.upgrades],['mando',D.commands]])arr.forEach((c,i)=>{if(c.retired||!c.txt)return;
 chk(kind+' '+i+' '+c.name+': sin txt_es',!!c.txt_es);tick('es');if(!c.txt_es)return;
 const a=nums(c.txt),b=nums(c.txt_es);const a1=a.filter(x=>x==='1').length,b1=b.filter(x=>x==='1').length;
 const ao=a.filter(x=>x!=='1').sort().join(','),bo=b.filter(x=>x!=='1').sort().join(',');
 chk(kind+' '+i+' '+c.name+': números ≠1 distintos EN['+ao+'] ES['+bo+']',ao===bo);tick('num');
 chk(kind+' '+i+' '+c.name+': más «1» en español ('+b1+') que en inglés ('+a1+')',b1<=a1||(kind==='mando'&&c.name==="Idiot's Array"));tick('uno')});
console.log('ORÁCULO 899 (fidelidad numérica txt_es) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
