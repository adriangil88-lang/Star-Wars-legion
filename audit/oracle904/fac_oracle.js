// ORÁCULO 904: facción y mercenarios en Army.validate, con regla independiente: una unidad no mercenaria sólo entra en ejércitos de su facción (u.facs si existe, si no u.faction); un mercenario (kw «Mercenary: <facciones>» o faction MERCENARY) sólo entra en los ejércitos de las facciones que nombra (u.facs si existe). Se comprueba para cada unidad y las 4 facciones: error «facción»/«mercenario no disponible» si y sólo si no es de ese ejército
const R='/home/claude/star-wars-legion/';const D=require(R+'data/data.json'),Ar=require(R+'js/army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FN={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};const FS=Object.values(FN);
const mk=(kw)=>{const k=(kw||[]).find(x=>/^Mercenary: /i.test(x));if(!k)return null;return k.replace(/^Mercenary: /i,'').replace(/ icons?$/i,'').split('/').map(s=>s.trim())};
D.units.forEach((u,i)=>{if(u.dup_of)return;const merc=(u.kw||[]).some(k=>/^Mercenary/i.test(k))||u.faction==='MERCENARY';
 let allowed;if(u.facs)allowed=u.facs;else if(merc){const m=mk(u.kw);allowed=m||FS}else allowed=[FN[u.faction]];if(!allowed||!allowed[0])return;
 for(const f of FS){const r=Ar.validate(D,{format:'standard',faction:f,limit:1000,units:[{id:i,upgrades:[]}]});
  const bad=(r.errors||[]).some(e=>e.startsWith(u.name+': ')&&/facción|mercenario no disponible/.test(e));
  chk(u.name+' ['+i+'] en ejército '+f+': '+(allowed.includes(f)?'no debe':'debe')+' dar error de facción/mercenario',bad===!allowed.includes(f));tick(allowed.includes(f)?'ok':'ko')}});
console.log('ORÁCULO 904 (facción y mercenarios en validate) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
