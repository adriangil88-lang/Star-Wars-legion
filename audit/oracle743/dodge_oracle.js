// ORÁCULO 743 (Aplicar esquiva: fichas de Dodge, High Velocity, Nimble, Outmaneuver y Pierce X en la defensa; arnés 732).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs');
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
eval(fs.readFileSync(R+'audit/oracle741/atkfn.js','utf8'));
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const ISF=60,NIM=47; // Imperial Special Forces (sin Nimble) / Rebel Troopers (Agile 1, Nimble)
const def=(id,fac,o,w)=>atk(w||RW('',6),0,false,Object.assign({afac:fac==='Empire'?'Rebel':'Empire',fac,id,nosd:true,atkr:0,defr:0.95,nA:6},o||{}));
// 1. Dodge: cada ficha cancela 1 acierto y se gasta (por defecto el máximo útil)
for(const d of [0,1,3,6]){const r=def(ISF,'Empire',{dodge:d});tick('dodge');chk('Dodge '+d+' vs 6 aciertos: quedan '+(6-d)+' (hits '+r.hits+')',r.hits===6-d);tick('dodge');chk('Dodge '+d+': fichas restantes 0 (dtok '+r.dtok+')',(r.dtok|0)===0)}
{const r=def(ISF,'Empire',{dodge:9});tick('dodge');chk('9 fichas vs 6 aciertos: solo se gastan las útiles → quedan 3 fichas y 0 aciertos (hits '+r.hits+', dtok '+r.dtok+')',r.hits===0&&r.dtok===3)}
// 2. High Velocity: no se pueden gastar Dodge ni se consumen
{const r=def(ISF,'Empire',{dodge:3},RW('High Velocity',6));tick('hv');chk('High Velocity: Dodge no cancela (hits '+r.hits+')',r.hits===6);tick('hv');chk('High Velocity: no se gastan las fichas (dtok '+r.dtok+')',r.dtok===3)}
// 3. Nimble: tras gastar Dodge gana 1 ficha; sin gastar (0 fichas) no
{const r=def(NIM,'Rebel',{dodge:2});tick('nimble');chk('Nimble tras gastar 2 Dodge: gana 1 (dtok '+r.dtok+')',r.dtok===1);const r0=def(NIM,'Rebel',{dodge:0});tick('nimble');chk('Nimble sin fichas: no gana (dtok '+(r0.dtok|0)+')',(r0.dtok|0)===0);const rh=def(NIM,'Rebel',{dodge:2},RW('High Velocity',6));tick('nimble');chk('Nimble con High Velocity (no gasta): sigue con 2 (dtok '+rh.dtok+')',rh.dtok===2)}
// 4. Pierce X: cancela hasta X bloqueos del defensor
for(const [k,x] of [['',0],['Pierce 1',1],['Pierce 2',2],['Pierce 4',4],['Pierce 9',6]]){const r=def(ISF,'Empire',{defr:0},RW(k,6));tick('pierce');chk(k+'6 bloqueos: pasan '+x+' aciertos (wounds '+r.wounds+')',r.wounds===x)}
// 5. Pierce con menos bloqueos que X: nunca más heridas que aciertos
{const r=def(ISF,'Empire',{defr:0},RW('Pierce 9',2));tick('pierce');chk('Pierce 9 con 2 dados: 2 heridas como máximo (wounds '+r.wounds+')',r.wounds===2)}
{const im=def(ISF,'Empire',{defr:0,dkw:['Immune: Pierce']},RW('Pierce 3',6));tick('pierce');chk('Immune: Pierce anula Pierce 3 (wounds '+im.wounds+')',im.wounds===0);
 const ip=def(ISF,'Empire',{defr:0,dkw:['Impervious']},RW('Pierce 3',6));tick('pierce');chk('Impervious reduce Pierce 3 a 2 (wounds '+ip.wounds+')',ip.wounds===2);
 const ip0=def(ISF,'Empire',{defr:0,dkw:['Impervious']},RW('',6));tick('pierce');chk('Impervious sin Pierce: 0 (wounds '+ip0.wounds+')',ip0.wounds===0)}
chk('cobertura '+JSON.stringify(cnt),cnt.dodge===9&&cnt.hv===2&&cnt.nimble===3&&cnt.pierce===9);
console.log('ORÁCULO 743 (Dodge/High Velocity/Nimble/Pierce): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
