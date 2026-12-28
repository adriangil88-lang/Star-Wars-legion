// ORÁCULO 530: mejoras en Army.validate (ranuras, repetidas, puntos, inexistentes). Esperado desde data (ranuras = unit.upgrades[tipo]; mejora «genérica» = sin restr, sin bullet, sin texto que conceda/anule ranuras ni «even if», no retirada). Ejército de 1 unidad; solo se miran los errores de mejoras (el resto de reglas, de rango/mínimos, se ignora).
// U1 cap+1 mejoras distintas del tipo → error «ranuras»; U2 exactamente cap → sin error «ranuras»; U3 la misma mejora 2 veces (cap≥2) → «repetida»; U4 puntos = unidad+mejoras; U5 id inexistente → error; U6 tipo sin ranura (cap 0) → «ranuras»; U7 mejora retirada → error.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};
const C=+process.env.CAP||60;
const generic=up=>!up.retired&&!up.restr&&!up.bul&&!/upgrade (?:icon|slot)|even (?:if|though)|Programming|instead|may equip|can equip|Only\./i.test(up.txt||'')&&(up.points||0)>=0;
const byType={};D.upgrades.forEach((up,i)=>{if(up&&generic(up)){(byType[up.type]=byType[up.type]||[]).push(i)}});
const slotErr=r=>r.errors.filter(e=>/ranuras/.test(e));const rep=r=>r.errors.some(e=>/mejora repetida/.test(e));
const FM={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const sample=D.units.map((u,i)=>({u,i})).filter(x=>FM[x.u.faction]&&!x.u.retired&&x.u.img&&x.u.upgrades);
const V=(F,id,ups)=>Army.validate(D,{faction:F,format:'standard',units:[{id,upgrades:ups}]});
let n=0;for(const {u,i} of sample){const F=FM[u.faction];const tag=u.name+(u.title?' «'+u.title+'»':'');
 const types=Object.keys(u.upgrades).filter(t=>u.upgrades[t]>0&&byType[t]);
 for(const t of types.slice(0,2)){const cap=u.upgrades[t];const pool=byType[t];const need=cap+1;if(pool.length<need)continue;
  const pick=pool.slice(0,need);
  // U1/U2 (u con efectos propios que concedan ranuras: se descarta con las propias ranuras; la comprobación las lee de la unidad)
  const r1=V(F,i,pick);cnt.U1=(cnt.U1||0)+1;chk('U1 '+tag+': '+need+' mejoras '+t+' (cap '+cap+') debe dar error de ranuras',slotErr(r1).length>0);
  const r2=V(F,i,pick.slice(0,cap));cnt.U2=(cnt.U2||0)+1;chk('U2 '+tag+': '+cap+' mejoras '+t+' no debe dar error de ranuras: '+JSON.stringify(slotErr(r2)).slice(0,120),slotErr(r2).length===0);
  // U4 puntos
  const exp=(u.points||0)+pick.slice(0,cap).reduce((s,x)=>s+(D.upgrades[x].points||0),0);cnt.U4=(cnt.U4||0)+1;chk('U4 '+tag+': puntos '+r2.points+' = '+exp,r2.points===exp);
  if(cap>=2){const r3=V(F,i,[pick[0],pick[0]]);cnt.U3=(cnt.U3||0)+1;chk('U3 '+tag+': mejora repetida debe dar error',rep(r3))}}
 // U6: tipo sin ranura en la unidad
 const empty=Object.keys(byType).find(t=>!(u.upgrades[t]>0)&&byType[t].length);
 if(empty){const r=V(F,i,[byType[empty][0]]);cnt.U6=(cnt.U6||0)+1;chk('U6 '+tag+': mejora '+empty+' sin ranura debe dar error de ranuras',slotErr(r).length>0)}
 if(++n>=C)break}
{const i=sample[0].i;const F=FM[sample[0].u.faction];const r=V(F,i,[9999999]);cnt.U5=1;chk('U5 mejora inexistente debe dar error',r.errors.some(e=>/Mejora inexistente/.test(e)));
 const ret=D.upgrades.findIndex(x=>x&&x.retired);if(ret>=0){const r2=V(F,i,[ret]);cnt.U7=1;chk('U7 mejora retirada debe dar error',r2.errors.some(e=>/retirada/.test(e)))}}
chk('cobertura: U1 '+(cnt.U1||0)+' U6 '+(cnt.U6||0),(cnt.U1||0)>=20&&(cnt.U6||0)>=10);
console.log('ORÁCULO 530 (mejoras en Army.validate): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,12).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: mejoras con restr/bullet (únicas, de facción o unidad) no mutadas aquí; precios especiales (Mandalorian, Jyn, Tenacity); ranuras concedidas por otras mejoras; tours slots; ejércitos multi-unidad; mejoras de cap≥2 solo para U3');
