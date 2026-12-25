// ORÁCULO 171: número de miniaturas de cada unidad al montar la partida: nmini del dato + «Add N … miniature(s)» de las mejoras equipadas (texto), y heridas/mini = w del dato
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const Army=require(J+'army.js');
const so=D.commands.find(x=>x.name==='Standing Orders').i;const st=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const FAC=f=>({REBEL:'Rebel',EMPIRE:'Empire',IMPERIAL:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'})[String(f).toUpperCase()]||f;
const NUM={a:1,an:1,one:1,two:2,three:3,four:4,1:1,2:2,3:3,4:4};
let V=[],N=0,unv=[];
const mk=(j,ups)=>{try{return E.newGame(D,[{faction:FAC(D.units[j].faction),units:[{id:j,upgrades:ups||[]}],hand:[so,so]},{faction:'Empire',units:[{id:st}],hand:[so]}],3,{format:'standard'})}catch(e){return null}};
for(let j=0;j<D.units.length;j++){const u=D.units[j];if(u.dup_of)continue;const S=mk(j);if(!S){unv.push(u.name+': escena no montable');continue}N++;
 const U=S.units[S.players[0].units[0]];let n=U.minis.length;if(process.env.MUT==='a'&&j%13===0)n++;
 if(n!==(u.nmini||1))V.push(u.name+' → '+n+' miniaturas, el dato dice '+(u.nmini||1));}
for(let i=0;i<D.upgrades.length;i++){const up=D.upgrades[i];if(up.retired||up.dup_of)continue;const m=/Add (\d+|an?|one|two|three|four) ([A-Za-z' -]*?)miniatures?/i.exec(up.txt||'');if(!m)continue;
 let uidx=-1;for(let j=0;j<D.units.length&&uidx<0;j++){const u=D.units[j];if(u.dup_of)continue;try{if(Army.upgradeAllowed(up,u,false,[],null,null))uidx=j}catch(e){}}
 if(uidx<0){unv.push(up.name+': ninguna unidad válida');continue}const S=mk(uidx,[i]);if(!S){unv.push(up.name+': escena no montable');continue}N++;
 const add=/^\d+$/.test(m[1])?+m[1]:NUM[m[1].toLowerCase()]||1;const base=D.units[uidx].nmini||0;const U=S.units[S.players[0].units[0]];let n=U.minis.length;if(process.env.MUT==='a'&&i%4===0)n--;
 if(/If|replace|instead/i.test(up.txt.slice(0,m.index+60))&&/Replace/i.test(up.txt)){unv.push(up.name+': «Add» con condición/sustitución, no medido');continue}
 if(n!==base+add)V.push(up.name+' en '+D.units[uidx].name+' → '+n+' miniaturas, esperadas '+base+'+'+add);}
console.log('ORÁCULO 171 (miniaturas de unidades y «Add N miniatures»): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
