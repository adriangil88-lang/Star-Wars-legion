// ===== U11 Compel [: Rango/Tipo]: tras el Rally de otra unidad aliada Trooper no Droide del Rango/tipo, a Range 2 de un aliado con Compel, Suprimida y no en Pánico, puede ganar 1 Supresión para un Move gratuito =====
const crt=bT.courage;let cmpN=0;
for(const [ckw,rank,tyT,gap] of [['Compel','Corps','Trooper',10],['Compel','Corps','Trooper',13],['Compel: Corps Trooper','Corps','Trooper',10],['Compel: Corps Trooper','Special Forces','Trooper',10],['Compel: Corps Trooper','Corps','Droid Trooper',10],['Compel','Corps','Droid Trooper',10],['Compel: Special Forces Trooper','Special Forces','Trooper',10],['Compel: Special Forces Trooper','Corps','Trooper',10]])
 for(let s=0;s<24;s++){D.units.length=BASEN;let used=null;
  const sc=scene(0,30+2*R_SMALL,{token:0,noAct:true,pre:(T,X,EN)=>{const f=T.units[X].owner;const ia=synthA({},{rank,type:tyT});T.units[X].def=ia;T.units[X].tokens.suppression=2;T.rng=4000+s*29;
   const ally=Object.keys(T.units).find(id=>T.units[id].owner===f&&id!==X&&!T.units[id].defeated);const ib=synthA({},{kw:[ckw]});T.units[ally].def=ib;
   const m0=T.units[X].minis[0];T.units[ally].minis.forEach((m,j)=>{m.dead=false;m.x=m0.x;m.y=m0.y+3*1.15+gap+2*R_SMALL+j*1.15;m.ang=0});used=ally}});
  if(!sc)continue;const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('COMPEL','activate '+r.error);continue}cmpN++;
  const u=r.state.units[sc.X];const sup=u.tokens.suppression;const q=(r.state.pend||[]).find(x=>x.eff==='compel');
  const typeOk=!/Droid/.test(tyT);const kwRankOk=/Special Forces/.test(ckw)?rank==='Special Forces':/Corps/.test(ckw)?rank==='Corps':true;
  const want=gap<=12&&typeOk&&kwRankOk&&sup>=crt&&sup<2*crt&&!r.state.cur.panicked;
  chk('COMPEL',!!q===want,ckw+' / '+rank+' '+tyT+' a '+gap+'" Supresión '+sup+' (Coraje '+crt+'): '+(q?'ofrece':'no ofrece')+' (esperado '+(want?'ofrece':'no ofrece')+')');
  if(q&&want){const a=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='compel'?'use':x.opts[0]);chk('COMPEL',a.state.units[sc.X].tokens.suppression===sup+1,'Compel usado: Supresión '+a.state.units[sc.X].tokens.suppression+' (esperado '+(sup+1)+')')}}
chk('COMPEL',cmpN>150,'muestras Compel '+cmpN);
UNVERIFIED.push(
 'Scout X (acumulativo, máx. 3), Jump X, Scale (Climb de altura 2, ignora terreno difícil), Recharge X, Tough, Plodding con movimientos gratuitos y Reinforcements: requieren terreno de altura, fichas de Escudo o despliegue y no se prueban aquí',
 'Mobile: se prueba que el Move obligatorio gratuito ocurre (recto, hasta Velocidad×6") al terminar la Activación y que no hay Reverse; el reglamento deja elegir al inicio o al final de Make Actions y la restricción de Asset tokens no se prueba',
 'Inconspicuous (Rally): el motor ofrece quitar de 0 a N fichas tras tirar los dados (el reglamento permite no quitar «cualquier número»); el atacante debe elegir otra unidad solo si puede atacarla (autoChoices); no se prueba la LOS exacta',
 'Regenerate X, Reliable X, Ready X y Demoralize X: Regenerate se prueba estadísticamente (media ±5σ); Demoralize con un solo objetivo enemigo (el reparto de X entre varios no se ejercita)',
 'Compel: el filtro de tipo/facción (p.ej. «Ewok Trooper», «Separatist Trooper») se prueba solo con Rango y Droid/no Droid; los nombres de facción/tipo concretos no tienen unidad de prueba en este oráculo',
 'Arsenal X / Precise X: se prueban con 1 miniatura atacante y armas sintéticas; el efecto con varias miniaturas y reservas múltiples se cubre en los oráculos 2 y 6'
);
