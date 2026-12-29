// ORÁCULO 761 (Coraje para Pánico: Commander aliado a Range 3 con mayor Coraje; Coraje '-' ⇒ nunca Pánico; Command Vehicle X; derrotado/rival/no desplegado no cuentan)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),M=require(J+'mission.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const MM={small:27,medium:40,large:50,huge:100};const rad=id=>MM[Geo.baseKey(D.units[id])]/2/25.4;
// u1 = tropa (149 Clone Trooper Infantry, Coraje 2); u2 = fuente (Commander); gap = distancia borde a borde
const mk=(src,gap,o)=>{o=o||{};o.up=o.up||[];const fac=({EMPIRE:'Empire',REPUBLIC:'Republic',REBEL:'Rebel',MERCENARY:'Mercenary'})[D.units[o.u1||149].faction];const S=E.newGame(D,[{faction:fac,units:[{id:o.u1||149,upgrades:[]},{id:src,upgrades:o.up},{id:o.third||(fac==='Empire'?83:149),upgrades:[]}],hand:[]},{faction:fac==='Rebel'?'Empire':'Rebel',units:[{id:fac==='Rebel'?83:47,upgrades:[]},{id:fac==='Rebel'?103:15,upgrades:[]}],hand:[]}],4,{});for(const k in S.units)S.units[k].deployed=true;
 S.units.u1.minis.forEach((m,i)=>{m.x=20;m.y=18;m.ang=0});const c=20+rad(o.u1||149)+gap+rad(src);S.units.u2.minis.forEach((m,i)=>{m.x=c;m.y=18;m.ang=0});S.units.u3.minis.forEach((m,i)=>{m.x=20;m.y=33;m.ang=0});S.units.u4.minis.forEach((m,i)=>{m.x=60+i;m.y=5;m.ang=0});S.units.u5.minis.forEach((m,i)=>{m.x=60+i;m.y=8;m.ang=0});if(o.mod)o.mod(S);return S};
const pc=S=>M.panicCourage(D,S.units.u1,S);

// 1. Inspiring Presence (mejora 230): cualquier portadora (Operative 113 Padmé C3, Commander 117 Mace C3) comparte su Coraje a Range 4 (24 in)
for(const [src,nm] of [[113,'Operative'],[117,'Commander']]){for(const [gap,withIp,want] of [[2,true,3],[23.5,true,3],[24.5,true,2],[23.5,false,2],[2,false,nm==='Commander'?3:2]]){const S=mk(src,gap,{up:withIp?[230]:[]});tick('ip');chk('Inspiring Presence '+nm+' ('+src+') ip='+withIp+' a '+gap+' in: '+want+' (da '+pc(S)+')',pc(S)===want)}
 const S=mk(src,5,{up:[230],mod:S=>{S.units.u2.upx={'Inspiring Presence':'D'}}});tick('ip');chk('IP desactivada (upx D) '+nm+' a 5 in '+(nm==='Commander'?'sigue siendo Commander (3)':'no cuenta (2)')+' (da '+pc(S)+')',pc(S)===(nm==='Commander'?3:2))}
// 2. Self-Preservation (118 Weequay, sin afiliación; 114 Pyke Syndicate): sólo Coraje de aliados de su misma Afiliación
for(const [u1,aff,want] of [[118,'sin',3],[114,'Pyke',1]]){const S=mk(117,3,{u1});tick('sp');chk('Self-Preservation '+u1+' ('+aff+') con Commander sin afiliación: '+want+' (da '+pc(S)+')',pc(S)===want)}
// 3. Imperial Remnant (bf 'remnant'): sólo Range 2 (12 in); Irregulares (bf 'irreg'): ningún Commander
for(const [bf,gap,want] of [['remnant',10,3],['remnant',14,2],['irreg',3,2],['irreg',30,2],[null,14,3]]){const S=mk(117,gap,{mod:S=>{S.players[0].bf=bf}});tick('bf');chk('bf '+bf+' Commander a '+gap+' in: '+want+' (da '+pc(S)+')',pc(S)===want)}
// 4. Disgraced (kwAdd): sólo Range 2
for(const [gap,want] of [[10,3],[14,2]]){const S=mk(117,gap,{mod:S=>{S.units.u2.kwAdd=['Disgraced']}});tick('dis');chk('Disgraced Commander a '+gap+' in: '+want+' (da '+pc(S)+')',pc(S)===want)}
// 5. Field Commander (44 Cassian, Operative Rebel): con ficha de Commander, aliados de su Facción a Range 3 lo tratan como Commander con Coraje 2; sin ficha no
for(const [tok,gap,want] of [[1,5,2],[1,25,1],[0,5,1]]){const S=mk(44,gap,{u1:47,mod:S=>{S.units.u2.cmdTok=tok}});tick('fc');chk('Field Commander ficha='+tok+' a '+gap+' in: '+want+' (da '+pc(S)+')',pc(S)===want)}
{const S=mk(207,5,{u1:212,mod:S=>{S.units.u2.cmdTok=1}});tick('fc');chk('Field Commander (Paz, Coraje 3) con ficha: se trata como Commander con Coraje 2, no 3 ('+pc(S)+')',pc(S)===2)}
for(const k of ['ip','sp','bf','dis','fc'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 762 (Coraje de Pánico: modificadores): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
