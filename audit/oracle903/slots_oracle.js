// ORÁCULO 903: ranuras de mejora en Army.validate. Para cada unidad no mercenaria y cada tipo de ranura T con capacidad c (u.upgrades[T]): c mejoras distintas de tipo T (permitidas, sin bullets, sin conceder ranuras ni excepciones de texto) no dan «ranuras T»; c+1 sí; una misma mejora dos veces da «mejora repetida»
const R='/home/claude/star-wars-legion/';const D=require(R+'data/data.json'),Ar=require(R+'js/army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FN={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const plainUp=up=>!up.retired&&!up.bul&&!/upgrade (?:icon|slot)|even (?:if|though)|Add \d|may not be included|Detachment|Entourage/i.test(up.txt||'');
let units=0;
D.units.forEach((u,i)=>{if(u.dup_of||!FN[u.faction]||Ar.isMerc(u)||units>=120)return;let any=false;
 for(const T of Object.keys(u.upgrades||{})){const c=u.upgrades[T];if(!(c>=1&&c<=3))continue;
  const cand=D.upgrades.map((up,k)=>[up,k]).filter(([up])=>up.type===T&&plainUp(up)&&Ar.upgradeAllowed(up,u,false,[],null,null)).sort((a,b)=>b[0].points-a[0].points).map(x=>x[1]);
  if(cand.length<c+1)continue;any=true;
  const run=ids=>Ar.validate(D,{format:'standard',faction:FN[u.faction],limit:1000,units:[{id:i,upgrades:ids}]});
  const slotErr=(r)=>(r.errors||[]).some(e=>e.startsWith(u.name+': ranuras '+T+' '));
  chk(u.name+' ['+i+'] '+T+': '+c+' mejoras (capacidad) no deben dar error de ranura',!slotErr(run(cand.slice(0,c))));tick('ok');
  chk(u.name+' ['+i+'] '+T+': '+(c+1)+' mejoras deben dar error de ranura',slotErr(run(cand.slice(0,c+1))));tick('over');
  chk(u.name+' ['+i+'] '+T+': misma mejora dos veces debe dar «mejora repetida»',(run([cand[0],cand[0]]).errors||[]).some(e=>e.includes('mejora repetida')));tick('rep')}
 if(any)units++});
console.log('ORÁCULO 903 (ranuras de mejora en validate) : '+nchk+' comprobaciones '+JSON.stringify(cnt)+' unidades '+units);console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
