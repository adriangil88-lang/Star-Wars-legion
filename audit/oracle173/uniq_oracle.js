// ORÁCULO 173: cartas únicas/limitadas (bullets •): con b bullets, b copias del nombre no dan error de «única/limitada» y b+1 copias sí (unidades y mejoras)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
const FN=f=>({REBEL:'Rebel',EMPIRE:'Empire',IMPERIAL:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'})[String(f).toUpperCase()]||f;
const isUL=e=>/es única|es limitada/.test(e);const base=n=>String(n).replace(/\s*\([^)]*\)$/,'');
let V=[],N=0,unv=[];
const ulErr=(army)=>{const R=Army.validate(D,army);return (R.errs||R.errors||[]).filter(isUL)};
// índice de mínimo de bullets por nombre base (como dice el reglamento: tope = el menor de las cartas con ese nombre)
const cap={};for(const u of D.units){if(u.dup_of||u.retired)continue;if(u.bul)cap[base(u.name)]=cap[base(u.name)]?Math.min(cap[base(u.name)],u.bul):u.bul}
for(const u of D.upgrades){if(u.dup_of||u.retired)continue;if(u.bul)cap[base(u.name)]=cap[base(u.name)]?Math.min(cap[base(u.name)],u.bul):u.bul}
const mk=(i,n)=>({faction:FN(D.units[i].faction),format:'standard',units:Array.from({length:n},()=>({id:i,upgrades:[]}))});
for(let i=0;i<D.units.length;i++){const u=D.units[i];if(u.dup_of||u.retired||!u.bul)continue;const b=cap[base(u.name)];N++;
 let e1=ulErr(mk(i,b)),e2=ulErr(mk(i,b+1));if(process.env.MUT==='a'&&i%5===0)e2=[];
 if(e1.length)V.push(u.name+' ('+b+'•): con '+b+' copias el motor da error: '+e1[0]);
 if(!e2.length)V.push(u.name+' ('+b+'•): con '+(b+1)+' copias el motor NO da error de única/limitada')}
// mejoras: se equipa la misma mejora en b+1 unidades distintas (una copia por unidad); unidad válida cualquiera donde sea legal
for(let k=0;k<D.upgrades.length;k++){const up=D.upgrades[k];if(up.dup_of||up.retired||!up.bul)continue;const b=cap[base(up.name)];
 let host=-1;for(let j=0;j<D.units.length&&host<0;j++){const u=D.units[j];if(u.dup_of||u.retired)continue;try{if(Army.upgradeAllowed(up,u,false,[],null,null)&&((u.upgrades||{})[up.type]||0)>0)host=j}catch(e){}}
 if(host<0){unv.push(up.name+': sin unidad anfitriona con ranura '+up.type);continue}N++;
 const ar=n=>({faction:FN(D.units[host].faction),format:'standard',units:Array.from({length:n},()=>({id:host,upgrades:[k]}))});
 const mine=x=>x.filter(e=>e.includes('«'+base(up.name)+'»'));let e1=mine(ulErr(ar(b))),e2=mine(ulErr(ar(b+1)));if(process.env.MUT==='a'&&k%5===0)e2=[];
 if(e1.length)V.push(up.name+' ('+b+'•): con '+b+' copias el motor da error: '+e1[0]);
 if(!e2.length)V.push(up.name+' ('+b+'•): con '+(b+1)+' copias el motor NO da error de única/limitada')}
console.log('ORÁCULO 173 (cartas únicas/limitadas): '+N+' cartas comprobadas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
