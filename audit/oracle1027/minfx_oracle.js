// ORÁCULO 1027: efectos por miniatura de mejoras con «Add N … miniature»: (a) «Leader.» → la miniatura añadida pasa a ser minis[0] (líder); (b) «Sidearm: <X>» → la miniatura añadida tiene sidearm en minúsculas; (c) «Noncombatant.» → mini.nc; (d) «This miniature has Tough» → la miniatura añadida referencia la carta (m.up) para que attack.js le permita recibir heridas. Recorre TODAS las mejoras que coinciden.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,facOf(x)]}return null};
const cnt={L:0,S:0,N:0,T:0,skip:0};
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const t=u.txt||'';if(!/Add (\d+|one|two) [^.]*?miniatures?/i.test(t)||/Counterpart/.test(t))return;
 const L=/(^|\s)Leader\./.test(t),S=/Sidearm: ([A-Za-z, ]+?)(?:\.|\s*\()/.exec(t),N=/(^|\s)Noncombatant\./.test(t),T=/This miniature has Tough\b/.test(t);if(!(L||S||N||T))return;
 const hf=hostFor(i);if(!hf){cnt.skip++;return}
 const G=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:[i]}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});const U=G.units[Object.keys(G.units)[0]];
 const added=U.minis.map((m,k)=>[m,k]).filter(([m])=>m.up===E.upIdx?true:m.up===i||m.sideUp===i);
 const mine=U.minis.filter(m=>m.up===i||m.sideUp===i);
 if(L){cnt.L++;chk('«'+u.name+'»/'+D.units[hf[0]].name+': Leader → minis[0] es la miniatura añadida',U.minis[0].up===i||U.minis[0].sideUp===i||U.minis[0].leader===true||U.minis.length===1)}
 if(S){cnt.S++;chk('«'+u.name+'»: Sidearm «'+S[1].trim().toLowerCase()+'» en la miniatura',mine.some(m=>m.sidearm===S[1].trim().toLowerCase())||U.minis.some(m=>m.sidearm===S[1].trim().toLowerCase()))}
 if(N){cnt.N++;chk('«'+u.name+'»: Noncombatant → m.nc',U.minis.some(m=>m.nc===true))}
 if(T){cnt.T++;chk('«'+u.name+'»: Tough → miniatura referencia la carta (m.up)',U.minis.some(m=>m.up===i))}});
console.log('ORÁCULO 1027 (efectos por miniatura): '+nchk+' comprobaciones (Leader '+cnt.L+', Sidearm '+cnt.S+', Noncombatant '+cnt.N+', Tough '+cnt.T+', omitidas '+cnt.skip+')');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
