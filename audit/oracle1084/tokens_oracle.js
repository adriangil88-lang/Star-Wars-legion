/* ORÁCULO 1084: componentes (data.battle[].extra) de las cartas de Objetivo/Condición/Despliegue contra los números del texto de Setup, calculados a mano desde el texto oficial (DOC57 BattleCards): cada jugador × cantidad, +1 central si el texto lo pide. */
const D=require(require('path').resolve(__dirname,'../../data/data.json'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const by=(nm,kind)=>D.battle.filter(x=>x.name===nm&&x.kind===kind&&x.mode!=='blitz');
const cnt=(x,t)=>(Array.isArray(x.extra)?x.extra:[]).filter(e=>e===t).length;
/* [carta, tipo, componente, esperado, fórmula en el texto] */
const T=[['ALIGN THE RELAY','objective','Objective Token',5,'1 central + 2 por jugador × 2'],['SUPPLY RUN','objective','Objective Token',4,'2 Supply Caches × 2 jugadores'],['SURFACE SCAN','objective','Objective Token',4,'2 Scanners × 2 jugadores'],['MARKED TARGETS','objective','Victory Token',8,'(2 aliadas + 2 enemigas) × 2 jugadores'],['DESTROY ENEMY BASE','objective','POI Token',2,'1 Base por jugador'],['DESTROY ENEMY BASE','objective','Objective Token',2,'1 Bomb por jugador'],['CUNNING DEPLOYMENT','condition','Dodge Token',3,'3 unidades ganan 1 Dodge'],['FORTIFIED POSITION','condition','Barricade',3,'hasta 3 barricadas']];
for(const [nm,k,c,e,f] of T){const xs=by(nm,k);chk(nm+': existe',xs.length>=1);for(const x of xs)chk(nm+' #'+x.i+': '+c+' = '+e+' ('+f+')',cnt(x,c)===e)}
for(const x of D.battle){if(x.kind!=='deployment'||x.mode==='blitz'||typeof x.txt!=='string')continue;const m=x.txt.match(/Place (\d+) [A-Z][\w' !,]*? \(POI\)/);if(m)chk(x.name+' #'+x.i+': POI Token = '+m[1],cnt(x,'POI Token')===+m[1])}
console.log('ORÁCULO 1084 (componentes de cartas de Batalla): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
