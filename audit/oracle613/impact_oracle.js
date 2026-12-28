// ORÁCULO 613: «Impact Grenades» (Impact Grenade melee-1 negro1 Impact 4): Impact X convierte hasta X impactos en críticos antes de Armor (solo contra defensor con Armor). Plantilla 612. // (anterior)  FAQ Poison X: un Trooper no Droid que sufre ≥1 herida por una reserva con Poison X gana X fichas Poison (Gas Grenade melee-1 blanco Poison 1). Plantilla 611. // (anterior)  «Fragmentation Grenades»: «Mientras esta arma esté en la reserva de ataque, esta unidad gana Surge: crit». Plantilla del 610. // (anterior)  fichas de Observation del defensor (FAQ «Observe»: «en el paso Reroll Attack Dice puede gastar cualquier número de fichas de Observation del defensor; relanza 1 dado de ataque por ficha; se gastan de una en una y el mismo dado puede relanzarse varias veces; Aim y Observation en cualquier orden») e «Imperial Probe Droid» («al declarar un ataque contra una unidad con ≥1 Observation, en Declare Defender puedes gastar 1 ficha y agotar la carta; si lo haces la unidad gana 1 Aim»). Atacante Rebel Troopers (4 dados negros; atk_surge anulado en copia local; 0.1 hit, 0.55 surge, 0.99 blank) contra Stormtroopers con Observation; respuestas 'obsN_' use/no por S.atkAns. El motor elige el dado: primero un Blank, si no un Surge sin conversión (decisión del jugador sin popup: UNVERIFIED).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const RT=47,ST=103,LE=42,PD=D.upgrades.findIndex(u=>u.name==='Imperial Probe Droid');const S0=[RT,LE].map(i=>D.units[i].atk_surge);
function run(o){D.units[RT].atk_surge=o.surgeOn?S0[0]:null;D.units[LE].atk_surge=o.surgeOn?S0[1]:null;const af=o.fac||'Rebel',df=D.units[o.def||ST].faction;
 const S=E.newGame(D,[{faction:af,units:[{id:o.atk||RT,upgrades:o.up?[o.up]:[]}],hand:[]},{faction:df,units:[{id:o.def||ST}],hand:[]}],777);
 const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*0.003;m.ang=Math.PI});let lo=0.2,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<0.001)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.units[b].tokens.poison=o.p0||0;if(o.upx)S.units[a].upx=Object.assign({},o.upx);
 const asked=[];S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k!=='string')return undefined;if(k.startsWith('probeDroid')){asked.push('P');return o.probe||'no'}const m=/^obs(\d+)_/.exec(k);if(m){const n=+m[1];asked.push('o'+n);return (o.ans||[])[n]||'no'}return undefined}});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach((e,k)=>{const nm=(o.wmap||[])[k]||o.w;const wi=e.weapons.find(i=>W[i].n===nm);if(wi!==undefined){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma'};
 let c=0;const rnd=()=>{c++;if(c<=na)return o.init[(c-1)%o.init.length];const k=c-na-1;return k<(o.re||[]).length?o.re[k]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{poison:S.units[b].tokens.poison||0,hits:sm.hits,crits:sm.crits,crits:sm.crits,obs:S.units[b].tokens.observation,asked:asked.join(','),aim:S.units[a].tokens.aim,upx:S.units[a].upx||{},nre:r.events.filter(e=>e.t==='observation').length}}
const IMP=D.upgrades.findIndex(u=>u.name==='Impact Grenades'),IGW='Impact Grenade',UN='Unarmed',HB=0.1,BK=0.99,AST=83,K2=48,SW=7;
const Q=(o)=>Object.assign({fac:'Rebel',atk:RT,up:IMP,w:IGW,def:AST,wmap:[IGW,UN,UN,UN],init:[HB,HB,HB,HB]},o);
const cases=[
 ['Impact Grenades + 3 Unarmed, 4 impactos vs AT-ST (Armor 5): Impact 4 → 4 críticos, 0 impactos (Armor no cancela críticos)',Q({}),{hits:0,crits:4}],
 ['1 impacto (la granada) vs Armor 5: 1 crítico',Q({init:[HB,BK,BK,BK]}),{hits:0,crits:1}],
 ['sin Impact Grenades en la reserva (4 Unarmed), 4 impactos: Armor 5 los cancela todos: 0 y 0',Q({up:undefined,wmap:[UN,UN,UN,UN],w:UN}),{hits:0,crits:0}],
 ['todos blank: 0 y 0',Q({init:[BK,BK,BK,BK]}),{hits:0,crits:0}],
 ['vs K-2SO (Armor 1) con 3 impactos: Impact 4 convierte los 3 en críticos: 3 críticos, 0 impactos',Q({def:K2,init:[HB,HB,HB,BK]}),{hits:0,crits:3}],
 ['vs K-2SO sin Impact (4 Unarmed, 3 impactos): Armor 1 cancela 1 → 2 impactos, 0 críticos',Q({def:K2,up:undefined,wmap:[UN,UN,UN,UN],w:UN,init:[HB,HB,HB,BK]}),{hits:2,crits:0}],
 ['vs Swoop Bike Riders (sin Armor, 3 impactos): Impact no convierte: 3 impactos, 0 críticos',Q({def:SW,init:[HB,HB,HB,BK]}),{hits:3,crits:0}],
 ['vs Rebel... Stormtroopers sin Armor (3 impactos): 3 impactos, 0 críticos',Q({def:ST,init:[HB,HB,HB,BK]}),{hits:3,crits:0}]];
for(const[nm,o,ex] of cases){if('up' in o&&o.up===undefined)delete o.up;const x=run(o);tick('I');if(x.err){chk(nm+' '+x.err,false);continue}
 let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify({hits:x.hits,crits:x.crits}),ok)}
D.units[RT].atk_surge=S0[0];D.units[LE].atk_surge=S0[1];
chk('cobertura '+JSON.stringify(cnt),cnt.I===8);
console.log('ORÁCULO 613 (Impact Grenades / Impact X): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Impact + Weak Point (suma), Impact con Immune/Impervious/Makashi/Primitive, Impact solo del arma o de toda la reserva (el motor lo aplica a toda la reserva, como Poison), Impact con Pierce.');
