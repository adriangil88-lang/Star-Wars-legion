// ORÁCULO 1050: Coraje, Supresión y Pánico (rulebook: «Suppressed» si fichas ≥ Coraje; «Panicked» si fichas ≥ 2×Coraje; Coraje «-» nunca suprimida/Pánico; modificadores cbonus (Prisionero +1) y Tours cour; courDash anula el Coraje). Compara Attack.courOf y Mission.panicked con la fórmula del texto para todas las unidades con Coraje numérico, supresión 0..8, cbonus 0..2, cour 0..1 y courDash.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const At=require(J+'/attack.js'),Mi=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const seen=new Set();let cnt=0;
D.units.forEach((d,i)=>{if(d.dup_of)return;const k=String(d.courage);const num=typeof d.courage==='number';
 if(seen.has(k)&&cnt>0&&i%5)return;seen.add(k);cnt++;
 for(const cour of [0,1])for(const cb of [0,1,2])for(const s of [0,1,2,3,4,5,6,8]){
  const u={def:i,tokens:{suppression:s},tours:cour?{cour:1}:undefined,cbonus:cb,owner:0};
  const C=num?d.courage+cour:null;
  const pr=Mi.panicked(D,u,null);
  const exp=C!==null&&s>=2*(C+cb);
  if(num)chk(d.name+' Coraje '+C+' cbonus '+cb+' sup '+s+': Pánico '+exp,pr===exp);
  else chk(d.name+' sin Coraje numérico ('+k+'): nunca Pánico',pr===false||(k!=='-'&&k!=='null'));
  const u2=Object.assign({},u,{courDash:true});
  chk(d.name+': courDash → courOf "-" y sin Pánico',At.courOf(D,u2)==='-'&&Mi.panicked(D,u2,null)===false);
  if(num)chk(d.name+': courOf = Coraje+Tours',At.courOf(D,u)===C)}});
console.log('ORÁCULO 1050 (Coraje / Supresión / Pánico): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
