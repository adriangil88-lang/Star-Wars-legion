// ORÁCULO 761 (Coraje para Pánico: Commander aliado a Range 3 con mayor Coraje; Coraje '-' ⇒ nunca Pánico; Command Vehicle X; derrotado/rival/no desplegado no cuentan)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),M=require(J+'mission.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const MM={small:27,medium:40,large:50,huge:100};const rad=id=>MM[Geo.baseKey(D.units[id])]/2/25.4;
// u1 = tropa (149 Clone Trooper Infantry, Coraje 2); u2 = fuente (Commander); gap = distancia borde a borde
const mk=(src,gap,o)=>{o=o||{};const fac=D.units[o.u1||149].faction==='EMPIRE'?'Empire':'Republic';const S=E.newGame(D,[{faction:fac,units:[{id:o.u1||149,upgrades:[]},{id:src,upgrades:[]},{id:o.third||(fac==='Empire'?83:149),upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:15,upgrades:[]}],hand:[]}],4,{});for(const k in S.units)S.units[k].deployed=true;
 S.units.u1.minis.forEach((m,i)=>{m.x=20;m.y=18;m.ang=0});const c=20+rad(o.u1||149)+gap+rad(src);S.units.u2.minis.forEach((m,i)=>{m.x=c;m.y=18;m.ang=0});S.units.u3.minis.forEach((m,i)=>{m.x=20;m.y=33;m.ang=0});S.units.u4.minis.forEach((m,i)=>{m.x=60+i;m.y=5;m.ang=0});S.units.u5.minis.forEach((m,i)=>{m.x=60+i;m.y=8;m.ang=0});if(o.mod)o.mod(S);return S};
const pc=S=>M.panicCourage(D,S.units.u1,S);
// 1. propio sin Commander cerca
{const S=mk(149,40,{mod:S=>{S.units.u2.defeated=true}});tick('own');chk('sin Commander cerca: Coraje propio 2 ('+pc(S)+')',pc(S)===2);S.units.u1.cbonus=1;tick('own');chk('cbonus suma al Coraje propio',pc(S)===3)}
// 2. Commander con mayor Coraje a Range 3 (18 in borde a borde): 117 Mace 3, 137 Yoda 4, 116 Ahsoka 2 (no sube), 129 Cody 2
for(const [src,cou] of [[117,3],[137,4],[116,2],[129,2]]){const want=Math.max(2,cou);
 for(const [gap,near] of [[2,true],[17.5,true],[18.5,false],[30,false]]){const S=mk(src,gap);const got=pc(S);const exp=near?want:2;tick('rng');chk('Commander '+src+' (Coraje '+cou+') a '+gap+' in: Coraje de Pánico '+exp+' (da '+got+')',got===exp)}}
// 3. Commander con Coraje '-' ⇒ Infinity (nunca Pánico) sólo si está a Range 3
{const S=mk(74,5,{u1:103});tick('inf');chk('Vader cerca: Infinity ('+pc(S)+')',pc(S)===Infinity);const S2=mk(74,25,{u1:103});tick('inf');chk('Vader lejos: Coraje propio 1 ('+pc(S2)+')',pc(S2)===1);
 S.units.u1.tokens.suppression=50;tick('inf');chk('Vader cerca: ni 50 fichas dan Pánico',M.panicked(D,S.units.u1,S)===false);S2.units.u1.tokens.suppression=2;tick('inf');chk('Vader lejos: 2 fichas (≥2×1) dan Pánico',M.panicked(D,S2.units.u1,S2)===true)}
// 4. Command Vehicle X (Obi-Wan 126 CV3, Jedi Knight 121 CV2) cuenta como Commander con Coraje X
for(const [src,x] of [[126,3],[121,2]]){for(const [gap,near] of [[4,true],[25,false]]){const S=mk(src,gap);const exp=near?Math.max(2,x):2;tick('cv');chk('Command Vehicle '+x+' ('+src+') a '+gap+' in: '+exp+' (da '+pc(S)+')',pc(S)===exp)}}
// 5. Derrotado, no desplegado o del rival no cuentan; el mayor de varios
{const S=mk(137,3,{mod:S=>{S.units.u2.defeated=true}});tick('ign');chk('Commander derrotado no cuenta ('+pc(S)+')',pc(S)===2);
 const S2=mk(137,3,{mod:S=>{S.units.u2.deployed=false}});tick('ign');chk('Commander no desplegado no cuenta ('+pc(S2)+')',pc(S2)===2);
 const S3=mk(137,3,{mod:S=>{S.units.u2.owner=1-S.units.u2.owner}});tick('ign');chk('Commander rival no cuenta ('+pc(S3)+')',pc(S3)===2)}
{const S=mk(117,3,{third:137,mod:S=>{S.units.u3.minis.forEach((m,i)=>{m.x=26+i;m.y=22;m.ang=0})}});tick('max');chk('el mayor de varios Commanders (Mace 3, Yoda 4) → 4 ('+pc(S)+')',pc(S)===4)}
{const S=mk(137,3,{third:117,mod:S=>{S.units.u3.minis.forEach((m,i)=>{m.x=26+i;m.y=22;m.ang=0})}});tick('max');chk('orden inverso (Yoda 4 luego Mace 3) → 4 ('+pc(S)+')',pc(S)===4)}
// 6. Pánico con el Coraje efectivo: umbral 2×
for(const [sup,want] of [[5,false],[6,true],[7,true]]){const S=mk(117,3);S.units.u1.tokens.suppression=sup;tick('pan');chk('Commander Coraje 3: '+sup+' fichas → Pánico '+want,M.panicked(D,S.units.u1,S)===want)}
for(const [sup,want] of [[3,false],[4,true]]){const S=mk(116,40);S.units.u1.tokens.suppression=sup;tick('pan');chk('sin Commander (Coraje 2): '+sup+' fichas → Pánico '+want,M.panicked(D,S.units.u1,S)===want)}
for(const k of ['own','rng','inf','cv','ign','max','pan'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 761 (Coraje de Pánico): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
