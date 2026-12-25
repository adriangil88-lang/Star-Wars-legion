// ORÁCULO 169: palabras clave base de CADA unidad (data.kw, con su X) frente a lo que el motor da a la unidad desplegada (Attack.ukw / kwVal / hasK)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js');
const so=D.commands.find(x=>x.name==='Standing Orders').i;const st=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const FAC={Rebel:'Rebel',Imperial:'Empire',Republic:'Republic',Separatist:'Separatist',Mercenary:'Mercenary'};
let V=[],N=0,unv=[];const norm=s=>String(s).replace(/\s*\((free )?action\)$/i,'').replace(/’/g,"'").trim().toLowerCase();
for(let j=0;j<D.units.length;j++){const u=D.units[j];if(u.dup_of||!(u.kw||[]).length)continue;
 const fac=FAC[u.faction]||({REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'})[String(u.faction).toUpperCase()]||u.faction;
 let S;try{S=E.newGame(D,[{faction:fac,units:[{id:j}],hand:[so,so]},{faction:'Empire',units:[{id:st}],hand:[so]}],3,{format:'standard'})}catch(e){unv.push(u.name+': escena no montable ('+fac+')');continue}
 const U=S.units[S.players[0].units[0]];let got;try{got=At.ukw(D,U).map(norm)}catch(e){unv.push(u.name+': ukw falla');continue}
 if(process.env.MUT==='a'&&j%9===0)got=[];
 for(const k0 of u.kw){N++;let k=k0;
  if(/^Immune: .*,/.test(k)){ // lista de inmunidades = una palabra clave por elemento; «ranged-icon/Range 1 Weapons» = «1 Weapons»
   for(const x of k.slice(8).split(/,\s*/)){const y='immune: '+x.replace(/^(?:Range |ranged-icon )(?:(\d+) )?Weapons$/i,(q,n)=>(n||'1')+' Weapons').trim().toLowerCase();if(!got.includes(y))V.push(u.name+' → inmunidad «'+x+'» no figura en ukw')}continue}
  if(/ X$/.test(k)){const b=k.slice(0,-2).toLowerCase();if(!got.some(g=>g.startsWith(b+' ')&&+g.slice(b.length+1)>0))V.push(u.name+' → «'+k+'» sin valor numérico en el motor');else unv.push(u.name+': «'+k+'» (X en los datos; valor del motor no contrastado con la carta)');continue}
  const n=norm(k);if(!got.includes(n))V.push(u.name+' → palabra clave «'+k+'» no figura en ukw (tiene: '+got.slice(0,8).join(', ')+')');
  const m=/^(.*?) (\d+)$/.exec(String(k).trim());if(m&&!process.env.MUT){const v=At.kwVal(At.ukw(D,U),m[1]);if(v!==null&&v<+m[2])V.push(u.name+' → '+m[1]+' valor del motor '+v+' < '+m[2])}}}
console.log('ORÁCULO 169 (palabras clave base de unidades): '+N+' palabras clave comprobadas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
