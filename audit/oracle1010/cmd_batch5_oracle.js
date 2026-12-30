// ORÁCULO 1010: Ferocious Leadership, Knowledge and Defense, Marked For Elimination, Lead from the Front, I Am a Jedi.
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
const rnd={rnd:Math.random};const pends=(S,eff)=>(S.pend||[]).filter(p=>p.eff===eff);const names=n=>n;
/* Ferocious Leadership: Wookiee Trooper a Range 1 de una unidad con Orden: 1 Surge o 1 Dodge; si tiene Heridas o miniaturas derrotadas: ambas */
for(const [wd,label] of [[0,'sin daño'],[1,'con 1 Herida']]){
 const [S,u]=reveal('Rebel',['Wookiee Warriors','Wookiee Warriors','Rebel Troopers'],'Ferocious Leadership',['Stormtroopers']);place(S,u[0],10,21);place(S,u[1],10,14);place(S,u[2],10,12.5);if(wd)S.units[u[1]].minis[0].wounds=1;
 S.pend=[];issue(S,[u[2]]);const o=pends(S,'cmdOpt').filter(p=>p.data.uid===u[1]);const t=S.units[u[1]].tokens;chk('Ferocious Leadership ('+label+'): Wookiee lejano a >Range 1 de la unidad con Orden no recibe ficha',((S.units[u[0]].tokens.surge||0)+(S.units[u[0]].tokens.dodge||0))===0&&pends(S,'cmdOpt').filter(p=>p.data.uid===u[0]).length===0);
 chk('Ferocious Leadership ('+label+'): el Wookiee Trooper a Range 1 recibe ficha(s) ('+(wd?'surge+dodge':'surge o dodge')+') [tokens '+(t.surge||0)+'/'+(t.dodge||0)+' ofertas '+o.length+']',wd?((t.surge||0)===1&&(t.dodge||0)===1):(((t.surge||0)+(t.dodge||0))===1||o.length===1));
}
/* Marked For Elimination: Gar Saxon gana 2 Aim; un Commander/Operative enemigo recibe 4 Observation y 2 Supresión */
{const [S,u]=reveal('Mercenary',['Gar Saxon','Super Commandos'],'Marked For Elimination',['Luke Skywalker','Rebel Troopers']);const lk=ids(S).find(i=>S.units[i].owner===1&&D.units[S.units[i].def].name==='Luke Skywalker'),rb=ids(S).find(i=>S.units[i].owner===1&&i!==lk);S.pend=[];issue(S,[u[0]]);
 chk('Marked For Elimination: Gar Saxon gana 2 Aim ('+tk(S,u[0],'aim')+')',tk(S,u[0],'aim')===2);
 const pd=(S.pend||[])[0];chk('Marked For Elimination: se elige un Commander/Operative enemigo',!!pd);
 if(pd){chk('Marked For Elimination: candidatas solo Commander/Operative enemigos (Luke sí, tropa no)',(pd.cand||[]).includes(lk)&&!(pd.cand||[]).includes(rb));const R=E.apply(D,S,{t:'decide',p:0,uids:[lk]});const T=R.state||S;chk('Marked For Elimination: la elegida gana 4 Observation y 2 Supresión ('+tk(T,lk,'observation')+'/'+tk(T,lk,'suppression')+')',tk(T,lk,'observation')===4&&tk(T,lk,'suppression')===2)}}
/* Knowledge and Defense: Dodge por cada OTRA unidad Trooper aliada a Range 1 de Obi-Wan */
{const [S,u]=reveal('Republic',['Obi-Wan Kenobi','Phase II Clone Troopers','Phase I Clone Troopers'],'Knowledge and Defense',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,14);place(S,u[2],40,40);S.units[u[0]].tokens.dodge=0;
 CC.onReveal(D,S,rnd,[]);const d=tk(S,u[0],'dodge');chk('Knowledge and Defense: 1 Dodge por cada otro Trooper aliado a Range 1 (1 cercano, 1 lejano → '+d+')',d===1)}
/* I Am a Jedi: Luke no puede atacar; hasta 2 Troopers enemigos a Range 1 tampoco */
{const [S,u]=reveal('Rebel',['Luke Skywalker','Rebel Troopers'],'I Am a Jedi',['Stormtroopers','Stormtroopers','Stormtroopers']);const en=ids(S).filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,en[0],10,14);place(S,en[1],10,15.5);place(S,en[2],10,17);S.pend=[];CC.onReveal(D,S,rnd,[]);
 const pd=(S.pend||[]).find(p=>/jedi/i.test(p.eff||''));chk('I Am a Jedi: se eligen hasta 2 enemigos Trooper a Range 1 ('+(pd&&pd.eff)+' max '+(pd&&pd.max)+')',!!pd&&pd.max===2);
 chk('I Am a Jedi: Luke no puede atacar esta Ronda ('+(At.atkBlockedBy?'':'')+')',(()=>{try{const x=CC.atkBlocked(D,S,u[0],en[0]);return !!x}catch(e){return false}})())}
console.log('ORÁCULO 1010 (cartas de mando lote 5): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
