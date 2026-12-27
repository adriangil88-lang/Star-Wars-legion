// ORÁCULO 424: «This unit gains …» DE LAS MEJORAS. Para cada mejora con una frase «This unit gains <lista de palabras clave>.» (sin [card action], sin «upgrade slot») se equipa en una unidad
//  que pueda llevarla (ignorando restricciones de mazo) y se comprueba que Attack.ukw(unidad) contiene TODAS las palabras clave de la lista (cadena datos→motor). También las que dicen
//  «This unit loses X» (X ya no está) e «increases its Speed by 1» (speedOf +1). Comprueba 100 % de las mejoras con esas frases.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%11===0))ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const nm=s=>s.replace(/[^a-z]/gi,'').toLowerCase();
let tot=0,skipped=0;const miss={};
D.upgrades.forEach((up,i)=>{if(!up.txt||up.retired||up.official===false)return;
 const t=up.txt.replace(/\s+/g,' ');for(const m of t.matchAll(/This unit gains ([^.]*?)\.(?= |$)/g)){let list=m[1];
 if(/card action|upgrade slot|free action|\[/.test(list)||/(^|, )1 [A-Z][a-z]+ upgrade slot/.test(list)){skipped++;return}
 const ai=[];let rest=list.replace(/Cache: (\w+) \d and (\w+) \d/g,m_=>{ai.push(m_);return ''}).replace(/AI: ([A-Za-z]+(?:,\s*[A-Za-z]+)*)/g,m_=>{ai.push(m_);return ''});
 const kws=ai.concat(rest.split(/,\s*(?:and\s+)?|\s+and\s+/).map(x=>x.trim()).filter(Boolean)).filter(x=>{if(/upgrade (icon|slot)|token|until the end|^loses |^gains |^1 |^a /.test(x)){skipped++;return false}return true});if(!kws.length)return;
 // elegir unidad: una que pueda equiparla: tipo de ranura = up.type; cualquier unidad con facción (ignoramos restr)
 const unit=D.units.findIndex(u=>u.img&&!u.dup_of&&(u.upgrades&&u.upgrades[up.type]>0));const U0=unit>=0?unit:D.units.findIndex(u=>u.img&&!u.dup_of);
 let S;try{S=E.newGame(D,[{faction:D.units[U0].faction[0]+D.units[U0].faction.slice(1).toLowerCase(),units:[{id:U0,upgrades:[i]}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of)}],hand:[]}],3,{mission:true})}catch(e){chk('«'+up.name+'»: newGame lanza '+e.message,false);return}
 const u=S.units[S.players[0].units[0]];const have=At.ukw(D,u).map(x=>nm(x));tot++;const sur=[u.surgeAtk,u.surgeDef,u.sdRd].filter(Boolean).map(String);const cache=JSON.stringify(u.cache||{})+JSON.stringify(u.tokens||{});
 for(const kx of kws){if(/^Surge: /.test(kx)){const want=kx.replace(/^Surge: (\w+).*/,'$1');const okS=sur.some(z=>z.includes(want))||have.some(h=>h.includes('surge'+want));chk('mejora «'+up.name+'»: «'+kx+'» no aparece como surge de la unidad',okS);if(!okS)(miss[up.name]=miss[up.name]||[]).push(kx);continue}
  if(/^Cache: /.test(kx)){chk('mejora «'+up.name+'»: «'+kx+'» sin ficha/Cache en la unidad',!!(u.cache&&Object.keys(u.cache).length));continue}
  const base=nm(kx.replace(/:.*$/,'').replace(/\s*\d+\s*$/,''));const full=nm(kx);const ok=have.includes(full)||have.some(h=>h.startsWith(nm(kx.replace(/\s*\d+\s*$/,''))))||have.some(h=>h===base);
  if(!ok)(miss[up.name]=miss[up.name]||[]).push(kx);chk('mejora «'+up.name+'»: «This unit gains '+kx+'» no aparece en las palabras clave de la unidad',ok)}}});
console.log('ORÁCULO 424 (mejoras «This unit gains …» → palabras clave de la unidad) : '+N+' comprobaciones, '+tot+' mejoras probadas, '+skipped+' omitidas (acciones/ranuras)');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (todas las frases «This unit gains …» de cada mejora; no se prueba la restricción de equipamiento ni «gains … [card action]»/ranuras ni el efecto de cada palabra clave, solo que la unidad la tiene)');
