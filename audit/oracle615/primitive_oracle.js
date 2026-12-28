// ORÁCULO 615: Primitive (FAQ): si la reserva tiene Primitive y el defensor tiene Armor X, tras Impact todos los críticos pasan a impactos (y luego Armor los cancela). Ewok Slingers (6 minis, Slings negro 1 1-2 Primitive) y Wicket (Sling Pierce 1+Primitive). Plantilla 613. // (anterior)  «Impact Grenades» (Impact Grenade melee-1 negro1 Impact 4): Impact X convierte hasta X impactos en críticos antes de Armor (solo contra defensor con Armor). Plantilla 612. // (anterior)  FAQ Poison X: un Trooper no Droid que sufre ≥1 herida por una reserva con Poison X gana X fichas Poison (Gas Grenade melee-1 blanco Poison 1). Plantilla 611. // (anterior)  «Fragmentation Grenades»: «Mientras esta arma esté en la reserva de ataque, esta unidad gana Surge: crit». Plantilla del 610. // (anterior)  fichas de Observation del defensor (FAQ «Observe»: «en el paso Reroll Attack Dice puede gastar cualquier número de fichas de Observation del defensor; relanza 1 dado de ataque por ficha; se gastan de una en una y el mismo dado puede relanzarse varias veces; Aim y Observation en cualquier orden») e «Imperial Probe Droid» («al declarar un ataque contra una unidad con ≥1 Observation, en Declare Defender puedes gastar 1 ficha y agotar la carta; si lo haces la unidad gana 1 Aim»). Atacante Rebel Troopers (4 dados negros; atk_surge anulado en copia local; 0.1 hit, 0.55 surge, 0.99 blank) contra Stormtroopers con Observation; respuestas 'obsN_' use/no por S.atkAns. El motor elige el dado: primero un Blank, si no un Surge sin conversión (decisión del jugador sin popup: UNVERIFIED).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const RT=47,ST=103,LE=42,PD=D.upgrades.findIndex(u=>u.name==='Imperial Probe Droid');const S0=[RT,LE].map(i=>D.units[i].atk_surge);
function run(o){D.units[RT].atk_surge=o.surgeOn?S0[0]:null;D.units[LE].atk_surge=o.surgeOn?S0[1]:null;const af=o.fac||'Rebel',df=D.units[o.def||ST].faction;
 const S=E.newGame(D,[{faction:af,units:[{id:o.atk||RT,upgrades:o.up?[o.up]:[]}],hand:[]},{faction:df,units:[{id:o.def||ST}],hand:[]}],777);
 const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=o.dang||0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*0.003;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.units[b].tokens.poison=o.p0||0;if(o.upx)S.units[a].upx=Object.assign({},o.upx);
 const asked=[];S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k!=='string')return undefined;if(k.startsWith('probeDroid')){asked.push('P');return o.probe||'no'}const m=/^obs(\d+)_/.exec(k);if(m){const n=+m[1];asked.push('o'+n);return (o.ans||[])[n]||'no'}return undefined}});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach((e,k)=>{const nm=(o.wmap||[])[k]||o.w;const wi=e.weapons.find(i=>W[i].n===nm);if(wi!==undefined){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma'};
 let c=0;const rnd=()=>{c++;if(c<=na)return o.init[(c-1)%o.init.length];const k=c-na-1;return k<(o.re||[]).length?o.re[k]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{poison:S.units[b].tokens.poison||0,hits:sm.hits,crits:sm.crits,crits:sm.crits,obs:S.units[b].tokens.observation,asked:asked.join(','),aim:S.units[a].tokens.aim,upx:S.units[a].upx||{},nre:r.events.filter(e=>e.t==='observation').length}}
const SL='Slings',CR=0.4,HB=0.1,BK=0.99,K2=48,AST=83,STR=103,EW=12,WI=56;
const Q=(o)=>Object.assign({fac:'Rebel',atk:EW,w:SL,def:K2,init:[CR,CR,CR,CR,CR,CR]},o);
const cases=[
 ['Ewok Slingers: 6 críticos vs K-2SO (Armor 1): Primitive los pasa a 6 impactos; Armor 1 cancela uno → 5 impactos, 0 críticos',Q({}),{hits:5,crits:0}],
 ['3 críticos + 3 impactos vs K-2SO: igual, 5 impactos y 0 críticos',Q({init:[CR,CR,CR,HB,HB,HB]}),{hits:5,crits:0}],
 ['1 crítico y 5 blank vs K-2SO: crítico → impacto → Armor 1 lo cancela: 0/0',Q({init:[CR,BK,BK,BK,BK,BK]}),{hits:0,crits:0}],
 ['2 críticos vs Stormtroopers (sin Armor): Primitive NO actúa: 2 críticos, 0 impactos',Q({def:STR,init:[CR,CR,BK,BK,BK,BK]}),{hits:0,crits:2}],
 ['2 críticos + 1 impacto vs Stormtroopers: 1 impacto y 2 críticos',Q({def:STR,init:[CR,CR,HB,BK,BK,BK]}),{hits:1,crits:2}],
 ['6 críticos vs AT-ST (Armor 5): 6 impactos − Armor 5 = 1 impacto, 0 críticos',Q({def:AST}),{hits:1,crits:0}],
 ['control (Rebel Troopers A280 sin Primitive): 4 críticos vs AT-ST: Armor no cancela críticos → 0 impactos, 4 críticos',Q({atk:RT,w:'A280 Blaster Rifle',def:AST,init:[CR,CR,CR,CR]}),{hits:0,crits:4}],
 ['orden Impact→Primitive: 6 impactos vs AT-ST por la espalda (Weak Point 1 = Impact 1): 1 impacto→crítico, Primitive lo devuelve a impacto: 6 impactos − Armor 5 = 1 impacto, 0 críticos (si Primitive fuera antes quedaría 1 crítico)',Q({def:AST,dang:Math.PI,init:[HB,HB,HB,HB,HB,HB]}),{hits:1,crits:0}],
 ['mismo ataque por el frente: 6 impactos − 5 = 1 impacto, 0 críticos',Q({def:AST,dang:0,init:[HB,HB,HB,HB,HB,HB]}),{hits:1,crits:0}],
 ['todos blank vs K-2SO: 0/0',Q({init:[BK,BK,BK,BK,BK,BK]}),{hits:0,crits:0}],
 ['Wicket (Sling Primitive, Pierce 1) 1 crítico vs K-2SO: crítico → impacto → Armor 1: 0/0',Q({w:'Sling',atk:WI,def:K2,init:[CR]}),{hits:0,crits:0}],
 ['Wicket Sling 1 crítico vs Stormtroopers: 1 crítico',Q({w:'Sling',atk:WI,def:STR,init:[CR]}),{hits:0,crits:1}]];
for(const[nm,o,ex] of cases){const x=run(o);tick('P');if(x.err){chk(nm+' '+x.err,false);continue}
 let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify({hits:x.hits,crits:x.crits}),ok)}
D.units[RT].atk_surge=S0[0];D.units[LE].atk_surge=S0[1];
chk('cobertura '+JSON.stringify(cnt),cnt.P===12);
console.log('ORÁCULO 615 (Primitive): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Primitive con Impact/Weak Point/Ram previo (el orden crit→hit tras Impact), Primitive de un arma distinto de la reserva completa, Primitive con Pierce/Surge, defensa con Armor y Impervious/Immune.');
