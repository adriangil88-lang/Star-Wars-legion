// ORÁCULO 683: efecto real de Wookiee Life Debt tras aceptar (CC.wldAsk): Armor 1 efectivo en la defensa de Luke (At.resolve, menos o igual Heridas que sin Armor y menos en algún caso), Guardian 2 de Han & Chewie visible en sus keywords, y limpieza de los temporales al final (CC.tokWatch → wldClean).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),CC=require(J+'cardcmd.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const CI=n=>D.commands.findIndex(c=>c.name===n);
function mk(){const S=E.newGame(D,[{faction:'Rebel',units:[{id:54},{id:33},{id:22}],hand:[CI('Wookiee Life Debt')]},{faction:'Empire',units:[{id:103}],hand:[]}],4);
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=CI('Wookiee Life Debt');S.round=1;
 const[h,ch,lk]=S.players[0].units,at=S.players[1].units[0];
 S.units[h].minis.forEach((m,i)=>{m.x=30;m.y=30+i*1.5;m.ang=0});S.units[ch].minis.forEach((m,i)=>{m.x=34;m.y=30+i*1.5;m.ang=0});S.units[lk].minis.forEach((m,i)=>{m.x=33;m.y=33+i*1.5;m.ang=0});
 S.units[at].minis.forEach((m,i)=>{m.x=33;m.y=46+i*1.5;m.ang=Math.PI});S.units[at].cbonus=20;S.units[lk].cbonus=20;return{S,h,lk,at}}
const kwOf=(S,id)=>(S.units[id].kwTmp||[]).slice();
const hasKw=(S,id,k)=>kwOf(S,id).includes(k);
{tick('Q');const{S,h,lk,at}=mk();CX.setD(D);CC.wldAsk(D,S,at,lk,[],()=> 'use');
 chk('Tras aceptar: Luke kwTmp Armor 1, Han Guardian 2: '+kwOf(S,lk)+' | '+kwOf(S,h),hasKw(S,lk,'Armor 1')&&hasKw(S,h,'Guardian 2'))
 const S0=JSON.parse(JSON.stringify(S));CC.tokWatch(D,S0,S,[]);
 tick('Q');chk('Tras tokWatch (fin de acción/ataque) los temporales se limpian: '+kwOf(S,lk)+' | '+kwOf(S,h),!hasKw(S,lk,'Armor 1')&&!hasKw(S,h,'Guardian 2'))}
// Armor 1 en la defensa real: heridas con / sin Armor 1 (misma semilla), Stormtroopers atacando a Luke
function wounds(arm,seed){const{S,lk,at}=mk();S.players[0].played=null;const chw=S.players[0].units[1];S.units[chw].deployed=false;S.units[S.players[0].units[0]].deployed=false;if(arm)(S.units[lk].kwTmp=S.units[lk].kwTmp||[]).push('Armor 1');S.cur={uid:at,actions:2,done:[]};
 const po=At.poolOptions(D,S,at,lk);if(!po.ok)return null;const W=At.weaponsOf(D,S.units[at]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>!/Unarmed|Grenade/i.test(W[i].n));if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return null;
 let x=seed;const rnd=()=>{x=(x*1664525+1013904223)%4294967296;return x/4294967296};
 const before=At.woundsOn?At.woundsOn(S.units[lk]):0;const r=At.resolve(D,S,rnd,at,lk,ch,{noAsk:true,autoWound:true});const after=At.woundsOn?At.woundsOn(S.units[lk]):0;return{w:after-before,err:r.error,ev:process.env.DBG2?JSON.stringify(r.events).slice(0,900):undefined}}
let lessSome=0,never=0,n=0;for(let sd=1;sd<=40;sd++){const a=wounds(false,sd),b=wounds(true,sd);if(!a||!b||a.err||b.err)continue;n++;if(b.w>a.w)never++;if(b.w<a.w)lessSome++}
tick('Q');chk('Armor 1 nunca aumenta las Heridas (n='+n+', excepciones '+never+')',n>=20&&never===0);
tick('Q');chk('Armor 1 reduce Heridas en algún caso (casos '+lessSome+')',lessSome>0);
{tick('Q');const{S,lk,at}=mk();S.cur={uid:at,actions:2,done:[]};const po=At.poolOptions(D,S,at,lk);const W=At.weaponsOf(D,S.units[at]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>!/Unarmed|Grenade/i.test(W[i].n));if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});
 const r=At.resolve(D,S,()=>0.1,at,lk,ch,{noAsk:true,autoWound:true});const w=r.events.filter(e=>e.t==='cmdfx'&&e.card==='Wookiee Life Debt').length;
 chk('Ataque real a Luke con la carta jugada: WLD se ofrece/aplica una vez en Declare Defender ('+w+') y Luke gana Supresión: '+(S.units[lk].tokens.suppression||0),w===1&&(S.units[lk].tokens.suppression||0)>=1)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===5);
console.log('ORÁCULO 683 (Wookiee Life Debt efectos): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: Guardian 2 de Han & Chewie efectivo en At.resolve (solo se comprueba el keyword), Armor con Pierce, limpieza si el ataque no llega a resolverse.');
if(process.env.DBG){for(let sd=1;sd<=40;sd++){const a=wounds(false,sd),b=wounds(true,sd);if(a&&b&&b.w>a.w)console.log('seed',sd,a,b)}}
