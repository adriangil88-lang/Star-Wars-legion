// ORÁCULO 897: modificadores estáticos de las mejoras: «increases its Courage by 1», «reduces/increases its maximum Speed by 1», «changes its Courage to "-"» y «This unit gains <keyword>». Cada mejora vigente equipada en una unidad válida debe dar exactamente el efecto del texto (cbonus, speedAdd, courDash, kwAdd)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const RT=D.units.findIndex(x=>x.name==='Rebel Troopers'&&!x.dup_of);
const fs=require('fs');const src=fs.readFileSync(J+'state.js','utf8');const KWOK=eval(/const KWOK=(\/.*\/);/.exec(src)[1]);
const sentences=t=>t.split(/(?<=\.)\s+/);
D.upgrades.forEach((u,i)=>{if(u.retired)return;const t=u.txt||'';
 const inc=(u.restr&&u.restr.include)||{};const cand=D.units.findIndex(x=>!x.dup_of&&((inc.unit&&inc.unit.includes(x.name))||(!inc.unit&&inc.type&&inc.type.includes(x.type))||(!inc.unit&&!inc.type&&inc.faction&&inc.faction.map(f=>f.toUpperCase()).includes(String(x.faction).toUpperCase())&&x.nmini>0)));if(cand<0)return;
 const un=D.units[cand];let S;try{S=E.newGame(D,[{faction:FAC[String(un.faction).toUpperCase()],units:[{id:cand,upgrades:[i]}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],3,{})}catch(e){return}
 const U=S.units[S.players[0].units[0]];
 const sents=sentences(t);let cb=0,sp=0,cd=false;
 for(const s of sents){
  if(/^(?:This unit increases its (?:Courage(?: value)?|\[courage icon\]) by 1|Increase this unit's Courage by 1)\b/.test(s))cb++;
  if(/^(?:This unit increases its maximum Speed by 1|Increase this unit's Speed by 1)\.?/.test(s))sp++;
  if(/^(?:This unit reduces its maximum Speed by 1|Reduce (?:this unit's|your) maximum Speed by 1)\.?/i.test(s))sp--;
  if(/^This unit changes its Courage to "-"/.test(s))cd=true}
 tick('cards');
 chk(u.name+' ['+i+']: bono de Coraje esperado '+cb+' (motor '+(U.cbonus||0)+')',(U.cbonus||0)===cb);tick('cour');
 chk(u.name+' ['+i+']: modificador de Velocidad esperado '+sp+' (motor '+(U.speedAdd||0)+')',(U.speedAdd||0)===sp);tick('speed');
 chk(u.name+' ['+i+']: Coraje «-» esperado '+cd+' (motor '+!!U.courDash+')',!!U.courDash===cd);tick('dash');
 /* keywords concedidas por «This unit gains …» (frases completas al inicio de oración) que están en la lista blanca KWOK */
 const want=[];for(const s of sents){const g=/^This unit (?:gains|has) ([^.]+)\.?$/.exec(s);if(!g)continue;for(const k0 of g[1].split(/,\s*(?:and\s+)?|\s+and\s+/)){const k=k0.replace(/^\s*\[[^\]]+\]\s*/,'').trim();if(KWOK.test(k))want.push(k)}}
 const have=(U.kwAdd||[]);const missing=want.filter(k=>!have.some(h=>h===k||h.startsWith(k+' ('))&&!(un.kw||[]).includes(k));
 chk(u.name+' ['+i+']: keywords concedidas ausentes en kwAdd: '+missing.join(', '),missing.length===0);tick('kw')});
console.log('ORÁCULO 897 (Coraje/Velocidad/keywords concedidas por mejoras) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,15).join('\n'):'SIN VIOLACIONES');
