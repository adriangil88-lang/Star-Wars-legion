// ORÁCULO 1037: «Trooper / Droid Trooper / Clone Trooper / Mandalorian Trooper / Wookiee Trooper Only.» (primera cláusula, un solo término): legal sii el tipo del dato es ese subtipo (o, para «Trooper», cualquier tipo que termina en Trooper). Todas las unidades no mercenarias (los Mandalorian Trooper mercenarios se comprueban en su bando propio).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired&&x.faction!=='MERCENARY');
const facN={REBEL:'Rebel',EMPIRE:'Galactic Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
const T=['Trooper','Droid Trooper','Clone Trooper','Mandalorian Trooper','Wookiee Trooper'];
const ex=(tok,ty)=>tok==='Trooper'?/Trooper$/.test(ty):(ty===tok||(tok==='Droid Trooper'&&ty==='Heavy Droid Trooper')); /* Reglamento, Heavy Droid Trooper: son a la vez Heavy Troopers y Droid Troopers */
let n=0;const amb=[];
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const m=/^(Trooper|Droid Trooper|Clone Trooper|Mandalorian Trooper|Wookiee Trooper) Only\./.exec(u.txt||'');if(!m)return;if(/^[^.]+\. [^.]+ Only\./.test(u.txt||''))return;n++;
 good.forEach(([x,h])=>{const ty=(x.type||'').trim();chk('«'+u.name+'» ('+m[1]+') en '+x.name+' ['+ty+']',bad(h,facN[x.faction],i)===!ex(m[1],ty))})});
console.log('ORÁCULO 1037 («Only» por subtipo Trooper): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
