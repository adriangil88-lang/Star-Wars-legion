// ORÁCULO 680: Annihilation Looms («cada unidad Trooper del campo gana 2 fichas de Supresión; si es Ronda 4 o 5, 1 adicional»), Master Of Evil (3 a Troopers enemigos a Range 2 de Vader al inicio de su próxima Activación), Covert Observation (1 al enemigo que recibe Orden con una carta): cada ganancia pasa por addSupp (Vehículos, Coraje «-» y noSupp no ganan). Esperado calculado a mano. Plantilla 669.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const CI=n=>D.commands.findIndex(c=>c.name===n);
function setup(card,fac,efac,mine,theirs){const S=E.newGame(D,[{faction:fac,units:mine.map(id=>({id})),hand:[CI(card)]},{faction:efac,units:theirs.map(id=>({id})),hand:[]}],5);
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=CI(card);return S}
function place(S,id,x,y,ang){S.units[id].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.5;m.ang=ang||0})}
function place(S,id,x,y){S.units[id].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.5;m.ang=0})}
const mk=(dx)=>{const S=setup('Master Of Evil','Empire','Rebel',[74,103],[47,26,47]);const[v,own]=S.players[0].units,[a,veh,b]=S.players[1].units;S.round=1;S.blue=0;
 place(S,v,30,30);place(S,own,34,30);place(S,a,30+dx,30);place(S,veh,30,30+dx);place(S,b,30+dx+8,30+dx+8);return{S,v,own,a,veh,b}};
for(const[nm,dx,exA] of [['enemigo Trooper a ~5"',5,3],['enemigo Trooper a ~9"',9,3],['enemigo Trooper a ~16" (fuera)',16,0]]){tick('Q');const{S,v,own,a,veh,b}=mk(dx);
 CX.setD(D);const ev=[];let err=null;const s=id=>S.units[id].tokens.suppression||0;
 try{CC.onReveal(D,S,{rnd:()=>0.5},ev)}catch(e){err='rev '+e.message}
 const before=s(a)+s(veh)+s(own);
 try{CC.onAct(D,S,{},v,'start',ev)}catch(e){err='act '+e.message}
 const mid={a:s(a),veh:s(veh),own:s(own),b:s(b)};
 chk('Master Of Evil '+nm+': antes del inicio 0; al inicio A '+exA+', Vehículo 0, propio 0; '+JSON.stringify(mid)+' antes '+before+(err?' ERR '+err:''),!err&&before===0&&mid.a===exA&&mid.veh===0&&mid.own===0&&mid.b===0)}
{tick('Q');const{S,v,own,a,veh,b}=mk(5);CX.setD(D);const ev=[];CC.onReveal(D,S,{rnd:()=>0.5},ev);CC.onAct(D,S,{},v,'start',ev);const s1=S.units[a].tokens.suppression||0;CC.onAct(D,S,{},v,'start',ev);
 chk('Master Of Evil solo la PRÓXIMA Activación (segunda 0 extra): '+s1+'->'+(S.units[a].tokens.suppression||0),s1===3&&(S.units[a].tokens.suppression||0)===3)}
{tick('Q');const{S,v,own,a,veh,b}=mk(5);CX.setD(D);const ev=[];CC.onReveal(D,S,{rnd:()=>0.5},ev);CC.onAct(D,S,{},own,'start',ev);
 chk('Master Of Evil: la Activación de OTRA unidad no lo dispara: '+(S.units[a].tokens.suppression||0),(S.units[a].tokens.suppression||0)===0)}
{tick('Q');const{S,v,own,a,veh,b}=mk(5);CX.setD(D);const ev=[];CC.onReveal(D,S,{rnd:()=>0.5},ev);
 chk('Master Of Evil: Vader gana 1 Dodge al revelar: '+(S.units[v].tokens.dodge||0),(S.units[v].tokens.dodge||0)===1)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===6);
console.log('ORÁCULO 680 (Master Of Evil): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: LOS no requerida (texto), Vader Operative 107, si Vader derrotado antes de su Activación.');
