// ORÁCULO 1000: «within Range N of this unit» se mide desde CUALQUIER miniatura de la unidad (p.12), no solo desde el líder: General Kenobi (near), Inspire X (fin de Activación).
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
const line=(S,id,x0,y0)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.x=x0;m.y=y0+i*2.2;m.ang=0})}; /* fila vertical: el último mini queda lejos del líder */
const MARK='Clone Trooper Marksmen';
/* General Kenobi: el aliado solo está a Range 1 (6") del ÚLTIMO mini; el líder queda a >6" */
for(const [ay,want] of [[0,1],[1,0]]){const S=game('Republic',[MARK,MARK],'General Kenobi',['Luke Skywalker']);const u=ids(S);const n=S.units[u[0]].minis.length;line(S,u[0],10,10);const yEnd=10+(n-1)*2.2;place(S,u[1],10,ay===0?yEnd+6.0:yEnd+30);S.units[u[1]].minis.forEach((m,i)=>{m.x=10;m.y=(ay===0?yEnd+6.0:yEnd+30)+i*0});
 S.units[u[0]].minis.forEach(m=>{m.dead=false});issue(S,[u[0]]);const got=S.units[u[0]].tokens.surge||0;
 chk('General Kenobi: minis='+n+' aliada '+(ay===0?'a Range 1 del último mini':'lejos')+' → '+want+' Surge (motor '+got+')',got===want)}
/* Inspire 1: la aliada suprimida solo está a Range 2 (12") del ÚLTIMO mini del Inspirador */
for(const [far,want] of [[false,1],[true,0]]){const S=game('Republic',[MARK,MARK],'Standing Orders',['Luke Skywalker']);const u=ids(S);const n=S.units[u[0]].minis.length;line(S,u[0],10,10);S.units[u[0]].kwAdd=['Inspire 1'];const yEnd=10+(n-1)*2.2;const ty=far?yEnd+30:yEnd+11;place(S,u[1],10,ty);S.units[u[1]].minis.forEach(m=>{m.x=10;m.y=ty});S.units[u[1]].tokens.suppression=2;
 S.phase='activation';S.turn=0;S.sub='acting';S.units[u[0]].order={rank:'Corps',faceup:true};S.cur={uid:u[0],actions:0,done:[],suppressed:false,needRally:false};S.pend=[];
 const r=E.apply(D,S,{t:'endActivation',p:0,uid:u[0]});if(r.error){chk('Inspire: endActivation error '+r.error,false);continue}let T=r.state;const q=(T.pend||[]).find(p=>p.eff==='inspire');
 chk('Inspire: aliada '+(far?'lejos':'a Range 2 del último mini')+(want?' → ofrece quitar Supresión':' → no ofrece nada'),want?(!!q&&q.opts.includes(u[1])):(!q||!q.opts.includes(u[1])))}
console.log('ORÁCULO 1000 (alcance medido desde cualquier miniatura): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
