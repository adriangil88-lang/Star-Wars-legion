// ORÁCULO 1020: mejoras cuyo texto es solo «<Restricción> Only. This unit gains <kw>, <kw> and <kw>.» → el motor (At.ukw) debe dar exactamente esas palabras clave al equiparlas. Recorre TODAS las que coinciden (muchas no estaban referenciadas por nombre en ningún oráculo).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const cand=[];
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const m=/(?:^|\.\s+)This unit gains ((?:[A-Z][A-Za-z'’\- ]*(?: \d+)?(?::[ A-Za-z]+)?(?:, | and |, and )?)+)\.(?:\s|$)/.exec((u.txt||"").trim());if(!m)return;
 const kws=m[1].replace(/(AI: [A-Za-z]+), ([A-Z][a-z]+)/g,'$1\u0001 $2').split(/, and |, | and /).map(x=>x.replace('\u0001',',')).map(s=>s.trim()).filter(Boolean);if(kws.some(k=>/upgrade|slot|token|icon|Surge:|Cache/i.test(k))||/Cache:/.test(u.txt))return;cand.push({u,i,kws})});
let tested=0,nohost=0;
for(const {u,i,kws} of cand){
 let host=-1,fac=null;for(let h=0;h<D.units.length&&host<0;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const f=x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();const e=(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z))){host=h;fac=f}}
 if(host<0){nohost++;continue}
 const S=E.newGame(D,[{faction:fac||'Mercenary',units:[{id:host,upgrades:[i]}],hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img)}],hand:[]}],3,{});
 const id=Object.keys(S.units)[0];const kk=At.ukw(D,S.units[id]);tested++;
 for(const k of kws){const base=k.replace(/\s+\d+$/,'');chk('«'+u.name+'» sobre '+D.units[host].name+': gana «'+k+'»',kk.some(x=>x===k||new RegExp('^'+base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'( \\d+)?$').test(x)))}}
/* Cache: X N (fichas sobre la carta) → tokens y u.cache */
for(const [i,u] of D.upgrades.map((u,i)=>[i,u])){if(!u||u.retired)continue;const cs=[...(u.txt||'').matchAll(/Cache: (Aim|Dodge|Surge) (\d)(?: and (Aim|Dodge|Surge) (\d))?/g)];if(!cs.length)continue;const hf=(()=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const f=x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();const e=(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,f]}return null})();if(!hf)continue;
 const S=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:[i]}],hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img)}],hand:[]}],3,{});const U=S.units[Object.keys(S.units)[0]];
 for(const c of cs){const pairs=[[c[1],+c[2]]];if(c[3])pairs.push([c[3],+c[4]]);for(const [t,n] of pairs){const k=t.toLowerCase();chk('«'+u.name+'» Cache '+t+' '+n+': fichas y cache',(U.tokens[k]||0)>=n&&((U.cache||{})[k]||0)>=n)}}}
console.log('ORÁCULO 1026 (frases «This unit gains <kw>» en cualquier parte del texto): '+nchk+' comprobaciones ('+tested+' mejoras, '+nohost+' sin anfitrión)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
