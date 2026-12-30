// ORÁCULO 1021: (a) «Add N <X> miniature(s)» → la unidad tiene N miniaturas más; (b) «This unit gains … Surge: block» → surgeDef='block'; «Surge: crit/hit» → surgeAtk. Recorre TODAS las mejoras que coinciden. (c) unidades DRK-1 Sith Probe Droids y Pyke Syndicate Capo existen y arrancan con su nº de miniaturas.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const f=x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();const e=(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,f]}return null};
const mk=(h,f,ups)=>{const S=E.newGame(D,[{faction:f||'Mercenary',units:[{id:h,upgrades:ups}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});const id=Object.keys(S.units)[0];return S.units[id]};
let nm=0,ns=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const t=u.txt||'';
 const m=/(?:^|\.\s*|\bOnly\.\s*)Add (1|one|2|two) ([^.]*?) miniatures?\b/i.exec(t);
 if(m&&!/Counterpart/i.test(t)){const n=/^(2|two)$/i.test(m[1])?2:1;const hf=hostFor(i);if(hf){const base=mk(hf[0],hf[1],[]).minis.length,withU=mk(hf[0],hf[1],[i]).minis.length;nm++;const zero=!D.units[hf[0]].nmini;chk('«'+u.name+'» sobre '+D.units[hf[0]].name+(zero?' (unidad sin miniaturas propias: la mejora sustituye a la marcadora)':': +'+n+' miniatura(s)')+' ('+base+'→'+withU+')',zero?withU===n:withU===base+n)}}
 const sm=/[Tt]his unit gains[^.]*Surge: ?(block|crit|hit)/.exec(t);
 if(sm&&!/While this weapon|weapon/i.test(t)){const hf=hostFor(i);if(hf){const U=mk(hf[0],hf[1],[i]);ns++;chk('«'+u.name+'» Surge '+sm[1],sm[1]==='block'?U.surgeDef==='block':U.surgeAtk===sm[1])}}});
for(const n of ['DRK-1 Sith Probe Droids','Pyke Syndicate Capo']){const h=D.units.findIndex(z=>z.name===n&&!z.dup_of&&z.img);chk(n+' existe',h>=0);if(h>=0){const f=D.units[h].faction;const U=mk(h,f==='MERCENARY'?null:f[0]+f.slice(1).toLowerCase(),[]);chk(n+': miniaturas = nmini ('+U.minis.length+'/'+D.units[h].nmini+')',U.minis.length===(D.units[h].nmini||U.minis.length))}}
console.log('ORÁCULO 1021 (miniaturas añadidas y Surge de mejoras): '+nchk+' comprobaciones ('+nm+' de miniatura, '+ns+' de Surge)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
