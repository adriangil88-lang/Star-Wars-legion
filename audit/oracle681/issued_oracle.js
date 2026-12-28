// ORÁCULO 681: cartas de mando que dan Supresión al emitir Órdenes (CC.onIssue): Covert Observation (1 Supresión a cada unidad enemiga al recibir Orden con una Carta de Mando), Marked For Elimination (Gar Saxon: 2 Aim; enemigo Commander/Operative elegido gana 4 Observation y 2 Supresión), Blast Off! (R2-D2 al recibir la Orden: 1 Dodge y 1 Supresión).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const CI=n=>D.commands.findIndex(c=>c.name===n);
function setup(mycard,theircard,fac,efac,mine,theirs){const S=E.newGame(D,[{faction:fac,units:mine.map(id=>({id})),hand:[CI(mycard)]},{faction:efac,units:theirs.map(id=>({id})),hand:theircard?[CI(theircard)]:[]}],5);
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=CI(mycard);if(theircard)S.players[1].played=CI(theircard);S.round=1;
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>S.units[id].minis.forEach((m,i)=>{m.x=20+k*6+p*30;m.y=20+i*1.5;m.ang=0}));return S}
const s=(S,id)=>S.units[id].tokens.suppression||0,t=(S,id,k)=>S.units[id].tokens[k]||0;
function issue(S,p,card,uids){CX.setD(D);const ev=[];let err=null;try{CC.onIssue(D,S,{rnd:()=>0.5},p,D.commands[CI(card)],uids,ev)}catch(e){err=e.message}return err}
// Covert Observation: el jugador 1 la tiene jugada; el jugador 0 emite Orden a Luke 22 (Commander), Rebel Troopers 47 y Rebel AT-RT 26 (Vehículo, Coraje «-»)
{tick('Q');const S=setup('Annihilation Looms','Covert Observation','Rebel','Empire',[22,47,26],[103]);const[l,r,v]=S.players[0].units,[e]=S.players[1].units;const err=issue(S,0,'Annihilation Looms',[l,r,v]);
 chk('Covert Observation: Luke 1, Troopers 1, Vehículo 0, unidad de la propia carta 0; '+[s(S,l),s(S,r),s(S,v),s(S,e)]+(err?' ERR '+err:''),!err&&s(S,l)===1&&s(S,r)===1&&s(S,v)===0&&s(S,e)===0)}
{tick('Q');const S=setup('Annihilation Looms',null,'Rebel','Empire',[22],[103]);const[l]=S.players[0].units;const err=issue(S,0,'Annihilation Looms',[l]);
 chk('Sin Covert Observation del rival: 0 Supresión por la Orden (solo la de Annihilation no se aplica aquí): '+s(S,l),!err&&s(S,l)===0)}
// Marked For Elimination: Gar Saxon 220 (p0 Mercenary); enemigos Rebel: Luke 22 (Commander), Boba 53, Rebel Troopers 47 (Trooper rank)
{tick('Q');const S=setup('Marked For Elimination',null,'Mercenary','Rebel',[220,223],[22,53,47]);const[g,o]=S.players[0].units,[l,b,r]=S.players[1].units;const err=issue(S,0,'Marked For Elimination',[g]);
 const pd=S.pend&&S.pend[0];const cand=pd?(pd.cand||[]).slice().sort():[];
 chk('Marked: Gar gana 2 Aim: '+t(S,g,'aim')+(err?' ERR '+err:''),!err&&t(S,g,'aim')===2);
 const rk=id=>CC.rankU?CC.rankU(D,S.units[id]):D.units[S.units[id].def].rank;
 const expect=[l,b,r].filter(id=>['Commander','Operative'].includes(D.units[S.units[id].def].rank)).sort();
 tick('Q');chk('Marked: candidatos = enemigos Commander/Operative '+JSON.stringify(expect)+' ; motor '+JSON.stringify(cand)+' (no vacío)',expect.length>=1&&JSON.stringify(cand)===JSON.stringify(expect)&&!cand.includes(r)&&!cand.includes(g));
 if(pd&&cand.length){CX.effects.cmdGiveEnemy(D,S,{},pd,{uids:[l]},[]);tick('Q');chk('Marked: elegido (Luke) gana 4 Observation y 2 Supresión: '+t(S,l,'observation')+'/'+s(S,l),t(S,l,'observation')===4&&s(S,l)===2&&s(S,b)===0)}else{tick('Q');chk('Marked: sin candidatos',false)}}
{tick('Q');const S=setup('Marked For Elimination',null,'Mercenary','Rebel',[220,223],[22,53,47]);const[g,o]=S.players[0].units;const err=issue(S,0,'Marked For Elimination',[o]);
 chk('Marked: Orden a otra unidad (no Gar): sin Aim ni elección: '+t(S,o,'aim')+' pend '+(S.pend||[]).length,!err&&t(S,o,'aim')===0&&!(S.pend||[]).length)}
// Blast Off!: R2-D2 57 (p0 Rebel) recibe la Orden: 1 Dodge y 1 Supresión (Coraje 2); otra unidad no
{tick('Q');const S=setup('Blast Off!',null,'Rebel','Empire',[57,47],[103]);const[r2,o]=S.players[0].units;const err=issue(S,0,'Blast Off!',[r2]);
 chk('Blast Off!: R2-D2 1 Dodge y 1 Supresión: '+t(S,r2,'dodge')+'/'+s(S,r2)+(err?' ERR '+err:''),!err&&t(S,r2,'dodge')===1&&s(S,r2)===1)}
{tick('Q');const S=setup('Blast Off!',null,'Rebel','Empire',[57,47],[103]);const[r2,o]=S.players[0].units;const err=issue(S,0,'Blast Off!',[o]);
 chk('Blast Off!: Orden a otra unidad: 0/0: '+t(S,o,'dodge')+'/'+s(S,o),!err&&t(S,o,'dodge')===0&&s(S,o)===0&&s(S,r2)===0)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===8);
console.log('ORÁCULO 681 (órdenes con Supresión): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: Covert Observation con Órdenes de keywords (Coordinate/Direct), Gar Saxon 226, R2-D2 150, Blast Off! Jump 1/Disengage/Speed.');
