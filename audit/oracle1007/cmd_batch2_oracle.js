// ORÁCULO 1007: lote 2 de cartas de mando sin caso: Honor and Strength, Pincer Attack, Exterminate, Inexorable Advance.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const ci=n=>D.commands.find(c=>c.name===n).i;const so=ci('Standing Orders');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
function game(fac,names,card,opp){const S=E.newGame(D,[{faction:fac,units:names.map(n=>({id:ui(n)})),hand:[ci(card),so]},{faction:'Rebel',units:(opp||['Luke Skywalker','Rebel Troopers','Rebel Troopers','Rebel Troopers']).map(n=>({id:ui(n)})),hand:[so]}],3,{});
  S.players[0].played=ci(card);return S}
const ids=S=>Object.keys(S.units);
const issue=(S,uids)=>{const ev=[];CC.onIssue(D,S,{rnd:Math.random},0,D.commands[S.players[0].played],uids,ev);return ev};
const OP=['Rebel Troopers','Rebel Troopers','Rebel Troopers'];
const tk=(S,i,k)=>S.units[i].tokens[k]||0;
const reveal=(fac,names,card,opp,pre)=>{const S=game(fac,names,card,opp||['Stormtroopers']);const u=ids(S);S.players[0].played=ci(card);S.players[1].played=so;u.forEach((i,k)=>place(S,i,10+k*5,10+(S.units[i].owner?20:0)));if(pre)pre(S,u);CC.onReveal(D,S,{rnd:Math.random},[]);return [S,u]};
const Atk=At;
const mods=(S,a,d)=>CC.atkMods2(D,S,a,d,{},[]);
/* Honor and Strength: «other allied Mandalorian Trooper units within Range 2 of [the nominated Commander] may upgrade 2 attack dice while the Commander is not Suppressed or Panicked; enemy units within Range 1 of it downgrade 1» */
for(const [dist,sup,want] of [[10,0,2],[13.5,0,0],[10,99,0]]){
 const [S,u]=reveal('Mercenary',['Bo-Katan Kryze','Super Commandos'],'Honor and Strength',['Rebel Troopers']);S.players[0].commander=u[0];place(S,u[0],10,10);place(S,u[1],10,10+dist);place(S,u[2],30,30);S.units[u[0]].tokens.suppression=sup;
 const m=mods(S,u[1],u[2]);chk('Honor and Strength: Mandaloriano a '+dist+'″ del Commander (sup '+sup+') mejora '+want+' dados (obtiene '+m.upg+')',m.upg===want)}
{const [S,u]=reveal('Mercenary',['Super Commandos'],'Honor and Strength',['Rebel Troopers']);const c=ids(S).find(i=>S.units[i].owner===1);S.players[1].commander=c;S.players[1].played=ci('Honor and Strength');place(S,u[0],10,10);place(S,c,10,14);S.units[c].tokens.suppression=0;
 chk('Honor and Strength (rival): atacante a Range 1 del Commander enemigo nominado empeora 1 dado ('+mods(S,u[0],c).down+')',mods(S,u[0],c).down===1);place(S,u[0],10,10);place(S,c,10,22);chk('Honor and Strength (rival): a ~10″ (>Range 1, <Range 2) no empeora',mods(S,u[0],c).down===0);place(S,c,10,30);chk('Honor and Strength (rival): a >Range 2 no empeora',mods(S,u[0],c).down===0)}
/* Pincer Attack: el defensor no se beneficia de Cover si está a Range 1 y en LOS de OTRO Vehículo aliado */
for(const [d2,want] of [[8,true],[20,false]]){
 const [S,u]=reveal('Separatist',['AAT Battle Tank','AAT Battle Tank','B1 Battle Droids'],'Pincer Attack',['Rebel Troopers']);const e=ids(S).find(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],10+d2+0,10+16);place(S,e,10,26);
 const base=CC.pincer(D,S,u[0],e);chk('Pincer Attack: vehículo atacante, otro vehículo a '+d2+'″ del defensor → '+want+' (obtiene '+base+')',base===want)}
{const [S,u]=reveal('Separatist',['AAT Battle Tank','B1 Battle Droids'],'Pincer Attack',['Rebel Troopers']);const e=ids(S).find(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],10,16);place(S,e,10,26);chk('Pincer Attack: un no-Vehículo aliado cerca NO activa el efecto',!CC.pincer(D,S,u[0],e));
 place(S,u[0],10,18);place(S,u[1],40,40);chk('Pincer Attack: el propio atacante (a Range 1 del defensor) no cuenta como «otro» Vehículo',!CC.pincer(D,S,u[0],e))}
