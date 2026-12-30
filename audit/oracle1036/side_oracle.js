// ORÁCULO 1036: «Light Side Only.» (Rebel/Republic), «Dark Side Only.» (Empire/Separatist), «Vehicle Only.» (tipo Repulsor/Ground Vehicle), «Operative Only.» y «Commander Only.» (rango): para TODAS las unidades no mercenarias del juego la mejora es legal (sin «no permitida») sii cumple el término, calculado desde faction/type/rank del dato.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired&&x.faction!=='MERCENARY');
const facN={REBEL:'Rebel',EMPIRE:'Galactic Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const exp={'Light Side':x=>/^(REBEL|REPUBLIC)$/.test(x.faction),'Dark Side':x=>/^(EMPIRE|SEPARATIST)$/.test(x.faction),'Vehicle':x=>/Vehicle$/.test((x.type||'').trim()),'Operative':x=>x.rank==='Operative','Commander':x=>x.rank==='Commander'};
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
let n=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const m=/^(Light Side|Dark Side|Vehicle|Operative|Commander) Only\./.exec(u.txt||'');if(!m)return;if(/^[^.]+\. [^.]+ Only\./.test(u.txt||''))return;n++;
 good.forEach(([x,h])=>chk('«'+u.name+'» ('+m[1]+') en '+x.name+' ['+x.faction+' '+(x.type||'').trim()+' '+x.rank+']',bad(h,facN[x.faction],i)===!exp[m[1]](x)))});
console.log('ORÁCULO 1036 («Only» por bando/tipo/rango): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
