// ORÁCULO 999: Vengeful Strike («choose ANOTHER allied [Clan Saxon] unit within Range 2 of Rook Kast»): Rook Kast no puede elegirse a sí mismo; Squadron, On Me («each OTHER allied Vehicle»).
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
const startAct=(S,uid)=>{S.pend=[];S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},uid,'start',[])};
for(const [dy,near] of [[6,true],[10,true],[30,false]]){
 const [S,u]=reveal('Mercenary',['Rook Kast','Super Commandos','Gar Saxon'],'Vengeful Strike',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],10,10+dy);place(S,u[2],10,60);S.pend=[];
 S.phase='activation';S.turn=0;S.sub='choose';CC.actStart(D,S,{rnd:Math.random},[]);
 const pk=(S.pend||[]).find(p=>p.eff==='vsPick');
 if(near){chk('Vengeful Strike dy='+dy+': hay elección',!!pk);chk('Vengeful Strike dy='+dy+': Rook Kast no puede elegirse a sí mismo («another»)',!!pk&&!pk.cand.includes(u[0]));chk('Vengeful Strike dy='+dy+': otra Clan Saxon cercana es candidata',!!pk&&pk.cand.includes(u[1]));chk('Vengeful Strike dy='+dy+': la lejana (Gar Saxon) no',!pk||!pk.cand.includes(u[2]))}
 else{chk('Vengeful Strike lejos: sin candidata no hay elección',!pk||!pk.cand.includes(u[1]))}}
/* Squadron, On Me: Marquand no cuenta («each other allied Vehicle»), el Vehículo cercano sí */
{const [S,u]=reveal('Empire',['Major Marquand','AT-ST'],'Squadron, On Me',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],10,16);startAct(S,u[0]);const pv=(S.pend||[]).filter(p=>p.eff==='squadPivot').map(p=>p.uid);
 chk('Squadron: Marquand no cuenta',!pv.includes(u[0]));chk('Squadron: el AT-ST cercano sí',pv.includes(u[1]))}
console.log('ORÁCULO 999 (other/another: Vengeful Strike, Squadron On Me): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
