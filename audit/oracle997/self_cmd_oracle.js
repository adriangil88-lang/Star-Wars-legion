// ORÁCULO 997: cartas de mando con «an allied unit within Range N of X» SIN «other/another»: la propia unidad X cuenta (p.12). Over the Top, A Simple Man, Return of the Jedi, Our Fate is in Your Hands.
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
const PHASE1=D.units.find(u=>u.faction==='REPUBLIC'&&u.rank==='Corps'&&!u.dup_of&&u.img&&u.size!=='Vehicle').name;
/* Over the Top: «for each allied Commander or Operative unit, choose an allied unit within Range 2 of that Commander» → el propio Commander es candidato */
{const [S,u]=reveal('Empire',['General Veers','Stormtroopers','Stormtroopers'],'Over the Top',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],10,16);place(S,u[2],10,40);S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const pk=(S.pend||[]).find(p=>p.eff==='otPick');
 chk('Over the Top: hay ventana',!!pk);chk('Over the Top: el propio Commander (Veers) es candidato',!!pk&&pk.cand.includes(u[0]));chk('Over the Top: la aliada a Range 2 sigue siendo candidata',!!pk&&pk.cand.includes(u[1]));chk('Over the Top: la lejana no',!!pk&&!pk.cand.includes(u[2]))}
/* A Simple Man: «an allied unit within Range 1 of Boba Fett may make a Speed-1 Move» (con Orden boca arriba) → Boba Fett también */
{const [S,u]=reveal('Mercenary',['Boba Fett','Stormtroopers'],'A Simple Man',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],10,40);S.units[u[0]].order={rank:'Operative',faceup:true};S.pend=[];S.phase='activation';S.turn=0;S.sub='choose';CC.actStart(D,S,{rnd:Math.random},[]);const pk=(S.pend||[]).find(p=>p.eff==='simpleMan');
 chk('A Simple Man: hay ventana con Orden boca arriba',!!pk);chk('A Simple Man: Boba Fett puede moverse él mismo',!!pk&&pk.cand.includes(u[0]));chk('A Simple Man: la unidad lejana no',!!pk&&!pk.cand.includes(u[1]))}
/* Return of the Jedi: «each allied Trooper unit within Range 3 of him may remove 1 Suppression token» → la unidad de Luke (Trooper) también */
{const [S,u]=reveal('Rebel',['Luke Skywalker','Rebel Troopers'],'Return of the Jedi',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,16);S.units[u[0]].tokens.suppression=1;S.units[u[1]].tokens.suppression=1;S.pend=[];S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:u[0],actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},u[0],'start',[]);const pd=(S.pend||[]).find(p=>p.eff==='cmdPickOpt');
 chk('Return of the Jedi: hay ventana',!!pd);chk('Return of the Jedi: la unidad de Luke (Trooper suprimida) puede quitarse 1 Supresión',!!pd&&pd.cand.includes(u[0]));chk('Return of the Jedi: la otra Trooper también',!!pd&&pd.cand.includes(u[1]))}
/* Our Fate is in Your Hands: «allied Trooper units within Range 2 of Padmé may remove any number of Suppression tokens» → Padmé (Trooper) también */
{const [S,u]=reveal('Republic',['Padme Amidala',PHASE1],'Our Fate is in Your Hands',['Stormtroopers'],(S,u)=>{place(S,u[0],10,10);place(S,u[1],10,14)});S.units[u[0]].tokens.suppression=2;S.units[u[1]].tokens.suppression=1;S.pend=[];S.phase='activation';S.turn=0;S.sub='choose';CC.actStart(D,S,{rnd:Math.random},[]);const fs=(S.pend||[]).filter(p=>p.eff==='fateSupp').map(p=>p.data.uid);
 chk('Our Fate: ofrece a Padmé (Trooper, Range 2 de sí misma) quitar Supresión',fs.includes(u[0]));chk('Our Fate: ofrece a la otra Trooper',fs.includes(u[1]))}
console.log('ORÁCULO 997 (cartas de mando: la propia unidad cuenta): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
