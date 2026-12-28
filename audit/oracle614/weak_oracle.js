// ORÁCULO 614: Weak Point X: arco (Rear/Sides/Front respecto al frente del defensor): si el atacante está en ese arco, el ataque gana Impact X. Plantilla 613. // (anterior)  «Impact Grenades» (Impact Grenade melee-1 negro1 Impact 4): Impact X convierte hasta X impactos en críticos antes de Armor (solo contra defensor con Armor). Plantilla 612. // (anterior)  FAQ Poison X: un Trooper no Droid que sufre ≥1 herida por una reserva con Poison X gana X fichas Poison (Gas Grenade melee-1 blanco Poison 1). Plantilla 611. // (anterior)  «Fragmentation Grenades»: «Mientras esta arma esté en la reserva de ataque, esta unidad gana Surge: crit». Plantilla del 610. // (anterior)  fichas de Observation del defensor (FAQ «Observe»: «en el paso Reroll Attack Dice puede gastar cualquier número de fichas de Observation del defensor; relanza 1 dado de ataque por ficha; se gastan de una en una y el mismo dado puede relanzarse varias veces; Aim y Observation en cualquier orden») e «Imperial Probe Droid» («al declarar un ataque contra una unidad con ≥1 Observation, en Declare Defender puedes gastar 1 ficha y agotar la carta; si lo haces la unidad gana 1 Aim»). Atacante Rebel Troopers (4 dados negros; atk_surge anulado en copia local; 0.1 hit, 0.55 surge, 0.99 blank) contra Stormtroopers con Observation; respuestas 'obsN_' use/no por S.atkAns. El motor elige el dado: primero un Blank, si no un Surge sin conversión (decisión del jugador sin popup: UNVERIFIED).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const RT=47,ST=103,LE=42,PD=D.upgrades.findIndex(u=>u.name==='Imperial Probe Droid');const S0=[RT,LE].map(i=>D.units[i].atk_surge);
function run(o){D.units[RT].atk_surge=o.surgeOn?S0[0]:null;D.units[LE].atk_surge=o.surgeOn?S0[1]:null;const af=o.fac||'Rebel',df=D.units[o.def||ST].faction;
 const S=E.newGame(D,[{faction:af,units:[{id:o.atk||RT,upgrades:o.up?[o.up]:[]}],hand:[]},{faction:df,units:[{id:o.def||ST}],hand:[]}],777);
 const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=o.dang||0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*0.003;m.ang=Math.PI});let lo=0.2,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<0.001)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.units[b].tokens.poison=o.p0||0;if(o.upx)S.units[a].upx=Object.assign({},o.upx);
 const asked=[];S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k!=='string')return undefined;if(k.startsWith('probeDroid')){asked.push('P');return o.probe||'no'}const m=/^obs(\d+)_/.exec(k);if(m){const n=+m[1];asked.push('o'+n);return (o.ans||[])[n]||'no'}return undefined}});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach((e,k)=>{const nm=(o.wmap||[])[k]||o.w;const wi=e.weapons.find(i=>W[i].n===nm);if(wi!==undefined){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma'};
 let c=0;const rnd=()=>{c++;if(c<=na)return o.init[(c-1)%o.init.length];const k=c-na-1;return k<(o.re||[]).length?o.re[k]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{poison:S.units[b].tokens.poison||0,hits:sm.hits,crits:sm.crits,crits:sm.crits,obs:S.units[b].tokens.observation,asked:asked.join(','),aim:S.units[a].tokens.aim,upx:S.units[a].upx||{},nre:r.events.filter(e=>e.t==='observation').length}}
const UN='Unarmed',HB=0.1,BK=0.99,P=Math.PI;
const Q=(o)=>Object.assign({fac:'Rebel',atk:RT,up:undefined,w:UN,def:83,wmap:[UN,UN,UN,UN],init:[HB,HB,HB,HB]},o);
const cases=[
 ['AT-ST (Weak Point 1: Rear), atacante en el FRENTE: Armor 5 cancela los 4 impactos → 0/0',Q({dang:0}),{hits:0,crits:0}],
 ['AT-ST, atacante por la ESPALDA: Impact 1 → 1 crítico, 3 impactos cancelados por Armor',Q({dang:P}),{hits:0,crits:1}],
 ['AT-ST, atacante de LADO: no es Rear → 0/0',Q({dang:P/2}),{hits:0,crits:0}],
 ['A-A5 (Weak Point 2: Rear) espalda: Impact 2 → 2 críticos, 2 impactos cancelados',Q({def:15,dang:P}),{hits:0,crits:2}],
 ['A-A5 frente: 0/0',Q({def:15,dang:0}),{hits:0,crits:0}],
 ['TX-225 (Weak Point 1: Sides) de LADO: 1 crítico',Q({def:67,dang:P/2}),{hits:0,crits:1}],
 ['TX-225 por la espalda: no es Sides → 0/0',Q({def:67,dang:P}),{hits:0,crits:0}],
 ['TX-225 por el frente: 0/0',Q({def:67,dang:0}),{hits:0,crits:0}],
 ['Saber-Class (Weak Point 1: Rear, Sides) por la espalda: 1 crítico (cuenta una vez)',Q({def:145,dang:P}),{hits:0,crits:1}],
 ['Saber-Class de lado: 1 crítico',Q({def:145,dang:P/2}),{hits:0,crits:1}],
 ['Saber-Class por el frente: 0/0',Q({def:145,dang:0}),{hits:0,crits:0}],
 ['AT-ST con el atacante a ~115° del frente (Sides, no Rear): 0/0',Q({dang:2.0}),{hits:0,crits:0}],
 ['AT-ST con el atacante a ~115° por el otro lado (Sides, no Rear): 0/0',Q({dang:-2.0}),{hits:0,crits:0}],
 ['TX-225 con el atacante a ~115° del frente (Sides): 1 crítico',Q({def:67,dang:2.0}),{hits:0,crits:1}],
 ['TX-225 con el atacante a ~115° por el otro lado (Sides): 1 crítico',Q({def:67,dang:-2.0}),{hits:0,crits:1}],
 ['AT-ST con el atacante a ~150° (Rear): 1 crítico',Q({dang:2.6}),{hits:0,crits:1}],
 ['A-A5 espalda con solo 1 impacto (Weak Point 2 limitado por impactos): 1 crítico',Q({def:15,dang:P,init:[HB,BK,BK,BK]}),{hits:0,crits:1}],
 ['Weak Point + Impact Grenades (suma 4+2) con 4 impactos contra A-A5 espalda: 4 críticos',Q({def:15,dang:P,up:D.upgrades.findIndex(u=>u.name==='Impact Grenades'),wmap:['Impact Grenade',UN,UN,UN]}),{hits:0,crits:4}]];
for(const[nm,o,ex] of cases){if('up' in o&&o.up===undefined)delete o.up;const x=run(o);tick('W');if(x.err){chk(nm+' '+x.err,false);continue}
 let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify({hits:x.hits,crits:x.crits}),ok)}
D.units[RT].atk_surge=S0[0];D.units[LE].atk_surge=S0[1];
chk('cobertura '+JSON.stringify(cnt),cnt.W===18);
console.log('ORÁCULO 614 (Weak Point X: arco): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Weak Point con atacante en el límite de arcos (45°), con varias minis atacantes en arcos distintos (líder), Major Marquand ("Weak Point: Rear 1" mal formado en datos), Weak Point + Primitive, vs defensor con varias minis.');
