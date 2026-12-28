// ORÁCULO 611: «Fragmentation Grenades»: «Mientras esta arma esté en la reserva de ataque, esta unidad gana Surge: crit». Plantilla del 610. // (anterior)  fichas de Observation del defensor (FAQ «Observe»: «en el paso Reroll Attack Dice puede gastar cualquier número de fichas de Observation del defensor; relanza 1 dado de ataque por ficha; se gastan de una en una y el mismo dado puede relanzarse varias veces; Aim y Observation en cualquier orden») e «Imperial Probe Droid» («al declarar un ataque contra una unidad con ≥1 Observation, en Declare Defender puedes gastar 1 ficha y agotar la carta; si lo haces la unidad gana 1 Aim»). Atacante Rebel Troopers (4 dados negros; atk_surge anulado en copia local; 0.1 hit, 0.55 surge, 0.99 blank) contra Stormtroopers con Observation; respuestas 'obsN_' use/no por S.atkAns. El motor elige el dado: primero un Blank, si no un Surge sin conversión (decisión del jugador sin popup: UNVERIFIED).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const RT=47,ST=103,LE=42,PD=D.upgrades.findIndex(u=>u.name==='Imperial Probe Droid');const S0=[RT,LE].map(i=>D.units[i].atk_surge);
function run(o){D.units[RT].atk_surge=o.surgeOn?S0[0]:null;D.units[LE].atk_surge=o.surgeOn?S0[1]:null;const af=o.fac||'Rebel',df=af==='Rebel'?'Empire':'Rebel';
 const S=E.newGame(D,[{faction:af,units:[{id:o.atk||RT,upgrades:o.up?[o.up]:[]}],hand:[]},{faction:df,units:[{id:o.def||ST}],hand:[]}],777);
 const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*0.003;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.units[b].tokens.observation=o.obs;if(o.upx)S.units[a].upx=Object.assign({},o.upx);
 const asked=[];S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k!=='string')return undefined;if(k.startsWith('probeDroid')){asked.push('P');return o.probe||'no'}const m=/^obs(\d+)_/.exec(k);if(m){const n=+m[1];asked.push('o'+n);return (o.ans||[])[n]||'no'}return undefined}});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach((e,k)=>{const nm=(o.wmap||[])[k]||o.w;const wi=e.weapons.find(i=>W[i].n===nm);if(wi!==undefined){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma'};
 let c=0;const rnd=()=>{c++;if(c<=na)return o.init[(c-1)%o.init.length];const k=c-na-1;return k<(o.re||[]).length?o.re[k]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{hits:sm.hits,crits:sm.crits,crits:sm.crits,obs:S.units[b].tokens.observation,asked:asked.join(','),aim:S.units[a].tokens.aim,upx:S.units[a].upx||{},nre:r.events.filter(e=>e.t==='observation').length}}
const H=0.1,SU=0.55,RS=0.8,BL=0.99,WS=0.3,RW='A280 Blaster Rifle',FG='Frag Grenade',EW='E-11 Blaster Rifle';
const FR=D.upgrades.findIndex(u=>u.name==='Fragmentation Grenades');if(FR<0)chk('datos',false);
const cases=[
 ['Rebel Troopers sin surge, con Frag en la unidad pero SIN granada en la reserva (todas A280): surges negros → blank, 0 críticos',{up:FR,w:RW,init:[SU,SU,SU,SU]},{hits:0,crits:0}],
 ['una mini lanza la granada (dado rojo surge) y las otras A280 con surge negro: los 4 surges → crítico (4 críticos)',{up:FR,wmap:[FG,RW,RW,RW],init:[RS,SU,SU,SU]},{hits:0,crits:4}],
 ['con granada: dados [Hit(rojo), Surge,Surge,Surge] → 1 impacto + 3 críticos',{up:FR,wmap:[FG,RW,RW,RW],init:[H,SU,SU,SU]},{hits:1,crits:3}],
 ['granada en la reserva y 4 Blank: nada',{up:FR,wmap:[FG,RW,RW,RW],init:[BL,BL,BL,BL]},{hits:0,crits:0}],
 ['sin la mejora Frag, los mismos dados (A280, surge negro) → 0',{wmap:[RW,RW,RW,RW],init:[SU,SU,SU,SU]},{hits:0,crits:0}],
 ['Stormtroopers (surge: hit) SIN granada en la reserva: surge → impacto (4 impactos, 0 críticos)',{atk:ST,fac:'Empire',def:RT,up:FR,w:EW,init:[WS,WS,WS,WS]},{hits:4,crits:0}],
 ['Stormtroopers con granada en la reserva: el surge pasa de hit a crit (el de la mejora sustituye): 4 críticos',{atk:ST,fac:'Empire',def:RT,up:FR,wmap:[FG,EW,EW,EW],init:[RS,WS,WS,WS]},{hits:0,crits:4}]];
for(const[nm,o,ex] of cases){const x=run(o);tick('F');if(x.err){chk(nm+' '+x.err,false);continue}
 let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify({hits:x.hits,crits:x.crits}),ok)}
D.units[RT].atk_surge=S0[0];D.units[LE].atk_surge=S0[1];
chk('cobertura '+JSON.stringify(cnt),cnt.F===7);
console.log('ORÁCULO 611 (Fragmentation Grenades): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Frag con un surge que ya se convirtió por ficha de Surge, granada de una mini muerta, Frag con unidades con Jedi Hunter/atk_surge crítico de por sí, que el surge crit sustituya al surge propio (el texto dice «gana»; el motor sustituye).');