/* Exterminate: Super Tactical Command Droid gana Demoralize 2 al recibir la Orden */
{const [S,u]=reveal('Separatist',['Super Tactical Command Droid','B1 Battle Droids'],'Exterminate',['Rebel Troopers']);S.pend=[];issue(S,[u[0]]);const k=At.ukw(D,S.units[u[0]]).join('|');chk('Exterminate: el Super Tactical Command Droid gana Demoralize 2 ('+k+')',/Demoralize 2/.test(k));
 const k2=(()=>{const T=reveal('Separatist',['Super Tactical Command Droid','B1 Battle Droids'],'Exterminate',['Rebel Troopers']);T[0].pend=[];issue(T[0],[T[1][1]]);return At.ukw(D,T[0].units[T[1][1]]).join('|')})();chk('Exterminate: otra unidad con Orden NO gana Demoralize 2',!/Demoralize 2/.test(k2));
 /* primera derrota del enemigo → ataque gratuito una sola vez */
 const r=(S.cmdRound||[]).find(q=>q.card==='Exterminate');chk('Exterminate: ronda registrada con la unidad ordenada',!!r&&(r.iss||[]).includes(u[0]));
 if(r){const e=ids(S).find(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,e,10,14);S.pend=[];const info={events:[{t:'defeated',unit:e}]};CC.afterAttack(D,S,{rnd:Math.random},0,u[0],e,info,[]);const o1=(S.pend||[]).filter(p=>p.eff==='freeatk').length;
  S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},0,u[0],e,info,[]);const o2=(S.pend||[]).filter(p=>p.eff==='freeatk').length;chk('Exterminate: 1.ª derrota enemiga ofrece ataque gratuito ('+o1+'), la 2.ª no ('+o2+')',o1===1&&o2===0)}}
/* Inexorable Advance: «Corps Trooper unit issued the Order → ranged weapons gain Suppressive»; enemy Panic → unidad Corps aliada puede hacer Move velocidad 1 */
{const [S,u]=reveal('Rebel',['Rebel Troopers','Luke Skywalker'],'Inexorable Advance',['Stormtroopers']);S.pend=[];issue(S,[u[0],u[1]]);
 const wk=i=>JSON.stringify(S.units[i].wkRoundR||[]);
 chk('Inexorable Advance: la unidad Corps Trooper recibe Suppressive en armas a distancia ('+wk(u[0]).slice(0,80)+')',/Suppressive/.test(wk(u[0])));
 chk('Inexorable Advance: solo armas a distancia (wkRoundR, no wkRound) ('+JSON.stringify(S.units[u[0]].wkRound||[])+')',!(S.units[u[0]].wkRound||[]).includes('Suppressive'));
 chk('Inexorable Advance: Luke (Commander, no Corps) NO recibe Suppressive',!/Suppressive/.test(wk(u[1])));
 const e=ids(S).find(i=>S.units[i].owner===1);S.pend=[];CC.onPanic(D,S,e,[]);const mv=(S.pend||[]).filter(p=>p.eff==='cmdMove'&&p.uid===u[0]).length;chk('Inexorable Advance: Pánico enemigo ofrece Move de velocidad 1 a la unidad Corps aliada ('+mv+')',mv===1);
 S.pend=[];CC.onPanic(D,S,u[0],[]);chk('Inexorable Advance: el Pánico de una unidad PROPIA no ofrece el Move',(S.pend||[]).filter(p=>p.eff==='cmdMove').length===0)}
console.log('ORÁCULO 1007 (cartas de mando lote 2): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
