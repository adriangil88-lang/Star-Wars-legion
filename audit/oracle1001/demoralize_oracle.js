// ORÁCULO 1001: «within Range N of this unit» se mide desde CUALQUIER miniatura de la unidad (p.12), no solo desde el líder: General Demoralize X (withinFoes, fin de Activación).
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
/* Demoralize 1: al terminar su Activación, el enemigo a Range 2 (12") del ÚLTIMO mini del Demoralizador puede recibir 1 Supresión; el líder queda a >12" */
for(const far of [false,true]){const S=game('Republic',[MARK],'Standing Orders',['Stormtroopers']);const u=ids(S);const a=u.find(i=>S.units[i].owner===0),e=u.find(i=>S.units[i].owner===1);const n=S.units[a].minis.length;line(S,a,10,10);S.units[a].kwAdd=['Demoralize 1'];const yEnd=10+(n-1)*2.2;const ty=far?yEnd+30:yEnd+11;place(S,e,10,ty);S.units[e].minis.forEach(m=>{m.x=10;m.y=ty});
 S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:'Corps',faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
 let r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.state&&r.state.pend&&r.state.pend[0]&&r.state.pend[0].eff!=='demoralize'&&r.state.pend[0].eff!=='rally'){}if(r.error){chk('Demoralize: activate error '+r.error,false);continue}const q=(r.state.pend||[]).find(p=>p.eff==='demoralize');
 chk('Demoralize 1: minis='+n+', enemigo '+(far?'lejos → sin oferta':'a Range 2 del último mini → ofrece'),far?(!q||!q.opts.includes(e)):(!!q&&q.opts.includes(e)))}
/* Control: enemigo también a Range 2 pero solo medido desde el líder (cerca del líder) sigue valiendo */
{const S=game('Republic',[MARK],'Standing Orders',['Stormtroopers']);const u=ids(S);const a=u.find(i=>S.units[i].owner===0),e=u.find(i=>S.units[i].owner===1);line(S,a,10,10);S.units[a].kwAdd=['Demoralize 1'];place(S,e,10,3);S.units[e].minis.forEach(m=>{m.x=10;m.y=3});
 S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:'Corps',faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
 let r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.state&&r.state.pend&&r.state.pend[0]&&r.state.pend[0].eff!=='demoralize'&&r.state.pend[0].eff!=='rally'){}const q=r.state&&(r.state.pend||[]).find(p=>p.eff==='demoralize');chk('Demoralize 1: enemigo cerca del líder también se ofrece',!!q&&q.opts.includes(e))}
console.log('ORÁCULO 1001 (Demoralize X desde cualquier miniatura): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
