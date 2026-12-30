// ORÁCULO 1002: «within Range N of this unit» se mide desde CUALQUIER miniatura de la unidad (p.12), no solo desde el líder: General Ruthless (FAQ): una unidad aliada Corps Trooper con Orden boca arriba que empieza su Activación a Range 2 y LOS de una unidad con Ruthless puede sufrir 1 Herida para hacer 1 acción gratuita.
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
const CORPS=D.units.find(x=>x.faction==='EMPIRE'&&x.rank==='Corps'&&/Trooper$/.test((x.type||'').trim())&&!x.dup_of&&x.img&&x.nmini>=3&&!(x.kw||[]).includes('Ruthless')).name;
function scn(gx,ownerFaceup,srcName,tgtName,tgtY){const S=game('Empire',[srcName,tgtName],'Standing Orders',['Rebel Troopers']);const u=ids(S);const g=u[0],t=u[1];S.terrain=[];place(S,g,10,10);place(S,t,10,tgtY);S.units[t].minis.forEach((m,i)=>{m.x=10+i*1.1;m.y=tgtY});
 S.phase='activation';S.turn=0;S.sub='choose';S.units[t].order=ownerFaceup?{rank:'Corps',faceup:true}:null;S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
 const r=E.apply(D,S,{t:'activate',p:0,uid:t});return {r,t,g}}
const pk=o=>o.r.state&&(o.r.state.pend||[]).find(p=>p.eff==='ruthless');
{const o=scn(0,true,'Moff Gideon',CORPS,14);const q=pk(o);chk('Ruthless: Corps Trooper con Orden boca arriba a Range 2 y LOS → ofrece',!!q);
 if(q){const w0=o.r.state.units[o.t].minis.reduce((a,m)=>a+(m.dead?1:(m.wounds||0)),0);const r2=E.apply(D,o.r.state,{t:'decide',p:0,choice:'use'});let T=r2.state;for(let k=0;k<5&&T.pend&&T.pend[0]&&T.pend[0].eff!=='ruthless';k++){const r3=E.apply(D,T,{t:'decide',p:T.pend[0].p,choice:(T.pend[0].opts||['skip']).includes('skip')?'skip':T.pend[0].opts[0]});if(r3.error)break;T=r3.state}
  const w1=T.units[o.t].minis.reduce((a,m)=>a+(m.dead?1:(m.wounds||0)),0);chk('Ruthless «use»: la unidad sufre 1 Herida (antes '+w0+' después '+w1+')',w1===w0+1);chk('Ruthless «use»: gana 1 acción gratuita',(T.cur&&T.cur.freeGrant)===1)}}
{const o=scn(0,true,'Moff Gideon',CORPS,27);chk('Ruthless: a ~15" (Range 3) → no ofrece',!pk(o))}
{const o=scn(0,true,'Moff Gideon',CORPS,40);chk('Ruthless: a más de Range 2 → no ofrece',!pk(o))}
{const o=scn(0,false,'Moff Gideon',CORPS,14);chk('Ruthless: sin Orden boca arriba → no ofrece',!pk(o))}
{const o=scn(0,true,'Moff Gideon','Darth Vader',14);chk('Ruthless: unidad que no es Corps Trooper → no ofrece',!pk(o))}
{const o=scn(0,true,CORPS,CORPS,14);chk('Ruthless: sin unidad con Ruthless → no ofrece',!pk(o))}
console.log('ORÁCULO 1002 (Ruthless): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
