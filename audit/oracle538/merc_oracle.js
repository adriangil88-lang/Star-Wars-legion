// ORÁCULO 538: unidades Mercenary en ejércitos de facción (sin Battle Force). Esperado desde data (kw «Mercenary: …» de cada unidad).
// M1 «Mercenary: Rebel», «Rebel/Republic», «Rebel/Republic icons» (facciones nombradas) y «4 icons» (las 4): facción del ejército ∈ lista → sin error «mercenario no disponible»; ∉ lista → error. M2 tope de Mercenary por rango: Corps máx 2 (3 → «Máx 2 Mercenary Corps», 2 → sin error), resto de rangos máx 1 (2 → «Máx 1 Mercenary R», 1 → sin error), con unidades «4 icons» no únicas.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%7===0)ok=!ok;if(!ok)viol.push(m)};
const FAC=['Rebel','Empire','Republic','Separatist'];
const V=(F,list)=>Army.validate(D,{faction:F,format:'standard',units:list.map(id=>({id}))});const na=r=>r.errors.filter(e=>/mercenario no disponible/.test(e));
const allowed=u=>{const k=(u.kw||[]).find(x=>/^Mercenary: /.test(x));if(!k)return null;const t=k.replace(/^Mercenary: /,'').replace(/ icons?$/,'');if(/^4$/.test(t))return FAC;if(/^\d$/.test(t))return null;return t.split('/').filter(f=>FAC.includes(f))};
const per={};
D.units.forEach((u,i)=>{if(u.retired)return;const al=allowed(u);if(!al||!al.length||u.faction==='MERCENARY')return;
 for(const F of FAC){const isIn=al.includes(F);const k=(isIn?'in':'out')+u.rank;if((per[k]=(per[k]||0)+1)>12)continue;const r=V(F,[i]);cnt[isIn?'M1in':'M1out']=(cnt[isIn?'M1in':'M1out']||0)+1;
  if(isIn)chk('M1 '+u.name+' ('+al.join('/')+') en ejército '+F+' no debe dar «mercenario no disponible»: '+JSON.stringify(na(r)),na(r).length===0);else chk('M1 '+u.name+' ('+al.join('/')+') en ejército '+F+' debe dar «mercenario no disponible»',na(r).length>0)}});
// M2: topes por rango
const by={};D.units.forEach((u,i)=>{if(u.retired||u.bul)return;const al=allowed(u);if(!al||al.length<4)return;(by[u.rank]=by[u.rank]||[]).push(i)});
for(const rk of Object.keys(by)){const cap=rk==='Corps'?2:1;const L=by[rk];if(!L.length||rk==='Commander')continue;const F='Empire';
 const over=V(F,Array(cap+1).fill(L[0]));const msg=rk==='Corps'?/Máx 2 Mercenary Corps/:new RegExp('Máx 1 Mercenary '+rk);cnt.M2over=(cnt.M2over||0)+1;chk('M2 '+rk+': '+(cap+1)+' mercenarios debe dar error de tope: '+JSON.stringify(over.errors).slice(0,110),over.errors.some(e=>msg.test(e)));
 const at=V(F,Array(cap).fill(L[0]));cnt.M2at=(cnt.M2at||0)+1;chk('M2 '+rk+': '+cap+' mercenarios sin error de tope: '+JSON.stringify(at.errors.filter(e=>/Mercenary/.test(e))),!at.errors.some(e=>/Máx \d Mercenary|Máx 1 Mercenary/.test(e)))}
chk('cobertura M1 '+(cnt.M1in||0)+'/'+(cnt.M1out||0)+' M2 '+(cnt.M2over||0),(cnt.M1in||0)>=30&&(cnt.M1out||0)>=20&&(cnt.M2over||0)>=3);
console.log('ORÁCULO 538 (unidades Mercenary en ejércitos de facción): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: kw «Mercenary: 1 icon / 2 icons» (qué facciones) no mutado; Allies of Convenience (+1 extra); Mercenary Commander; unidades de facción MERCENARY (Mandalorian/Ohnaka/Shadow BF); mínimos de rango no cuentan mercenarios');
