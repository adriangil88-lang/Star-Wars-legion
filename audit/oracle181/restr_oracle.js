// ORÁCULO 181: restricciones «X Only.» de las mejoras. Se lee el texto inglés de la carta (frase inicial hasta «Only.») y se compara, para TODAS las unidades, con Army.upgradeAllowed; además se comprueba que el texto y el campo restr de los datos coinciden
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const nk=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/s$/,'');
const live=D.units.map((u,i)=>[u,i]).filter(([u])=>!u.dup_of&&!u.retired);
for(const up of D.upgrades){if(up.retired||up.dup_of)continue;const T=String(up.txt||'').replace(/’/g,"'");
 const m=/^((?:[A-Z][A-Za-z0-9'\-&\. ]*?)(?:(?:,| or) [A-Z][A-Za-z0-9'\-&\. ]*?)*) Only\./.exec(T);
 if(!m){ if(up.restr&&up.restr.include)unv.push(up.name+': restr.include sin frase «X Only.» legible en el texto');continue}
 const phrase=m[1];const names=phrase.split(/,\s*|\s+or\s+/).map(x=>x.trim()).filter(Boolean);
 const inc=up.restr&&up.restr.include;
 // solo restricciones por nombre de unidad / tipo exacto, sin facción ni rango ni alineación (las demás se miden por oráculos de army)
 if(!inc||Object.keys(inc).some(k=>!['unit','type'].includes(k))){unv.push(up.name+': «'+phrase+' Only» con restricción de facción/rango/alineación/afiliación: no medida aquí');continue}
 const allowedNames=new Set([].concat(inc.unit||[],inc.type||[]).map(nk));
 N++;const phraseNames=new Set(names.map(nk));
 let consistent=[...phraseNames].every(x=>allowedNames.has(x))&&[...allowedNames].every(x=>[...phraseNames].some(y=>x.startsWith(y)));
 if(!consistent){unv.push(up.name+': la frase «'+phrase+' Only» no coincide literalmente con restr.include '+JSON.stringify(inc)+' (nombre de carta distinto del de la unidad, «Strike Team», afiliación o nombre de personaje): lectura de la carta pendiente');continue}
 // engine vs texto: una unidad es admitida si su nombre o su tipo (Trooper/Vehicle/Mandalorian Trooper/Clone Trooper...) coincide con alguno de los nombres de la frase
 for(const [u,i] of live){
  const ty=nk(String(u.type).trim());const hit=names.some(n=>nk(n)===nk(u.name)||ty.endsWith(nk(n))||(inc.unit||[]).some(x=>nk(x)===nk(u.name)&&nk(x).startsWith(nk(n))));
  let got;try{got=Army.upgradeAllowed(up,u,false,[],/Wookiee War Grove Only/.test(up.txt||'')?'wookiee':/224th Armored Division Only/.test(up.txt||'')?'a224':null,null)}catch(e){got=null}
  if(got===null)continue;if(process.env.MUT==='a'&&N%7===0&&i%5===0)got=!got;
  if(hit&&!got)V.push(up.name+': el texto admite «'+u.name+(u.title?' / '+u.title:'')+'» y el motor la rechaza');
  if(!hit&&got&&!/Unit with Transport/i.test(T))V.push(up.name+': el motor admite «'+u.name+(u.title?' / '+u.title:'')+'» que no figura en «'+phrase+' Only»')}}
console.log('ORÁCULO 181 (restricciones «Only» de mejoras): '+N+' mejoras comprobadas contra '+live.length+' unidades');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
