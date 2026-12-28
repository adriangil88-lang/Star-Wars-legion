// ORÁCULO 532: mejoras con restricción include.type / include.rank / include.alignment / include.slot (clave ÚNICA) en Army.validate. Esperado desde data: unidad.type ∈ lista (o subtipo «X Trooper»/«X Vehicle» de la lista: Clone Trooper es un Trooper, Ground Vehicle un Vehicle), unidad.rank ∈ lista, alineamiento por facción (Rebel/Republic=Light, Empire/Separatist=Dark), unidad con ranura del tipo indicado (>0). Se mira solo el error «no permitida»; ejército de 1 unidad.
// A1 unidad que cumple la clave → sin «no permitida»; A2 unidad que no la cumple (con ranura del tipo de la mejora) → «no permitida». Mejoras sin bullet ni excepciones de texto.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};
const FM={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};const CAP=+process.env.CAP||12;
const units=D.units.map((u,i)=>({u,i})).filter(x=>FM[x.u.faction]&&!x.u.retired&&x.u.img);
const V=(F,list)=>Army.validate(D,{faction:F,format:'standard',units:list});const np=r=>r.errors.filter(e=>/no permitida/.test(e));
const keyOf={type:(u,l)=>{const t=String(u.type).trim();return l.some(x=>t===x||t.endsWith(' '+x))},rank:(u,l)=>l.includes(u.rank),alignment:(u,l)=>l.includes(({REBEL:'Light',REPUBLIC:'Light',EMPIRE:'Dark',SEPARATIST:'Dark'})[u.faction]),slot:(u,l)=>l.some(s=>(u.upgrades||{})[s]>0)};
const simple=(up,k)=>up&&!up.retired&&!up.bul&&up.restr&&Object.keys(up.restr).length===1&&up.restr.include&&Object.keys(up.restr.include).length===1&&Array.isArray(up.restr.include[k])&&!/even (?:if|though)|may equip|can equip|instead/i.test(up.txt||'');
for(const k of Object.keys(keyOf)){const c={a1:0,a2:0};
 for(let i=0;i<D.upgrades.length;i++){const up=D.upgrades[i];if(!simple(up,k))continue;const l=up.restr.include[k];const T=up.type;
  const has=x=>x.u.upgrades&&x.u.upgrades[T]>0;
  const okU=units.filter(x=>has(x)&&keyOf[k](x.u,l)),badU=units.filter(x=>has(x)&&!keyOf[k](x.u,l));
  if(okU.length&&c.a1<CAP){c.a1++;const x=okU[(i*5)%okU.length];const r=V(FM[x.u.faction],[{id:x.i,upgrades:[i]}]);cnt['A1'+k]=(cnt['A1'+k]||0)+1;chk('A1/'+k+' «'+up.name+'» ['+l+'] en '+x.u.name+' ('+x.u.type+'/'+x.u.rank+'/'+x.u.faction+') no debe dar «no permitida»: '+JSON.stringify(np(r)).slice(0,90),np(r).length===0)}
  if(badU.length&&c.a2<CAP){c.a2++;const x=badU[(i*3)%badU.length];const r=V(FM[x.u.faction],[{id:x.i,upgrades:[i]}]);cnt['A2'+k]=(cnt['A2'+k]||0)+1;chk('A2/'+k+' «'+up.name+'» ['+l+'] en '+x.u.name+' ('+x.u.type+'/'+x.u.rank+'/'+x.u.faction+') debe dar «no permitida»',np(r).length>0)}}}
chk('cobertura',(cnt.A1type||0)>=5&&(cnt.A2type||0)>=5);
console.log('ORÁCULO 532 (mejoras con restr include.type/rank/alignment/slot): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: restr include faction/title/kw/def/or/aff/override y exclude; combinaciones de varias claves; Battle Forces (irrF/aliases de tipo); alignment solo si data de unidad lo trae');
