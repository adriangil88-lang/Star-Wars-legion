// ORÁCULO 671: Annihilation Looms («cada unidad Trooper del campo gana 2 fichas de Supresión; si es Ronda 4 o 5, 1 adicional»), Master Of Evil (3 a Troopers enemigos a Range 2 de Vader al inicio de su próxima Activación), Covert Observation (1 al enemigo que recibe Orden con una carta): cada ganancia pasa por addSupp (Vehículos, Coraje «-» y noSupp no ganan). Esperado calculado a mano. Plantilla 669.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const CI=n=>D.commands.findIndex(c=>c.name===n);
function setup(card,fac,efac,mine,theirs){const S=E.newGame(D,[{faction:fac,units:mine.map(id=>({id})),hand:[CI(card)]},{faction:efac,units:theirs.map(id=>({id})),hand:[]}],5);
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=CI(card);return S}
function place(S,id,x,y,ang){S.units[id].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.5;m.ang=ang||0})}
// Annihilation Looms: Rebel Troopers 47 (p0), Empire Trooper 103, Empire Vehicle 67, Imperial Dark Troopers 76 (Coraje «-»)
for(const[round,exT] of [[1,2],[3,2],[4,3],[5,3]]){tick('Q');const S=setup('Annihilation Looms','Rebel','Empire',[47],[103,67,76]);const[a]=S.players[0].units,[t,v,dk]=S.players[1].units;S.round=round;S.blue=0;
 CX.setD(D);const ev=[];let err=null;try{CC.onReveal(D,S,{rnd:()=>0.5},ev)}catch(e){err=e.message}
 const s=id=>S.units[id].tokens.suppression||0;
 chk('Annihilation Looms Ronda '+round+': Troopers '+exT+' (propio y enemigo), Vehículo 0, Coraje «-» 0; motor '+s(a)+'/'+s(t)+'/'+s(v)+'/'+s(dk)+(err?' ERR '+err:''),!err&&s(a)===exT&&s(t)===exT&&s(v)===0&&s(dk)===0)}
// His Eminence (Maul 225): «cada OTRA unidad Trooper a Range 1 de Maul gana 1 Supresión» (aliada o enemiga; Vehículo no)
for(const[nm,dx,ex] of [['Trooper aliado a ~4"',4,1],['Trooper aliado a ~12" (fuera de Range 1)',12,0]]){tick('Q');const S=setup('His Eminence','Mercenary','Empire',[225,223],[103,67]);const[m,al]=S.players[0].units,[en,ve]=S.players[1].units;S.round=1;S.blue=0;place(S,m,30,30);place(S,al,30+dx,30);place(S,en,30,35);place(S,ve,34,30);
 CX.setD(D);const ev=[];let err=null;try{CC.onReveal(D,S,{rnd:()=>0.5},ev)}catch(e){err=e.message}
 const s=id=>S.units[id].tokens.suppression||0;
 chk('His Eminence '+nm+': aliado '+ex+', enemigo Trooper a ~5" 1, Vehículo 0, Maul 0; motor '+s(al)+'/'+s(en)+'/'+s(ve)+'/'+s(m)+(err?' ERR '+err:''),!err&&s(al)===ex&&s(en)===1&&s(ve)===0&&s(m)===0)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===6);
console.log('ORÁCULO 671 (Annihilation Looms): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: Master Of Evil, His Eminence, Covert Observation (sin prueba directa), orden de efectos con Pánico inmediato.');
