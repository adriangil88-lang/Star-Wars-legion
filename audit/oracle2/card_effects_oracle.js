// Oráculo de cartas de mando (parte F): efectos de juego con expectativa INDEPENDIENTE escrita desde el texto de cada carta.
// Cada caso monta una situación exacta (posiciones, fichas, unidades derrotadas), aplica la carta con el motor y compara con lo que dice el texto.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js');
const viol=[];let ran=0;const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const ci=n=>D.commands.find(c=>c.name===n).i;const so=ci('Standing Orders');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
function game(fac,names,card,opp){const S=E.newGame(D,[{faction:fac,units:names.map(n=>({id:ui(n)})),hand:[ci(card),so]},{faction:'Rebel',units:(opp||['Luke Skywalker','Rebel Troopers','Rebel Troopers','Rebel Troopers']).map(n=>({id:ui(n)})),hand:[so]}],3,{});
  S.players[0].played=ci(card);return S}
const ids=S=>Object.keys(S.units);
const issue=(S,uids)=>{const ev=[];CC.onIssue(D,S,{rnd:Math.random},0,D.commands[S.players[0].played],uids,ev);return ev};
const OP=['Rebel Troopers','Rebel Troopers','Rebel Troopers'];
// 1) General Kenobi: «gains 1 Surge token for each other allied unit within Range 1 of it»
for(const k of [0,1,2,3]){cases++;const S=game('Republic',['Clone Trooper Marksmen','Clone Trooper Marksmen','Clone Trooper Marksmen','Clone Trooper Marksmen'],'General Kenobi',['Luke Skywalker']);const u=ids(S);
  place(S,u[0],10,10);for(let i=1;i<4;i++){const P=[[0,0],[13,10],[10,13],[7,10]][i];place(S,u[i],i<=k?P[0]:40+i*8,i<=k?P[1]:40+i*8)} // k aliadas a ≤6" (rango 1), el resto lejos
  issue(S,[u[0]]);if((S.units[u[0]].tokens.surge||0)!==k)V('General Kenobi',k+' aliadas a Range 1 → debe ganar '+k+' Surge y gana '+S.units[u[0]].tokens.surge)}
// 2) Crush Them!: 1 Surge por cada unidad derrotada del oponente
for(const k of [0,1,2,3]){cases++;const S=game('Separatist',['B1 Battle Droids','B1 Battle Droids'],'Crush Them!',OP);const u=ids(S);place(S,u[0],10,10);
  const opp=u.filter(i=>S.units[i].owner===1);for(let i=0;i<k;i++)S.units[opp[i]].defeated=true;
  issue(S,[u[0]]);if((S.units[u[0]].tokens.surge||0)!==k)V('Crush Them!',k+' unidades enemigas derrotadas → debe ganar '+k+' Surge y gana '+S.units[u[0]].tokens.surge)}
// 3) Supreme Commander: la unidad y cada otra unidad aliada Trooper a Range 1 y con LOS gana 1 Surge (las lejanas, no)
{cases++;const S=game('Separatist',['General Grievous','B1 Battle Droids','B1 Battle Droids','B2 Super Battle Droids'],'Supreme Commander',OP);const u=ids(S);
  place(S,u[1],10,10);place(S,u[2],10,14);place(S,u[3],40,40);place(S,u[0],12,40);S.terrain=[];issue(S,[u[1]]);
  const t=i=>S.units[u[i]].tokens.surge||0;if(t(1)!==1)V('Supreme Commander','la unidad con Orden debe ganar 1 Surge y gana '+t(1));if(t(2)!==1)V('Supreme Commander','el Trooper aliado a Range 1 con LOS debe ganar 1 Surge y gana '+t(2));if(t(3)!==0)V('Supreme Commander','un Trooper lejano no debe ganar Surge y gana '+t(3))}
// 4) We're Not Programmed (reveal): Rex gana 2 Surge e Inspire 2
{cases++;const S=game('Republic',['Clone Captain Rex','Clone Trooper Marksmen'],"We're Not Programmed",OP);const u=ids(S);place(S,u[0],10,10);S.players[0].played=ci("We're Not Programmed");S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);
  const R=S.units[u[0]];if((R.tokens.surge||0)!==2)V("We're Not Programmed",'Rex debe tener 2 Surge y tiene '+R.tokens.surge);if(!At.ukw(D,R).some(k=>/^Inspire 2$/i.test(k)))V("We're Not Programmed",'Rex debe ganar Inspire 2')}
// 5) I Am No Jedi: +1 dado blanco por ficha de Dodge (máx. 3)
for(const dd of [0,1,2,3,4]){cases++;const S=game('Rebel',['Ahsoka Tano'],'I Am No Jedi',['Stormtroopers']);S.players[1].played=so;const u=ids(S);const [a,b]=[u[0],u.find(i=>S.units[i].owner===1)];
  place(S,a,10,10);S.units[a].tokens.dodge=dd;S.units[a].tokens.aim=0;let po;for(const dx of [10.9,11.5,12.5,16,22]){place(S,b,dx,10);try{po=At.poolOptions(D,S,a,b)}catch(e){po=null}if(po&&po.ok)break}if(!po||!po.ok){V('I Am No Jedi','sin pool');continue}
  const W=At.weaponsOf(D,S.units[a]);const el=po.eligible[0];const w0=el.weapons[0];const base=Object.values(W[w0].dice).reduce((q,x)=>q+x,0);
  const r=At.resolve(D,S,Math.random,a,b,[{mini:el.mini,weapon:w0}],{autoWound:true,noAsk:true});const roll=(r.events||[]).find(e=>e.t==='roll');if(!roll)continue;
  ran++;const want=base+Math.min(3,dd);if(roll.col.length!==want)V('I Am No Jedi','Dodge '+dd+' → reserva de '+want+' dados y el motor tira '+roll.col.length)}
// 6) Full of Surprises: Luke defiende con dados blancos adicionales = Valor − Supresión
for(const sup of [0,1,2]){cases++;const S=game('Empire',['Stormtroopers'],'Standing Orders',['Luke Skywalker']);S.players[1].played=ci('Full of Surprises');S.players[0].played=so;const u=ids(S);const [a,b]=[u[0],u[1]];
  place(S,a,10,10);place(S,b,16,10);S.units[b].tokens.suppression=sup;let po;try{po=At.poolOptions(D,S,a,b)}catch(e){V('Full of Surprises','poolOptions '+e.message);continue}if(!po||!po.ok){V('Full of Surprises','sin pool');continue}
  const el=po.eligible[0];const r=At.resolve(D,S,()=>0.2,a,b,[{mini:el.mini,weapon:el.weapons[0]}],{autoWound:true,noAsk:true});const sum=(r.events||[]).find(e=>e.t==='atkSum'),df=(r.events||[]).find(e=>e.t==='defense');
  if(!sum)continue;const need=sum.hits+sum.crits;const cour=D.units[S.units[b].def].courage;const extra=need>0?Math.max(0,cour-sup):0;const got=df?df.dice.length:0;
  if(need>0)ran++;if(need>0&&got!==need+extra)V('Full of Surprises','Valor '+cour+' − Supresión '+sup+' → '+extra+' dados extra; dados de defensa '+got+' esperados '+(need+extra))}
console.log('efectos de carta con expectativa propia: casos',cases,'ataques resueltos con carta activa',ran);
console.log(viol.length?'VIOLACIONES '+viol.length+'\n  '+viol.slice(0,25).join('\n  '):'SIN VIOLACIONES');
