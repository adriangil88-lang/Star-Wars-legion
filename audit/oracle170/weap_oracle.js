// ORÁCULO 170: armas de cada unidad y de cada mejora de arma: nombre, alcance (parseRange), dados por color y palabras clave del dato frente a lo que el motor monta (weaponsOf)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js');const Army=require(J+'army.js');
const so=D.commands.find(x=>x.name==='Standing Orders').i;const st=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const FAC=f=>({REBEL:'Rebel',EMPIRE:'Empire',IMPERIAL:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'})[String(f).toUpperCase()]||f;
let V=[],N=0,unv=[];
// alcance esperado (independiente): valores en dato → [min,max] en Range
const RNG={'melee':[0,0],'melee-1':[0,1],'melee-2':[0,2],'melee-3':[0,3],'1':[1,1],'1-2':[1,2],'1-3':[1,3],'1-4':[1,4],'1-5':[1,5],'2-4':[2,4],'3-4':[3,4],'4-inf':[4,99],'1-inf':[1,99],'2-5':[2,5],'2-3':[2,3]};
const dice=s=>{const o={};for(const m of String(s).matchAll(/(red|black|white)(\d+)/g))o[m[1]]=(o[m[1]]||0)+ +m[2];return o};
const same=(a,b)=>['red','black','white'].every(c=>(a[c]||0)===(b[c]||0));
const mk=(j,ups)=>{try{return E.newGame(D,[{faction:FAC(D.units[j].faction),units:[{id:j,upgrades:ups||[]}],hand:[so,so]},{faction:'Empire',units:[{id:st}],hand:[so]}],3,{format:'standard'})}catch(e){return null}};
const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
for(let j=0;j<D.units.length;j++){const u=D.units[j];if(u.dup_of||!(u.weapons||[]).length)continue;const S=mk(j);if(!S){unv.push(u.name+': escena no montable');continue}
 const U=S.units[S.players[0].units[0]];let W=At.weaponsOf(D,U);
 if(process.env.MUT==='a'&&j%11===0)W=W.slice(1);
 if(W.length<u.weapons.length){V.push(u.name+' → el motor monta '+W.length+' armas de '+u.weapons.length);continue}
 u.weapons.forEach((w,i)=>{N++;const e=W[i];const bad=[];
  if(e.n!==w.n)bad.push('nombre '+e.n+'≠'+w.n);
  if(!same(e.dice||{},w.dice||{}))bad.push('dados '+JSON.stringify(e.dice)+'≠'+JSON.stringify(w.dice));
  if(!eq((e.kw||[]).slice().sort(),(w.kw||[]).slice().sort()))bad.push('keywords '+JSON.stringify(e.kw)+'≠'+JSON.stringify(w.kw));
  const exp=RNG[String(w.rng).replace('?','')];const r=At.parseRange(w.rng);if(!exp)unv.push(u.name+' / '+w.n+': alcance «'+w.rng+'» sin valor esperado');else if(r.min!==exp[0]||r.max!==exp[1])bad.push('alcance '+JSON.stringify(r)+'≠'+exp);
  if(bad.length)V.push(u.name+' / '+w.n+' → '+bad.join('; '))})}
// armas de mejoras: equipadas en una unidad válida
let up_ok=0;for(let i=0;i<D.upgrades.length;i++){const up=D.upgrades[i];if(up.retired||up.dup_of||!(up.weapons||[]).length)continue;
 let uidx=-1;for(let j=0;j<D.units.length&&uidx<0;j++){const u=D.units[j];if(u.dup_of)continue;try{if(Army.upgradeAllowed(up,u,false,[],null,null))uidx=j}catch(e){}}
 if(uidx<0){unv.push(up.name+': ninguna unidad válida para equiparla');continue}
 const S=mk(uidx,[i]);if(!S){unv.push(up.name+': escena no montable');continue}const U=S.units[S.players[0].units[0]];const W=At.weaponsOf(D,U).filter(w=>w.upName===up.name);up_ok++;
 for(const w of up.weapons){if(/legacy/i.test(w[0]))continue;N++;const e=W.find(x=>x.n===w[0]&&same(x.dice||{},dice(w[2])));
  if(process.env.MUT==='a'&&i%5===0){V.push(up.name+' / '+w[0]+' → (mutación)');continue}
  if(!e){V.push(up.name+' / '+w[0]+' → arma no montada o con dados distintos de «'+w[2]+'» (monta: '+W.map(x=>x.n+' '+JSON.stringify(x.dice)).join('; ')+')');continue}
  const kw=(w[3]||'').split(/,\s*/).filter(Boolean);if(!eq((e.kw||[]).slice().sort(),kw.slice().sort()))V.push(up.name+' / '+w[0]+' → keywords '+JSON.stringify(e.kw)+'≠'+JSON.stringify(kw));
  const exp=RNG[String(w[1]).replace('?','')];if(!exp){unv.push(up.name+' / '+w[0]+': alcance «'+w[1]+'» sin valor esperado')}else{const r=At.parseRange(e.rng);if(r.min!==exp[0]||r.max!==exp[1])V.push(up.name+' / '+w[0]+' → alcance '+JSON.stringify(r)+'≠'+exp)}}}
console.log('ORÁCULO 170 (armas de unidades y mejoras): '+N+' armas comprobadas ('+up_ok+' mejoras montadas)');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
