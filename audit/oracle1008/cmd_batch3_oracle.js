// ORÁCULO 1008: lote 3 de cartas de mando: Courageous Counterattack (Coraje "-" y dados blancos), On Patrol, Force of Will, Honor/otros.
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
const mods=(S,a,d)=>{const ev=[];const m=CC.atkMods2(D,S,a,d,{},ev);return m};
/* Courageous Counterattack: unidades [Bright Tree] con Orden boca arriba tratan su Coraje como "-"; al atacar añaden 1 dado blanco por Herida y miniatura derrotada previa */
for(const [faceup,wounds,dead,want] of [[true,2,1,3],[true,0,0,0],[false,3,0,0]]){
 const [S,u]=reveal('Rebel',['Ewok Skirmishers','Rebel Troopers'],'Courageous Counterattack',['Stormtroopers']);const e=ids(S).find(i=>S.units[i].owner===1);S.units[u[0]].order={rank:'Corps',faceup};S.units[u[1]].order={rank:'Corps',faceup:true};
 S.units[u[0]].minis[0].wounds=wounds;if(dead)S.units[u[0]].minis[1].dead=true;
 const m=mods(S,u[0],e);chk('Courageous Counterattack: Ewok (Orden '+(faceup?'boca arriba':'sin Orden boca arriba')+', '+wounds+' Heridas, '+dead+' derrotada) añade '+want+' dado(s) blanco(s) ('+m.addW+')',m.addW===want);
 CC.refreshDyn(D,S);chk('Courageous Counterattack: Coraje "-" '+(faceup?'sí':'no')+' (courDash='+!!S.units[u[0]].courDash+')',!!S.units[u[0]].courDash===faceup);
 if(faceup&&wounds===2){S.units[u[1]].minis[0].wounds=2;chk('Courageous Counterattack: unidad no Bright Tree no añade dados ('+mods(S,u[1],e).addW+')',mods(S,u[1],e).addW===0);chk('Courageous Counterattack: unidad no Bright Tree no trata Coraje como "-"',!S.units[u[1]].courDash)}}
/* Force of Will: Ki-Adi-Mundi al inicio de su Rally elige hasta 3 unidades aliadas a Range 2 con Supresión */
{const [S,u]=reveal('Republic',['Ki-Adi-Mundi','Phase II Clone Troopers','Phase I Clone Troopers'],'Force of Will',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,16);place(S,u[2],10,21);S.units[u[1]].tokens.suppression=2;S.units[u[2]].tokens.suppression=0;S.pend=[];CC.fowStart(D,S,u[0],[]);const pd=(S.pend||[]).find(q=>q.eff==='fowPick');
 chk('Force of Will: se ofrece elegir unidades aliadas',!!pd);chk('Force of Will: solo con Supresión (una cercana sin Supresión no) (cand '+(pd&&pd.cand.length)+')',!!pd&&pd.cand.includes(u[1])&&!pd.cand.includes(u[2])&&pd.max<=3)}
/* On Patrol: «when an enemy unit ends its Activation within Range 2 of an allied Creature Trooper unit» */
{const [S,u]=reveal('Rebel',['Rebel Troopers'],'On Patrol',['Stormtroopers']);const r=(S.cmdRound||[]).find(q=>q.card==='On Patrol');chk('On Patrol: ronda registrada con patrolDodge',!!r&&!!r.patrolDodge)}
console.log('ORÁCULO 1008 (cartas de mando lote 3): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
