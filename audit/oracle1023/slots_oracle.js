// ORÁCULO 1023: mejoras que dan ranuras/iconos extra («This unit gains 1 <Tipo> upgrade slot/icon»): con la mejora equipada, la unidad admite exactamente (capacidad nativa + N) mejoras genéricas de ese tipo y rechaza una más (Army.validate, error de ranuras).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const errs=(h,ups)=>{const x=D.units[h];return A.validate(D,{format:'standard',limit:9000,faction:facOf(x),units:[{id:h,upgrades:ups}]}).errors||[]};
const slotErr=e=>e.some(z=>/ranura/i.test(z));
const generic=T=>D.upgrades.map((u,i)=>[u,i]).filter(([u])=>u&&!u.retired&&u.type===T&&!u.restr&&!u.bul&&!/Only\.|upgrade (icon|slot)|even if|may not|Add \d|miniature|Unique|limit/i.test(u.txt||'')&&!/^\(|legacy/i.test(u.txt||'')).map(([u,i])=>i);
let n=0,skip=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const m=/gains (?:(1|a|2) )?(Heavy Weapon|Squad Leader|[A-Z][a-z]+) upgrade (?:icon|slot)/.exec(u.txt||'');if(!m)return;const N=m[1]==='2'?2:1,T=m[2];
 let host=-1;for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=errs(h,[i]);if(!e.some(z=>/no permitida|retirada|inexistente|restr/i.test(z))&&!slotErr(e)){host=h;break}}
 if(host<0){skip++;return}
 const cap=(D.units[host].upgrades||{})[T]||0;const G=generic(T).filter(g=>g!==i);const own=u.type===T?1:0;/* si la mejora ocupa ella misma una ranura de ese tipo */
 const need=cap+N-own;if(G.length<need+1){skip++;return}
 const ok=errs(host,[i].concat(G.slice(0,need)));const over=errs(host,[i].concat(G.slice(0,need+1)));n++;
 chk('«'+u.name+'» sobre '+D.units[host].name+': '+need+' '+T+' genéricas caben (cap '+cap+'+'+N+(own?'-1 propia':'')+') ['+ok.filter(z=>/ranura/i.test(z)).join('|').slice(0,70)+']',!slotErr(ok));
 chk('«'+u.name+'» sobre '+D.units[host].name+': '+(need+1)+' '+T+' exceden',slotErr(over))});
console.log('ORÁCULO 1023 (ranuras extra de mejoras): '+nchk+' comprobaciones ('+n+' mejoras, '+skip+' omitidas)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
