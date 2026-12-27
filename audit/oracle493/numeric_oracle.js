// ORÁCULO 493: MODIFICADORES NUMÉRICOS/PÉRDIDAS DE LAS MEJORAS (texto → estado tras newGame), con extracción independiente.
//  N1 Valor: «increases its Courage [value] by N» / «Increase this unit's Courage by N» / «[courage icon]» ⇒ u.cbonus; «changes its Courage to "-"» ⇒ courDash
//  N2 Velocidad máxima: «increases its maximum Speed by N»/«Increase this unit's Speed by N» (+N), «reduces/Reduce … maximum Speed by N» (−N) ⇒ u.speedAdd (solo las pasivas, sin «you may»/«when»/«during»/«If»)
//  N3 «Add N … miniature(s)» ⇒ minis.length = base + N;  N4 «loses X» (también en «gains A and loses X») ⇒ X ya no está en las keywords efectivas de la unidad.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%19===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),A=require(R0+'js/army.js'),At=require(R0+'js/attack.js');
const RT=D.units.findIndex(u=>u.name==='Rebel Troopers');
const fac=f=>f==='MERCENARY'?'Mercenary':f[0]+f.slice(1).toLowerCase();
const unitsAll=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
const ex=t=>{t=String(t||'').replace(/\[[^\]]*\](?!\s*(?:icon|upgrade))/g,m=>m);const o={c:0,dash:/changes its (?:Courage|\[courage icon\]) to "-"/i.test(t),sp:0,add:0,lose:[]};
 for(const s of t.split(/(?<=\.)\s+/)){
  const cm=/(?:increases its (?:Courage|\[courage icon\])(?: value)? by (\d)|Increase this unit's Courage by (\d))/i.exec(s);if(cm&&!/\b(may|when|during|if)\b/i.test(s.split(/ and gains| and /)[0]))o.c+=+(cm[1]||cm[2]);
  if(!/\b(you may|when|during|if |until)\b/i.test(s)){const a=/(?:increases its maximum Speed by|Increase this unit's Speed by) (\d)/i.exec(s);if(a)o.sp+=+a[1];const b=/(?:reduces its maximum Speed by|Reduce this unit's maximum Speed by) (\d)/i.exec(s);if(b)o.sp-=+b[1]}
  const am=/^Add (\d+) [^.]*?miniatures?/.exec(s.trim());if(am)o.add+=+am[1];
  for(const lm of s.matchAll(/\bloses ([^.,]+?)(?= and gains|\.|,| until|$)/g)){const x=lm[1].trim();if(!/Affiliation/i.test(x)&&!/until/i.test(s))o.lose.push(x)}}
 return o};
let tested=0,cN=0,sN=0,aN=0,lN=0,l4=0,skipL=0,forced=0;
for(let ui=0;ui<D.upgrades.length;ui++){const up=D.upgrades[ui];if(up.retired||(up.note||'').includes('duplicate'))continue;const o=ex(up.txt);if(!o.c&&!o.dash&&!o.sp&&!o.add&&!o.lose.length)continue;
 let hi=-1;for(const [u,i] of unitsAll){const e=A.validate(D,{format:'standard',faction:u.faction==='MERCENARY'?undefined:fac(u.faction),units:[{id:i,upgrades:[ui]}]}).errors;if(!e.some(x=>/no permitida|inexistente|retirada|ranuras/.test(x))){hi=i;break}}
 if(hi<0)continue;const hu=D.units[hi];
 const base=E.newGame(D,[{faction:fac(hu.faction),units:[{id:hi,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const S=E.newGame(D,[{faction:fac(hu.faction),units:[{id:hi,upgrades:[ui]}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);
 const u0=base.units[base.players[0].units[0]],u=S.units[S.players[0].units[0]];tested++;const nm=up.name+' en '+hu.name+': ';
 if(o.c||(u.cbonus||0)){cN++;chk(nm+'N1 Valor +'+o.c,(u.cbonus||0)-(u0.cbonus||0)===o.c)}
 if(o.dash){cN++;chk(nm+'N1 Valor «-»',!!u.courDash)}
 if(o.sp){sN++;chk(nm+'N2 Velocidad '+(o.sp>0?'+':'')+o.sp,(u.speedAdd||0)-(u0.speedAdd||0)===o.sp)}
 if(o.add){aN++;const ph=(hu.nmini===0&&u0.minis.length===1)?1:0;chk(nm+'N3 +'+o.add+' miniaturas'+(ph?' (la 1ª sustituye a la miniatura provisional de unidades sin miniaturas de base)':''),u.minis.length-u0.minis.length===o.add-ph)}
 for(const x of o.lose){lN++;const has=(kws,x)=>kws.some(z=>z===x||z.startsWith(x+':')||z.startsWith(x+' '));
  // portador con la keyword de fábrica y legal para la carta
  let h2=-1;for(const [uu,i] of unitsAll){if(!has(uu.kw||[],x))continue;const e=A.validate(D,{format:'standard',faction:uu.faction==='MERCENARY'?undefined:fac(uu.faction),units:[{id:i,upgrades:[ui]}]}).errors;if(!e.some(z=>/no permitida|inexistente|retirada|ranuras/.test(z))){h2=i;break}}
  if(h2<0){h2=unitsAll.find(([uu])=>has(uu.kw||[],x)&&uu.faction!=='MERCENARY');h2=h2?h2[1]:-1;forced++}
  if(h2<0){skipL++;continue}const hh=D.units[h2];const S2=E.newGame(D,[{faction:fac(hh.faction),units:[{id:h2,upgrades:[ui]}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);const kws=At.ukw(D,S2.units[S2.players[0].units[0]]);l4++;chk(nm+'N4 pierde «'+x+'» (portador '+hh.name+')',!has(kws,x))}}
chk('cobertura ('+tested+' mejoras: Valor '+cN+', Velocidad '+sN+', miniaturas '+aN+', pérdidas '+lN+', probadas '+l4+')',tested>=40&&cN>=15&&sN>=5&&aN>=10&&l4>=3);
console.log('ORÁCULO 493 (modificadores numéricos y pérdidas de mejoras) : '+N+' comprobaciones, '+tested+' mejoras');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,30).forEach(x=>console.log('  '+x));
console.log('N4: '+l4+' probadas ('+forced+' con portador ilegal forzado: la carta restringe a otra facción pero el texto debe aplicarse igual), '+skipL+' sin portador con la keyword de fábrica');console.log('UNVERIFIED: modificadores activos («you may», «when», «during»), Afiliación perdida/ganada (Pyke Syndicate Crew, Black Sun Crew), N4 solo si el portador tiene la keyword de fábrica');
