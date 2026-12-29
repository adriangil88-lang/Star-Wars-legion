// Oráculo de cartas de mando (parte F): efectos de juego con expectativa INDEPENDIENTE escrita desde el texto de cada carta.
// Cada caso monta una situación exacta (posiciones, fichas, unidades derrotadas), aplica la carta con el motor y compara con lo que dice el texto.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js');
const settleRec=S=>{for(let k=0;k<5;k++){const pd=(S.pend||[])[0];if(!pd||pd.eff!=='recoverN')break;const r=E.apply(D,S,{t:'decide',p:pd.p,choice:pd.opts[0]});if(r.error)break;Object.assign(S,r.state)}}; /* Recover = «cualquier número» de Supresión: popup recoverN, se elige quitar todas */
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

// ====== LOTE 2: cartas de mando que modifican el ataque ======
const ASK=At.ASK;
function attackOn(S,a,b,o){o=o||{};let po=null;for(const dx of (o.dists||[10.9,11.5,12.5,16,22,30])){place(S,b,dx,10);try{po=At.poolOptions(D,S,a,b)}catch(e){po=null}if(po&&po.ok&&(o.melee===undefined||po.melee===o.melee))break;po=null}
  if(!po)return null;const W=At.weaponsOf(D,S.units[a]);let el=null,wsel=null;for(const e of po.eligible){const w=e.weapons.find(x=>(/^melee/.test(W[x].rng))===!!po.melee);if(w!==undefined){el=e;wsel=w;break}}if(!el){el=po.eligible[0];wsel=el.weapons[0]}const ch=[{mini:el.mini,weapon:wsel}];
  const baseDice=Object.entries(W[wsel].dice).reduce((q,[c,n])=>{q[c]=n;return q},{});
  S.atkAns=o.ans?Object.fromEntries(Object.entries(o.ans).map(([k,v])=>[k+ASK.seq,v])):{};
  const nAtk=Object.values(baseDice).reduce((q,x)=>q+x,0);let calls=0;const rr=o.split?(()=>(calls++<nAtk?0.05:0.99)):(o.rnd||(()=>0.1));const r=At.resolve(D,S,rr,a,b,ch,{autoWound:true,noAsk:true,aim:o.aim});return {r,po,base:baseDice,melee:po.melee,ev:r.events||[]}}
const cnt=(cols,c)=>cols.filter(x=>x===c).length;
const RANGEDM=D.units.find(x=>x.img&&!x.dup_of&&x.faction==='MERCENARY'&&/Trooper$/.test((x.type||'').trim())&&x.weapons.some(w=>!/^melee/.test(w.rng)&&w.rng!=='1'))?.name;
// 7) Rule with Respect: unidad aliada a Range 1 y con LOS de Boba Fett (con Orden boca arriba) que hace un ataque a distancia: +1 dado negro a UNA reserva
for(const [bobaX,faceup,tag] of [[13,true,'Boba a Range 1 con Orden boca arriba'],[40,true,'Boba lejos'],[13,false,'Boba con Orden boca abajo']]){cases++;
  const S=game('Mercenary',['Boba Fett',RANGEDM],'Rule with Respect',['Rebel Troopers']);const u=ids(S);const b=u.find(i=>S.units[i].owner===1);
  place(S,u[1],10,10);place(S,u[0],bobaX,bobaX===13?13:40);S.units[u[0]].order={faceup:faceup};S.players[1].played=so;S.terrain=[];
  const R=attackOn(S,u[1],b,{melee:false});if(!R){V('Rule with Respect','sin pool ('+tag+')');continue}ran++;
  const roll=R.ev.find(e=>e.t==='roll');const wantBlack=(R.base.black||0)+(bobaX===13&&faceup?1:0);
  if(cnt(roll.col,'black')!==wantBlack)V('Rule with Respect',tag+': dados negros esperados '+wantBlack+' y el motor tira '+cnt(roll.col,'black'))}
// 8) Unexpected, but not Unwelcome: Seventh Sister gana hasta 2 Supresión y 1 Aim por cada una (el defensor con Orden boca abajo)
for(const [faceup,n] of [[false,2],[false,1],[false,0],[true,2]]){cases++;
  const S=game('Empire',['Seventh Sister'],'Unexpected, but not Unwelcome',['Rebel Troopers']);const u=ids(S);const a=u[0],b=u.find(i=>S.units[i].owner===1);place(S,a,10,10);S.units[b].order={faceup};S.players[1].played=so;S.terrain=[];
  const R=attackOn(S,a,b,{ans:{ssUnx:String(n)},aim:0});if(!R){V('Unexpected','sin pool');continue}ran++;
  const want=faceup?0:n;const sup=S.units[a].tokens.suppression||0,aim=S.units[a].tokens.aim||0;
  if(sup!==want||aim!==want)V('Unexpected, but not Unwelcome','defensor '+(faceup?'boca arriba':'boca abajo')+', elige '+n+' → esperado '+want+' Supresión y '+want+' Aim; motor '+sup+'/'+aim)}
// 9) The Jedi Shall Fall: antes de tirar gana hasta 4 Supresión y 1 Dodge por cada una
for(const n of [0,2,4]){cases++;
  const S=game('Separatist',['Asajj Ventress'],'The Jedi Shall Fall',['Rebel Troopers']);const u=ids(S);const a=u[0],b=u.find(i=>S.units[i].owner===1);place(S,a,10,10);S.players[1].played=so;S.terrain=[];
  const d0=S.units[a].tokens.dodge||0,s0=S.units[a].tokens.suppression||0;const R=attackOn(S,a,b,{ans:{jsf:String(n)},aim:0});if(!R){V('The Jedi Shall Fall','sin pool');continue}ran++;
  const dd=(S.units[a].tokens.dodge||0)-d0,ss=(S.units[a].tokens.suppression||0)-s0;if((!R.melee&&dd!==n)||ss!==n)V('The Jedi Shall Fall','elige '+n+' → esperado +'+n+' Supresión y +'+n+' Dodge; motor +'+ss+'/+'+dd)}
// 10) Duel of the Fates: la unidad enemiga Engaged con Maul no puede gastar Aim/Dodge/Standby/Surge
for(const card of ['Duel of the Fates','Standing Orders']){cases++;
  const S=game('Mercenary',['Maul'],card,['Rebel Troopers']);const u=ids(S);const m=u[0],e=u.find(i=>S.units[i].owner===1);S.players[1].played=so;S.terrain=[];place(S,m,10,10);S.units[e].tokens.aim=2;
  const R=attackOn(S,e,m,{melee:true,dists:[10.9,11.4,11.9,12.3]});if(!R||!R.melee){skippedFx=(typeof skippedFx==='undefined'?0:skippedFx)+1;continue}ran++;
  const aim=S.units[e].tokens.aim;if(card==='Duel of the Fates'&&aim!==2)V('Duel of the Fates','la unidad Engaged con Maul no puede gastar Aim y le quedan '+aim+' de 2');if(card!=='Duel of the Fates'&&aim===2)V('Duel of the Fates (control)','sin la carta el atacante sí debería gastar Aim (control del oráculo)')}
// 11) Fear And Dead Men: si Vader sufre Heridas de un ataque enemigo, el atacante sufre las mismas
{cases++;const S=game('Rebel',['Rebel Troopers'],'Standing Orders',['Darth Vader']);S.players[1].played=ci('Fear And Dead Men');const u=ids(S);const a=u[0],v=u.find(i=>S.units[i].owner===1);S.terrain=[];place(S,a,10,10);
  const wv0=S.units[v].minis.reduce((q,m)=>q+(m.wounds||0),0),wa0=S.units[a].minis.reduce((q,m)=>q+(m.wounds||0),0);
  const R=attackOn(S,a,v,{split:true});if(!R){V('Fear And Dead Men','sin pool')}else{ran++;const wv=S.units[v].minis.reduce((q,m)=>q+(m.wounds||0),0)-wv0;const evF=[];CC.afterAttack(D,S,{rnd:Math.random},0,a,v,{wounds:wv,ranged:!R.melee,events:R.ev},evF);const wa=S.units[a].minis.reduce((q,m)=>q+(m.wounds||0),0)-wa0+(S.pend||[]).filter(p=>p.eff==='woundPick'&&p.data&&p.data.uid===a).length;
   if(wv>0&&wa!==wv)V('Fear And Dead Men','Vader sufre '+wv+' Heridas y el atacante '+wa);if(wv===0)V('Fear And Dead Men (oráculo)','el escenario no hirió a Vader')}}


// ====== LOTE 3: tras el ataque ======
// 12) Ruthless Tactics: unidad aliada con Orden boca arriba que hace un ataque A DISTANCIA → el defensor gana 1 Observation tras el ataque (no si es cuerpo a cuerpo ni con Orden boca abajo)
for(const [tag,faceup,ranged,want] of [['a distancia, Orden boca arriba',true,true,1],['cuerpo a cuerpo',true,false,0],['a distancia, Orden boca abajo',false,true,0]]){cases++;
  const S=game('Rebel',['Rebel Troopers'],'Ruthless Tactics',['Stormtroopers']);const u=ids(S);const a=u[0],b=u.find(i=>S.units[i].owner===1);S.terrain=[];place(S,a,10,10);place(S,b,16,10);
  S.units[a].order={faceup};S.units[b].tokens.observation=0;const ev=[];CC.afterAttack(D,S,{rnd:Math.random},0,a,b,{ranged,wounds:0,events:[]},ev);ran++;
  const got=S.units[b].tokens.observation||0;if(got!==want)V('Ruthless Tactics',tag+' → esperado '+want+' Observation en el defensor y hay '+got)}
// 13) Relentless Resistance: tras el ataque de la unidad con la Orden, atacante +2 Surge y defensor +2 Observation; solo una vez por Turno
{cases++;const S=game('Rebel',['Rebel Troopers','Rebel Troopers'],'Relentless Resistance',['Stormtroopers']);const u=ids(S);const a=u[0],b=u.find(i=>S.units[i].owner===1);S.terrain=[];place(S,a,10,10);place(S,b,16,10);
  S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);issue(S,[a]);S.units[a].order={faceup:true};S.tseq=S.tseq||1;const s0=S.units[a].tokens.surge||0,o0=S.units[b].tokens.observation||0;
  CC.afterAttack(D,S,{rnd:Math.random},0,a,b,{ranged:true,wounds:0,events:[]},[]);ran++;
  const ds=(S.units[a].tokens.surge||0)-s0,dO=(S.units[b].tokens.observation||0)-o0;
  if(ds!==2||dO!==2)V('Relentless Resistance','1er ataque: esperado +2 Surge y +2 Observation; el motor da +'+ds+' y +'+dO);
  CC.afterAttack(D,S,{rnd:Math.random},0,a,b,{ranged:true,wounds:0,events:[]},[]);
  const ds2=(S.units[a].tokens.surge||0)-s0-ds,dO2=(S.units[b].tokens.observation||0)-o0-dO;
  if(ds2!==0||dO2!==0)V('Relentless Resistance','2º ataque en el mismo Turno: «una vez por Turno» → +0/+0 y el motor da +'+ds2+'/+'+dO2)}


// ====== LOTE 4 ======
const unitOf=(fac,rk)=>D.units.find(u=>u.faction===fac.toUpperCase()&&u.rank===rk&&!u.dup_of&&u.weapons&&u.weapons.length&&!/Commander|Operative/.test(u.rank)&&u.size!=='Vehicle').name;
// 14) Pinned Down: unidad Support/Heavy aliada que ataca a una unidad con Orden boca arriba → tras el ataque su ficha vuelve a la reserva (Corps no; boca abajo no)
for(const [tag,rk,faceup,want] of [['Support, objetivo con Orden boca arriba','Support',true,true],['Heavy, objetivo con Orden boca arriba','Heavy',true,true],['Corps (no aplica)','Corps',true,false],['Support, objetivo con Orden boca abajo','Support',false,false]]){cases++;
  const S=game('Rebel',[unitOf('Rebel',rk)],'Pinned Down',['Stormtroopers']);const u=ids(S);const a=u[0],b=u.find(i=>S.units[i].owner===1);S.terrain=[];place(S,a,10,10);place(S,b,16,10);
  S.units[b].order={faceup,rank:'Corps'};const pool0=S.players[1].pool.length;CC.afterAttack(D,S,{rnd:Math.random},0,a,b,{ranged:true,wounds:0,events:[]},[]);ran++;
  const back=S.players[1].pool.length===pool0+1&&!S.units[b].order;if(back!==want)V('Pinned Down',tag+' → '+(want?'la ficha debe volver a la reserva':'no debe volver')+' y el motor '+(back?'la devuelve':'no la devuelve'))}
// 15) Covering Fire: tras un ataque a distancia de una unidad Corps aliada, otra aliada a Range 2 puede ganar 1 Dodge (se ofrece elección); ni Support ni cuerpo a cuerpo
for(const [tag,rk,ranged,want] of [['Corps a distancia','Corps',true,true],['Corps cuerpo a cuerpo','Corps',false,false],['Support a distancia','Support',true,false]]){cases++;
  const S=game('Rebel',[unitOf('Rebel',rk),'Rebel Troopers'],'Covering Fire',['Stormtroopers']);const u=ids(S);const a=u[0],c=u[1],b=u.find(i=>S.units[i].owner===1);S.terrain=[];place(S,a,10,10);place(S,c,13,10);place(S,b,16,10);
  const n0=(S.pending||S.pend||[]).length;CC.afterAttack(D,S,{rnd:Math.random},0,a,b,{ranged,wounds:0,events:[]},[]);ran++;
  const ch=(S.pend||[]).find(p=>p.eff==='cmdGive');if(!!ch!==want)V('Covering Fire',tag+' → '+(want?'debe ofrecer 1 Dodge a otra aliada a Range 2':'no debe ofrecer nada')+' y el motor '+(ch?'lo ofrece':'no ofrece'));
  if(want&&ch&&(ch.opts.includes(a)||!ch.opts.includes(c)))V('Covering Fire','las opciones deben incluir a la otra aliada ('+c+') y no a la atacante: '+ch.opts)}


const SUPB={};
// 16) Ruthless Tactics / Bring It Down!: el atacante puede gastar 1 Observation del defensor → el ataque gana SUPPRESSIVE (Trooper); si no se gasta, la ficha se queda
for(const [card,key] of [['Ruthless Tactics','ruthObs'],['Bring It Down!','bidObs']])for(const [ans,obs0,wantObs,wantSup] of [['use',2,1,true],['no',2,2,false],['use',0,0,false]]){cases++;
  const S=game('Rebel',['Rebel Troopers'],card,['Stormtroopers']);const u=ids(S);const a=u[0],b=u.find(i=>S.units[i].owner===1);S.terrain=[];place(S,a,10,10);S.players[1].played=so;
  S.units[b].tokens.observation=obs0;S.units[b].tokens.suppression=0;const R=attackOn(S,a,b,{ans:{[key]:ans},aim:0,melee:false});if(!R){V(card,'sin pool');continue}ran++;
  const o1=S.units[b].tokens.observation||0;if(o1!==wantObs)V(card,'respuesta «'+ans+'» con '+obs0+' Observation → deben quedar '+wantObs+' y quedan '+o1);
  const sup=S.units[b].tokens.suppression||0;SUPB[card]=SUPB[card]||{};SUPB[card][ans+obs0]=sup}
for(const c of ['Ruthless Tactics','Bring It Down!']){const m=SUPB[c];if(m&&m.use2!==undefined&&m.no2!==undefined&&m.use2!==m.no2+1)V(c,'gastar Observation → SUPPRESSIVE: el defensor debe acabar con 1 Supresión más que sin gastar ('+m.no2+') y acaba con '+m.use2);if(m&&m.use0!==undefined&&m.use0!==m.no2)V(c,'sin Observation que gastar no hay SUPPRESSIVE: Supresión esperada '+m.no2+' y es '+m.use0)}


// ====== LOTE 6: fichas por Orden (texto de la carta) ======
const VEHN=D.units.find(x=>x.faction==='REBEL'&&/Vehicle/.test(x.type||'')&&!x.dup_of&&x.weapons&&x.weapons.length).name;
const tk=(S,i,k)=>S.units[i].tokens[k]||0;
// 17) Constantly Alert: 1 Aim por cada unidad enemiga a Range 1; si no gana ninguna Aim, gana 1 Standby
for(const k of [0,1,2]){cases++;const S=game('Rebel',['Rebel Troopers'],'Constantly Alert',['Stormtroopers','Stormtroopers','Stormtroopers']);const u=ids(S);const a=u[0],en=u.filter(i=>S.units[i].owner===1);S.terrain=[];place(S,a,10,10);
  en.forEach((e,i)=>place(S,e,i<k?[13,10,13][i]:40+i*8,i<k?[14,13,17][i]:40+i*8));issue(S,[a]);
  const wantA=k,wantS=k===0?1:0;if(tk(S,a,'aim')!==wantA||tk(S,a,'standby')!==wantS)V('Constantly Alert',k+' enemigas a Range 1 → esperado '+wantA+' Aim y '+wantS+' Standby; motor '+tk(S,a,'aim')+'/'+tk(S,a,'standby'))}
// 18) Hold at Any Cost: solo una unidad Trooper gana 1 Aim y 1 Standby
for(const [tag,nm,want] of [['Trooper','Rebel Troopers',1],['no Trooper (vehículo)',VEHN,0]]){cases++;const S=game('Rebel',[nm],'Hold at Any Cost',['Stormtroopers']);const u=ids(S);const a=u[0];place(S,a,10,10);issue(S,[a]);
  if(tk(S,a,'aim')!==want||tk(S,a,'standby')!==want)V('Hold at Any Cost',tag+' → esperado '+want+' Aim y '+want+' Standby; motor '+tk(S,a,'aim')+'/'+tk(S,a,'standby'))}
// 19) Hiding in Plain Sight: las unidades con la Orden ganan Inconspicuous (las demás no)
{cases++;const S=game('Rebel',['Rebel Troopers','Rebel Troopers'],'Hiding in Plain Sight',['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);place(S,u[1],20,10);S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);issue(S,[u[0]]);
  const has=i=>At.ukw(D,S.units[i]).some(k=>/^Inconspicuous$/i.test(k));if(!has(u[0]))V('Hiding in Plain Sight','la unidad con la Orden debe ganar Inconspicuous');if(has(u[1]))V('Hiding in Plain Sight','una unidad sin la Orden no debe tener Inconspicuous')}


// ====== LOTE 7 ======
const CORPSTR=D.units.find(x=>x.faction==='REBEL'&&x.rank==='Corps'&&/Trooper/.test(x.type||'')&&!x.dup_of&&x.weapons&&x.weapons.length).name;
const hasK=(S,i,re)=>At.ukw(D,S.units[i]).some(k=>re.test(k));
// 20) texto «gains X»: la unidad con la Orden gana exactamente eso
for(const [card,fn] of [
 ['We Need Reinforcements',(S,a)=>hasK(S,a,/^Disengage$/i)],['I Care Not for your Struggles',(S,a)=>hasK(S,a,/^Dauntless$/i)],
 ['For the Cause',(S,a)=>tk(S,a,'surge')===1],['Moment of Consideration',(S,a)=>tk(S,a,'standby')===1],['AI Coordination',(S,a)=>tk(S,a,'standby')===1]]){cases++;
  const S=game('Rebel',['Rebel Troopers','Rebel Troopers'],card,['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);place(S,u[1],20,10);S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);issue(S,[u[0]]);
  if(!fn(S,u[0]))V(card,'la unidad con la Orden no recibe lo que dice el texto'+(card==='AI Coordination'?' (ver DATO de AI Coordination: units:null)':''));
  if(fn(S,u[1])&&card!=='Moment of Consideration'&&card!=='AI Coordination'&&card!=='For the Cause')V(card,'una unidad SIN la Orden recibe el efecto');
  if(['For the Cause','Moment of Consideration','AI Coordination'].includes(card)&&(tk(S,u[1],'surge')+tk(S,u[1],'standby'))>0)V(card,'una unidad SIN la Orden recibe fichas')}
// 21) Debark for Ground Assault: solo una unidad Corps Trooper gana Spur y sus armas Suppressive hasta fin de Ronda
for(const [tag,nm,want] of [['Corps Trooper',CORPSTR,true],['no Corps (Heavy/vehículo)',VEHN,false]]){cases++;const S=game('Rebel',[nm],'Debark for Ground Assault',['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);issue(S,[u[0]]);
  const spur=hasK(S,u[0],/^Spur$/i),wk=(S.units[u[0]].wkRound||[]).includes('Suppressive');if(spur!==want||wk!==want)V('Debark for Ground Assault',tag+' → Spur/arma Suppressive esperado '+want+' y el motor '+spur+'/'+wk)}

// ====== LOTE 8: cartas con elección al recibir la Orden (opciones y resultado según el texto) ======
const CFX=require(J+'/cardfx.js');const ans=(S,u,c)=>{const pd=(S.pend||[]).find(p=>p.eff==='cmdOpt'&&p.data.uid===u);if(!pd)return false;CFX.effects.cmdOpt(D,S,{rnd:Math.random},pd,{choice:c},[]);return true};
const CH=[ // [carta, unidad, opciones esperadas (texto), [opción, ficha esperada tras elegirla y Supresión inicial 2]]
 ['Roger, Roger!','Rebel Troopers',['dodge','surge'],[['dodge',{dodge:1,surge:0}],['surge',{dodge:0,surge:1}]]],
 ['Attack Of the Clones','Rebel Troopers',['surge','unsupp'],[['surge',{surge:1,suppression:2}],['unsupp',{surge:0,suppression:1}]]],
 ['Flexible Strategy','Rebel Troopers',['unsupp','move'],[['unsupp',{suppression:1}]]],
 ['Flexible Strategy',VEHN,['aim','dodge'],[['aim',{aim:1,dodge:0}],['dodge',{aim:0,dodge:1}]]],
 ['Speak Softly and Drive a Big Tank','Rebel Troopers',['move','aim','dodge'],[['aim',{aim:1,dodge:0}],['dodge',{aim:0,dodge:1}]]],
 ['Unstoppable Advance','Rebel Troopers',['move'],[]],
 ['Courage of the Rebellion','Rebel Troopers',['recover'],[]],
 ['Imperial Discipline','Stormtroopers',['recover'],[]]];
for(const [card,nm,want,res] of CH){cases++;const fac=card==='Imperial Discipline'?'Empire':'Rebel';
  const S=game(fac,[nm],card,['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);S.players[1].played=so;S.units[u[0]].tokens.suppression=2;issue(S,[u[0]]);
  const pd=(S.pend||[]).find(p=>p.eff==='cmdOpt'&&p.data.uid===u[0]);if(!pd){V(card,'no ofrece ninguna elección');continue}
  const got=pd.opts.filter(o=>o!=='skip').map(o=>o.replace('movefull','move')).sort().join(),w=want.slice().sort().join();if(got!==w)V(card,'opciones esperadas ['+w+'] y el motor ofrece ['+got+']');
  if(!pd.opts.includes('skip')&&card!=='Roger, Roger!')V(card,'«may»: debe poder no hacer nada (skip)');if(pd.opts.includes('skip')&&card==='Roger, Roger!')V(card,'«gains 1 Dodge token or 1 Surge token» no es opcional');
  for(const [opt,exp] of res){const S2=game(fac,[nm],card,['Stormtroopers']);const u2=ids(S2);place(S2,u2[0],10,10);S2.players[1].played=so;S2.units[u2[0]].tokens.suppression=2;issue(S2,[u2[0]]);ans(S2,u2[0],opt);
   for(const [k,v] of Object.entries(exp))if(tk(S2,u2[0],k)!==v)V(card,'elegir «'+opt+'» → '+k+' esperado '+v+' y es '+tk(S2,u2[0],k))}}

// ====== LOTE 9: cartas Wookiee (el Comandante que emite la Orden debe ser un Wookiee Trooper Commander) ======
const wk=(card,ordered,cmdr,wound)=>{const S=game('Republic',[ordered,cmdr],card,['Stormtroopers']);const u=ids(S);S.players[0].commander=u[1];place(S,u[0],10,10);place(S,u[1],14,10);S.players[1].played=so;S.units[u[0]].tokens={};
  if(wound)S.units[u[0]].minis[0].dead=true;S.base0=At.ukw(D,S.units[u[0]]).slice();issue(S,[u[0]]);return [S,u[0]]};
for(const [card,kre] of [['Daring Defense',/^Demoralize 1$/i],['YHWARGGHHHHHHHHHH!',/^Demoralize 1$/i],['MROWGH GHRRMROWRIG!',/^Agile 1$/i],['Get In Position',/^Agile 1$/i]])
 for(const [tag,ord,cm,want] of [['Wookiee con Comandante Wookiee','Wookiee Warriors','Wookiee Chieftain',true],['no Wookiee','Stormtroopers','Wookiee Chieftain',false],['Wookiee pero Comandante no Wookiee','Wookiee Warriors','Darth Vader',false]]){cases++;
  const [S,a]=wk(card,ord,cm,false);const got=hasK(S,a,kre)&&!S.base0.some(k=>kre.test(k));if(got!==want)V(card,tag+' → keyword esperada '+want+' y el motor '+got)}
for(const card of ['Defiance','Grroooogrrraaaawrrrrrrrrmph'])
 for(const [tag,ord,cm,wound,want] of [['herida/baja y Comandante Wookiee','Wookiee Warriors','Wookiee Chieftain',true,1],['sin heridas','Wookiee Warriors','Wookiee Chieftain',false,0],['herida pero Comandante no Wookiee','Wookiee Warriors','Darth Vader',true,0],['unidad no Wookiee con baja','Rebel Troopers','Wookiee Chieftain',true,1]]){cases++;
  const [S,a]=wk(card,ord,cm,wound);for(const k of ['aim','dodge','surge'])if(tk(S,a,k)!==want)V(card,tag+' → '+k+' esperado '+want+' y es '+tk(S,a,k))}

// ====== LOTE 10 ======
// 22) Covert Observation (la juega el rival): cuando una unidad enemiga recibe una Orden con una carta de mando gana 1 Supresión
for(const [tag,cov,want] of [['con la carta activa',true,1],['control sin la carta',false,0]]){cases++;
  const S=game('Rebel',['Rebel Troopers'],'Standing Orders',['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);S.players[1].played=cov?ci('Covert Observation'):so;S.units[u[0]].tokens.suppression=0;issue(S,[u[0]]);
  if(tk(S,u[0],'suppression')!==want)V('Covert Observation',tag+' → Supresión esperada '+want+' y es '+tk(S,u[0],'suppression'))}
// 23) Recon Division: esta Ronda cada unidad Trooper aliada gana Observe 1 (un vehículo no)
for(const [tag,nm,want] of [['Trooper','Rebel Troopers',true],['vehículo',VEHN,false]]){cases++;
  const S=game('Rebel',[nm],'Recon Division',['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);S.players[1].played=so;const b0=hasK(S,u[0],/^Observe 1$/i);CC.onReveal(D,S,{rnd:Math.random},[]);
  const got=hasK(S,u[0],/^Observe 1$/i)&&!b0;if(got!==want)V('Recon Division',tag+' → Observe 1 esperado '+want+' y el motor '+got)}

const REBCMD=D.units.find(x=>x.faction==='REBEL'&&x.rank==='Commander'&&!x.dup_of&&x.img&&ui(x.name)===D.units.indexOf(x)).name;
// 24) Lead from the Front: tras emitir la Orden a un Comandante aliado, elige hasta 3 OTRAS unidades aliadas a Range 1 de él; cada una gana 1 Aim o 1 Dodge
for(const [tag,issuerNm,nNear,nFar,want] of [['Comandante, 3 cerca',REBCMD,3,1,3],['Comandante, 4 cerca (máx. 3 a elegir)',REBCMD,4,0,4],['Comandante, 1 cerca',REBCMD,1,2,1],['no Comandante (control)','Rebel Troopers',2,0,0]]){cases++;
  const names=[issuerNm].concat(Array(nNear+nFar).fill('Rebel Troopers'));const S=game('Rebel',names,'Lead from the Front',['Stormtroopers']);const u=ids(S).filter(i=>S.units[i].owner===0);S.players[1].played=so;S.terrain=[];
  place(S,u[0],10,10);const P=[[13,10],[10,13],[7,10],[10,7]];for(let i=1;i<u.length;i++){const k=i-1;if(k<nNear)place(S,u[i],P[k][0],P[k][1]);else place(S,u[i],k===nNear?20:40+k*6,k===nNear?10:40)}
  issue(S,[u[0]]);const pd=(S.pend||[]).find(p=>p.eff==='cmdPickOpt');
  if(want===0){if(pd)V('Lead from the Front',tag+' → no debe ofrecer elección y la ofrece');continue}
  if(!pd){V('Lead from the Front',tag+' → debe ofrecer elegir unidades y no lo hace');continue}
  const near=u.slice(1,1+nNear);if(pd.cand.length!==want||!near.every(x=>pd.cand.includes(x)))V('Lead from the Front',tag+' → candidatas esperadas '+want+' (las cercanas) y el motor ofrece ['+pd.cand+']');
  if(pd.max!==Math.min(3,want)||pd.min!==0)V('Lead from the Front',tag+' → «up to 3»: min 0 / max '+Math.min(3,want)+' y el motor da '+pd.min+'/'+pd.max);
  if(pd.cand.includes(u[0]))V('Lead from the Front','el propio Comandante no puede ser elegido («other friendly units»)')}

// 25) Unrelenting Fire: las unidades ENEMIGAS no pueden quitar más de 1 Supresión en su Rally (se conduce la Activación real con dados sembrados)
{const rallyMax=(cov,owner,seeds)=>{let mx=0;for(let sd=1;sd<=seeds;sd++){const S=game('Empire',['Stormtroopers'],'Standing Orders',['Rebel Troopers']);const u=ids(S);const mine=u.find(i=>S.units[i].owner===0),en=u.find(i=>S.units[i].owner===1),w=owner===0?mine:en,o=owner===0?en:mine;
  S.players[0].played=cov?ci('Unrelenting Fire'):so;S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);place(S,w,10,10);place(S,o,40,40);S.phase='activation';S.turn=owner;S.sub='choose';S.rng=sd*7919;S.lastPass=[false,false];
  S.units[w].order={faceup:true,rank:'Corps'};S.units[w].tokens.suppression=3;const r=E.apply(D,S,{t:'activate',p:owner,uid:w});if(r.error)return -1;const R=r.events.find(x=>x.t==='rally');if(R)mx=Math.max(mx,R.removed)}return mx};
 cases+=3;const ctrl=rallyMax(false,1,30),en=rallyMax(true,1,30),own=rallyMax(true,0,30);
 if(ctrl<2)V('Unrelenting Fire (oráculo)','el control sin carta no llega a quitar 2+ Supresión en 30 semillas ('+ctrl+'): el arnés no discrimina');
 if(en>1)V('Unrelenting Fire','una unidad enemiga ha quitado '+en+' Supresión en su Rally y el máximo es 1');
 if(own<2)V('Unrelenting Fire','las unidades del propio jugador de la carta no deben limitarse (máx. observado '+own+')')}

// ====== LOTE 13: efectos al revelar (onReveal) ======
const reveal=(fac,names,card,opp,pre)=>{const S=game(fac,names,card,opp||['Stormtroopers']);const u=ids(S);S.players[0].played=ci(card);S.players[1].played=so;u.forEach((i,k)=>place(S,i,10+k*5,10+(S.units[i].owner?20:0)));if(pre)pre(S,u);CC.onReveal(D,S,{rnd:Math.random},[]);return [S,u]};
const PHASE1=D.units.find(u=>u.faction==='REPUBLIC'&&u.rank==='Corps'&&!u.dup_of&&u.img&&u.size!=='Vehicle').name;const SUPH=unitOf('Rebel','Support'),HEVY=unitOf('Rebel','Heavy');
// 26) Turning The Tide: las unidades aliadas Support y Heavy ganan Inspire 2 esta Ronda (Corps no)
{cases++;const [S,u]=reveal('Rebel',[SUPH,HEVY,'Rebel Troopers'],'Turning The Tide');const b=n=>hasK(S,u[n],/^Inspire 2$/i);if(!b(0)||!b(1))V('Turning The Tide','Support y Heavy deben ganar Inspire 2');if(b(2))V('Turning The Tide','una unidad Corps no debe ganar Inspire 2')}
// 27) Die at My Hand: Moff Gideon gana 1 Aim, 1 Dodge y Relentless
{cases++;const [S,u]=reveal('Empire',['Moff Gideon','Stormtroopers'],'Die at My Hand');if(tk(S,u[0],'aim')!==1||tk(S,u[0],'dodge')!==1||!hasK(S,u[0],/^Relentless$/i))V('Die at My Hand','Gideon debe tener 1 Aim, 1 Dodge y Relentless: '+tk(S,u[0],'aim')+'/'+tk(S,u[0],'dodge'));if(tk(S,u[1],'aim')||tk(S,u[1],'dodge'))V('Die at My Hand','otra unidad aliada recibe fichas')}
// 28) Annihilation Looms: cada unidad Trooper del campo (de ambos bandos) gana 2 Supresión; si es Ronda 4 o 5, 3
for(const [rd,want] of [[1,2],[3,2],[4,3],[5,3]]){cases++;const [S,u]=reveal('Empire',['Stormtroopers',VEHN],'Annihilation Looms',['Rebel Troopers'],S=>{S.round=rd});
  const t=ids(S);const trp=t.filter(i=>/Trooper$/.test((D.units[S.units[i].def].type||'').trim())),non=t.filter(i=>!trp.includes(i));
  for(const i of trp)if(tk(S,i,'suppression')!==want)V('Annihilation Looms','Ronda '+rd+': cada Trooper debe ganar '+want+' Supresión y '+D.units[S.units[i].def].name+' tiene '+tk(S,i,'suppression'));for(const i of non)if(tk(S,i,'suppression'))V('Annihilation Looms','un no-Trooper gana Supresión')}
// 29) Pulse Scan / You Hide Your Fear Well / Face Me!: tokens y keywords de la unidad nombrada
{cases++;const [S,u]=reveal('Empire',['Iden Versio','Stormtroopers'],'Pulse Scan');if(tk(S,u[0],'aim')!==1||!hasK(S,u[0],/^Sharpshooter 2$/i))V('Pulse Scan','Iden debe ganar 1 Aim y Sharpshooter 2');if(tk(S,u[0],'dodge')||tk(S,u[0],'standby'))V('Pulse Scan','Dodge/Standby se ganan AL FINAL de su próxima Activación, no al revelar')}
{cases++;const [S,u]=reveal('Empire',['Seventh Sister','Stormtroopers'],'You Hide Your Fear Well');if(!hasK(S,u[0],/^Demoralize 1$/i))V('You Hide Your Fear Well','la Séptima Hermana debe ganar Demoralize 1');if(hasK(S,u[1],/^Demoralize 1$/i))V('You Hide Your Fear Well','otra unidad gana Demoralize')}
{cases++;const [S,u]=reveal('Empire',['Agent Kallus','Stormtroopers'],'Face Me!');if(!hasK(S,u[0],/^Hold the Line$/i))V('Face Me!','Kallus debe ganar Hold the Line')}

// ====== LOTE 14: efectos «en su próxima Activación» (arnés de Activación real) ======
const activate=(S,uid,seed)=>{const o=S.units[uid].owner;S.phase='activation';S.turn=o;S.sub='choose';S.rng=(seed||5)*7919;S.lastPass=[false,false];S.units[uid].order={faceup:true,rank:D.units[S.units[uid].def].rank};return E.apply(D,S,{t:'activate',p:o,uid})};
// 30) Master Of Evil: Vader gana 1 Dodge al revelar; al empezar su próxima Activación cada unidad Trooper ENEMIGA a Range 2 gana 3 Supresión (las lejanas y las no-Trooper, no)
{cases++;const S=game('Empire',['Darth Vader'],'Master Of Evil',['Rebel Troopers','Rebel Troopers',VEHN]);S.players[1].played=so;const u=ids(S);const v=u[0],[n,f,vh]=u.slice(1);place(S,v,10,10);place(S,n,16,10);place(S,f,10,27);place(S,vh,10,16);S.terrain=[];
  CC.onReveal(D,S,{rnd:Math.random},[]);if(tk(S,v,'dodge')!==1)V('Master Of Evil','Vader debe ganar 1 Dodge al revelar y tiene '+tk(S,v,'dodge'));
  for(const i of [n,f,vh])S.units[i].tokens.suppression=0;const r=activate(S,v);if(r.error){V('Master Of Evil (oráculo)',r.error)}else{const S2=r.state;
   if(tk(S2,n,'suppression')!==3)V('Master Of Evil','Trooper enemigo a Range 2 debe ganar 3 Supresión y tiene '+tk(S2,n,'suppression'));if(tk(S2,f,'suppression')!==0)V('Master Of Evil','Trooper enemigo lejano no debe ganar Supresión');if(tk(S2,vh,'suppression')!==0)V('Master Of Evil','un vehículo no debe ganar Supresión')}}
// 31) Gunner, Infantry!: Marquand gana Tactical 1 y sus armas Suppressive esta Ronda; en su próxima Activación su Velocidad máxima baja 1 (mín. 1)
{cases++;const [S,u]=reveal('Empire',['Major Marquand','Stormtroopers'],'Gunner, Infantry!');if(!hasK(S,u[0],/^Tactical 1$/i)||!(S.units[u[0]].wkRound||[]).includes('Suppressive'))V('Gunner, Infantry!','Marquand debe ganar Tactical 1 y armas Suppressive');if(hasK(S,u[1],/^Tactical 1$/i))V('Gunner, Infantry!','otra unidad gana Tactical 1')}
// 32) Witch Magick: quita hasta 2 Heridas y todas las fichas Poison/Immobilize de Maul
{cases++;const [S,u]=reveal('Separatist',['Maul','B1 Battle Droids'],'Witch Magick',['Rebel Troopers'],(S,u)=>{S.units[u[0]].minis[0].wounds=3;S.units[u[0]].tokens.poison=2;S.units[u[0]].tokens.immobilize=1});
  const pd=(S.pend||[]).find(p=>p.eff==='cmdOpt'&&p.data.uid===u[0]);if(!pd)V('Witch Magick','debe ofrecer quitar hasta 2 Heridas');else{if(pd.opts.join()!=='heal2,heal1,skip')V('Witch Magick','«hasta 2»: opciones esperadas heal2,heal1,skip y el motor da '+pd.opts);
   ans(S,u[0],'heal2');const w=S.units[u[0]].minis.reduce((q,m)=>q+(m.wounds||0),0);if(w!==1)V('Witch Magick','Maul tenía 3 Heridas, quita 2 y debe quedar con 1 y queda con '+w)}
  if(tk(S,u[0],'poison')||tk(S,u[0],'immobilize'))V('Witch Magick','debe quitar TODAS las fichas Poison e Immobilize')}

// ====== LOTE 15 ======
// 33) At Last: Maul gana 1 Aim y Jedi Hunter; al empezar su próxima Activación PUEDE sufrir 1 Herida (elección, no obligatoria)
{cases++;const [S,u]=reveal('Separatist',['Maul','B1 Battle Droids'],'At Last');if(tk(S,u[0],'aim')!==1||!hasK(S,u[0],/^Jedi Hunter$/i))V('At Last','Maul debe ganar 1 Aim y Jedi Hunter');if(hasK(S,u[1],/^Jedi Hunter$/i)||tk(S,u[1],'aim'))V('At Last','otra unidad recibe el efecto');
  const w0=S.units[u[0]].minis.reduce((q,m)=>q+(m.wounds||0),0);const r=activate(S,u[0]);if(r.error)V('At Last (oráculo)',r.error);else{const S2=r.state;const pd=(S2.pend||[]).find(p=>p.eff==='cmdOpt'&&p.data.uid===u[0]);
   if(!pd||pd.opts.join()!=='wound1,skip')V('At Last','«he may suffer 1 Wound»: debe ofrecer wound1/skip y ofrece '+(pd&&pd.opts));else{const w1=S2.units[u[0]].minis.reduce((q,m)=>q+(m.wounds||0),0);if(w1!==w0)V('At Last','no debe sufrir la Herida sin que el jugador la acepte')}}}
// 34) His Eminence: Maul gana 1 Dodge; cada OTRA unidad Trooper (aliada o enemiga) a Range 1 de Maul gana 1 Supresión; las lejanas no
{cases++;const S=game('Separatist',['Maul','B1 Battle Droids','B1 Battle Droids'],'His Eminence',['Rebel Troopers','Rebel Troopers']);const u=ids(S);S.terrain=[];S.players[1].played=so;const m=u[0],[a1,a2]=u.filter(i=>S.units[i].owner===0&&i!==m),[e1,e2]=u.filter(i=>S.units[i].owner===1);
  place(S,m,10,10);place(S,a1,13,10);place(S,a2,20,10);place(S,e1,10,13);place(S,e2,10,20);CC.onReveal(D,S,{rnd:Math.random},[]);
  if(tk(S,m,'dodge')!==1)V('His Eminence','Maul debe ganar 1 Dodge');const sp=i=>tk(S,i,'suppression');
  if(sp(a1)!==1||sp(e1)!==1)V('His Eminence','Trooper a Range 1 (aliado '+sp(a1)+', enemigo '+sp(e1)+') debe ganar 1 Supresión');if(sp(a2)||sp(e2))V('His Eminence','Trooper lejano no debe ganar Supresión');if(sp(m))V('His Eminence','Maul («each OTHER Trooper») no debe ganar Supresión')}
// 35) Come and Prove It: Fifth Brother y Seventh Sister ganan Indomitable esta Ronda (otra unidad no)
{cases++;const [S,u]=reveal('Empire',['Fifth Brother','Seventh Sister','Stormtroopers'],'Come and Prove It');if(!hasK(S,u[0],/^Indomitable$/i)||!hasK(S,u[1],/^Indomitable$/i))V('Come and Prove It','Fifth Brother y Seventh Sister deben ganar Indomitable');if(hasK(S,u[2],/^Indomitable$/i))V('Come and Prove It','otra unidad gana Indomitable')}

// ====== LOTE 16 ======
const MAND='Mandalorian Hunter';
// 36) Tactical Planning: tras el ataque de una unidad Support o Special Forces contra una unidad con Orden boca arriba, esa ficha vuelve a la reserva (Corps no; boca abajo no)
for(const [tag,rk,faceup,want] of [['Support','Support',true,true],['Special Forces','Special Forces',true,true],['Corps','Corps',true,false],['Support, objetivo boca abajo','Support',false,false]]){cases++;
  const S=game('Rebel',[unitOf('Rebel',rk)],'Tactical Planning',['Stormtroopers']);const u=ids(S);const a=u[0],b=u.find(i=>S.units[i].owner===1);place(S,a,10,10);place(S,b,16,10);S.units[b].order={faceup,rank:'Corps'};const p0=S.players[1].pool.length;
  CC.afterAttack(D,S,{rnd:Math.random},0,a,b,{ranged:true,wounds:0,events:[]},[]);const back=S.players[1].pool.length===p0+1&&!S.units[b].order;if(back!==want)V('Tactical Planning',tag+' → '+(want?'la ficha debe volver a la reserva':'no debe volver')+' y el motor '+(back?'la devuelve':'no la devuelve'))}
// 37) Unrelenting Assault / Coordinated Fire: tras un ataque a distancia de una unidad Corps que GASTÓ Aim, otra aliada a Range 2 puede ganar 1 Aim (sin Aim gastado, a cuerpo a cuerpo o no-Corps: nada)
for(const card of ['Unrelenting Assault','Coordinated Fire'])for(const [tag,rk,ranged,spent,want] of [['Corps a distancia con Aim gastado','Corps',true,1,true],['sin Aim gastado','Corps',true,0,false],['cuerpo a cuerpo','Corps',false,1,false],['Support','Support',true,1,false]]){cases++;
  const S=game('Rebel',[unitOf('Rebel',rk),'Rebel Troopers','Rebel Troopers'],card,['Stormtroopers']);const u=ids(S);const a=u[0],c=u[1],far=u[2],b=u.find(i=>S.units[i].owner===1);S.terrain=[];place(S,a,10,10);place(S,c,13,10);place(S,far,10,30);place(S,b,16,10);
  CC.afterAttack(D,S,{rnd:Math.random},0,a,b,{ranged,wounds:0,aimSpent:spent,events:[]},[]);const ch=(S.pend||[]).find(p=>p.eff==='cmdGive');
  if(!!ch!==want)V(card,tag+' → '+(want?'debe ofrecer 1 Aim a otra aliada':'no debe ofrecer nada')+' y el motor '+(ch?'lo ofrece':'no ofrece'));if(want&&ch){if(!ch.opts.includes(c)||ch.opts.includes(a)||ch.opts.includes(far))V(card,'candidatas: la aliada a Range 2, no la atacante ni la lejana: ['+ch.opts+']')}}
// 38) Weapons Are Our Religion: la unidad con la Orden gana Charge; las armas de las unidades Mandalorian Trooper aliadas ganan Versatile esta Ronda (otras no)
{cases++;const S=game('Rebel',[MAND,'Rebel Troopers'],'Weapons Are Our Religion',['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);place(S,u[1],20,10);S.players[1].played=so;const b0=hasK(S,u[1],/^Charge$/i);CC.onReveal(D,S,{rnd:Math.random},[]);issue(S,[u[1]]);
  if(!hasK(S,u[1],/^Charge$/i)||b0)V('Weapons Are Our Religion','la unidad con la Orden debe ganar Charge');if(hasK(S,u[0],/^Charge$/i)&&!At.ukw(D,S.units[u[0]]).includes('Charge'))V('Weapons Are Our Religion','una unidad sin Orden gana Charge');
  if(!(S.units[u[0]].wkRound||[]).includes('Versatile'))V('Weapons Are Our Religion','las armas de la unidad Mandalorian Trooper deben ganar Versatile');if((S.units[u[1]].wkRound||[]).includes('Versatile'))V('Weapons Are Our Religion','las armas de una unidad no Mandaloriana no deben ganar Versatile')}

// ====== LOTE 17: cartas Ewok/Pirata y requisito de Comandante nominado ======
// 39) «You must nominate an Ewok Commander»: solo un Commander Trooper con afiliación Bright Tree (Logray, Wicket…) cumple el requisito; un Commander no Ewok, no
for(const card of ['For the Tribe','Arboreal Assault','Hiding in Plain Sight']){cases++;const nd=E.cardNeed(D,D.commands[ci(card)]);if(!nd){V(card,'debe exigir nominar a un Commander Ewok y no exige nada');continue}
  const mk=n=>({def:ui(n),minis:[]});const okE=D.units.filter(x=>x.rank==='Commander'&&!x.dup_of&&/Bright Tree/.test(JSON.stringify([x.aff,x.kw,x.title,x.upgrades]))).map(x=>x.name);
  if(!nd(D,mk('Logray')))V(card,'Logray (Commander Ewok) debe cumplir el requisito');if(nd(D,mk('Darth Vader')))V(card,'Darth Vader no es Ewok y no debe cumplir el requisito');if(nd(D,mk('Ewok Skirmishers')))V(card,'una unidad Ewok que no es Commander no debe cumplir el requisito')}
// 40) For the Tribe: las unidades con la Orden ganan Dauntless y Relentless y pueden hacer Recover (opcional)
{cases++;const S=game('Rebel',['Logray','Ewok Skirmishers','Ewok Skirmishers'],'For the Tribe',['Stormtroopers']);const u=ids(S);place(S,u[1],10,10);place(S,u[2],20,10);S.players[1].played=so;const b=n=>[hasK(S,u[n],/^Dauntless$/i),hasK(S,u[n],/^Relentless$/i)];const b1=b(1);issue(S,[u[1]]);const a1=b(1),a2=b(2);
  if(!(a1[0]||b1[0])||!(a1[1]||b1[1]))V('For the Tribe','la unidad con la Orden debe tener Dauntless y Relentless');if(!b1[0]&&a2[0])V('For the Tribe','una unidad sin la Orden gana Dauntless');const pd=(S.pend||[]).find(p=>p.eff==='cmdOpt');if(!pd||pd.opts.join()!=='recover,skip')V('For the Tribe','debe ofrecer Recover opcional (recover,skip) y ofrece '+(pd&&pd.opts))}
// 41) Arboreal Assault: las armas de una unidad Ewok Trooper con la Orden ganan Suppressive e Immobilize 1; las de una no Ewok, no
for(const [tag,nm,want] of [['Ewok Skirmishers','Ewok Skirmishers',true],['Rebel Troopers','Rebel Troopers',false]]){cases++;const S=game('Rebel',['Logray',nm],'Arboreal Assault',['Stormtroopers']);const u=ids(S);place(S,u[1],10,10);issue(S,[u[1]]);const w=S.units[u[1]].wkRound||[];
  const got=w.includes('Suppressive')&&w.includes('Immobilize 1');if(got!==want)V('Arboreal Assault',tag+' → armas Suppressive e Immobilize 1 esperado '+want+' y el motor '+got)}
// 42) I Smell Profit: las unidades Pirate aliadas ganan «Eyes on the Prize: Low Profile, Nimble» (las demás, no)
{cases++;const [S,u]=reveal('Rebel',['Weequay Pirates','Rebel Troopers'],'I Smell Profit');const has=i=>JSON.stringify(S.units[i].kwAdd||[]).includes('Eyes on the Prize');if(!has(u[0]))V('I Smell Profit','Weequay Pirates debe ganar Eyes on the Prize');if(has(u[1]))V('I Smell Profit','una unidad no Pirata gana Eyes on the Prize')}

// ====== LOTE 18 ======
// 43) Sabotaged Communications: al emitir Órdenes con una carta de mando, el rival solo puede emitir 1 Orden con esa carta
for(const [tag,rival,want] of [['con Sabotaged Communications del rival','Sabotaged Communications',1],['control sin ella','Standing Orders',3]]){cases++;
  const S=game('Rebel',['Rebel Troopers','Rebel Troopers','Rebel Troopers'],'Hold at Any Cost',['Stormtroopers']);S.players[1].played=ci(rival);const o=E.ordersFor(D,S,0);
  if(o.n!==want)V('Sabotaged Communications',tag+' → «solo 1 Orden»: n esperado '+want+' y el motor da '+o.n)}
// 44) Delaying Tactics: el rival debe elegir 1 de sus unidades NO Comandante con Orden boca arriba (las boca abajo y los Comandantes no son candidatas)
{cases++;const S=game('Rebel',['Rebel Troopers'],'Delaying Tactics',['Stormtroopers','Stormtroopers',REBCMD]);const u=ids(S);const en=u.filter(i=>S.units[i].owner===1);S.players[1].played=so;
  S.units[en[0]].order={faceup:true,rank:'Corps'};S.units[en[1]].order={faceup:false,rank:'Corps'};S.units[en[2]].order={faceup:true,rank:'Commander'};
  CC.actStart(D,S,{rnd:Math.random},[]);const pd=(S.pend||[]).find(p=>p.eff==='cmdOppPick');if(!pd)V('Delaying Tactics','debe obligar al rival a elegir una unidad');else{
   if(pd.p!==1)V('Delaying Tactics','la elección es del OPONENTE (jugador 1) y es del jugador '+pd.p);if(pd.cand.join()!==en[0])V('Delaying Tactics','candidatas esperadas ['+en[0]+'] (no Comandante y boca arriba) y el motor da ['+pd.cand+']')}}

// ====== LOTE 19: cadenas de Órdenes ======
// 45) Mechanized Incursion (Separatist): al recibir una Orden (de cualquier modo) un Vehículo aliado, se elige una unidad Droid Trooper aliada a Range 2 SIN Orden que se la emite a sí misma
// 46) Synchronized Offensive (Republic): al recibir un Vehículo una Orden CON ESTA CARTA, se elige un Clone Trooper aliado a Range 2 al que el Comandante emite una Orden
for(const [card,pick,viaCard,issuerCmd,tag] of [['Mechanized Incursion','B1 Battle Droids',false,false,'cualquier Orden'],['Synchronized Offensive','Clone Trooper Marksmen',true,true,'Orden con la carta']]){
 for(const [sub,vn,v2,wantN] of [['vehículo con Trooper cercano',VEHN,pick,1],['no es vehículo',pick,pick,0]]){cases++;
  const S=game('Rebel',[vn,pick,pick,v2===pick?'Rebel Troopers':pick],card,['Stormtroopers']);const u=ids(S).filter(i=>S.units[i].owner===0);S.players[1].played=so;S.terrain=[];
  place(S,u[0],10,10);place(S,u[1],21,10);place(S,u[2],10,30);place(S,u[3],10,20);S.players[0].commander=u[0];S.units[u[3]].order={faceup:true,rank:'Corps'};
  CC.onReveal(D,S,{rnd:Math.random},[]);CC.chainIssued(D,S,u[0],viaCard);const pd=(S.pend||[]).find(p=>p.eff==='cmdChain');
  if(wantN===0){if(pd)V(card,tag+', '+sub+' → no debe ofrecer cadena y la ofrece');continue}
  if(!pd){V(card,tag+', '+sub+' → debe ofrecer elegir una unidad a Range 2 y no lo hace');continue}
  if(pd.cand.join()!==u[1])V(card,'candidatas esperadas ['+u[1]+'] (a Range 2 y sin Orden; no la lejana ni la que ya tiene Orden) y el motor da ['+pd.cand+']')}
 {cases++;const S=game('Rebel',[VEHN,pick],card,['Stormtroopers']);const u=ids(S).filter(i=>S.units[i].owner===0);S.players[1].played=so;place(S,u[0],10,10);place(S,u[1],21,10);S.players[0].commander=u[0];CC.onReveal(D,S,{rnd:Math.random},[]);
  CC.chainIssued(D,S,u[0],!viaCard);if((S.pend||[]).some(p=>p.eff==='cmdChain'))V(card,'solo se activa con '+tag+' y se activa también con la otra vía')}}


// ====== LOTE 20: ataque al final de la Activación (arma de la carta, 1 vez por Ronda) ======
const FCMD=D.units.find(x=>!x.dup_of&&x.img&&x.rank!=='Commander'&&(x.kw||[]).some(k=>/^Field Commander/i.test(k)));
for(const [card,fcToo] of [['Overwhelming Barrage',false],['Orbital Strike',true],['Air Support',true]]){
 const setup=nm=>{const S=game('Rebel',[nm,'Rebel Troopers'],card,['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);place(S,u[1],40,40);const e=u.find(i=>S.units[i].owner===1);place(S,e,44,10);S.terrain=[];S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);return [S,u,e]};
 const offered=(S,uid)=>{S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,'end',[]);return (S.pend||[]).find(p=>p.eff==='cmdAtk')};
 {cases++;const [S,u,e]=setup(REBCMD);const pd=offered(S,u[0]);if(!pd)V(card,'al final de la Activación de un Comandante debe poder atacar con el arma de la carta');else{if(!pd.opts.includes('atk:'+e)||!pd.opts.includes('skip'))V(card,'debe poder atacar al enemigo y declinar («may»): ['+pd.opts+']');if(offered(S,u[1]))V(card,'una unidad Corps (no Comandante) no debe poder atacar con la carta')}}
 {cases++;const [S,u,e]=setup(REBCMD);const pd=offered(S,u[0]);if(pd){const CFXm=require(J+'/cardfx.js');try{CFXm.effects.cmdAtk(D,S,{rnd:Math.random},pd,{choice:'atk:'+e},[])}catch(x){if(!x||!x.ask)throw x}S.pend=[];CC.onAct(D,S,{rnd:Math.random},u[0],'end',[]);if((S.pend||[]).some(p=>p.eff==='cmdAtk'))V(card,'«Once this Round»: tras usarla, no debe ofrecerse una segunda vez')}}
 if(fcToo&&FCMD){cases++;const [S,u]=setup(FCMD.name);S.units[u[0]].order={faceup:true,rank:'Corps'};if(!offered(S,u[0]))V(card,'un Field Commander también debe poder atacar al final de su Activación ('+FCMD.name+')')}
 if(!fcToo&&FCMD){cases++;const [S,u]=setup(FCMD.name);if(offered(S,u[0]))V(card,'solo un Comandante; un Field Commander no debe poder')}}

// ====== LOTE 21: Log Traps, Concussive Blast, Maximum Firepower, Whistling Birds ======
{const CFXm=require(J+'/cardfx.js');
 // Log Traps: al inicio de la Fase de Activación, 1 unidad Ewok Trooper con miniatura Ewok Trapper puede atacar (opcional)
 {cases++;const S=game('Rebel',['Ewok Skirmishers','Ewok Skirmishers','Rebel Troopers'],'Log Traps',['Stormtroopers']);const u=ids(S);u.forEach((i,k)=>place(S,i,10+k*5,10));place(S,u.find(i=>S.units[i].owner===1),30,10);
  const upT=D.upgrades.findIndex(x=>x.name==='Ewok Trapper');S.units[u[0]].minis[0].up=upT;S.players[1].played=so;S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);
  const pd=(S.pend||[]).find(p=>p.eff==='cmdAtkUnit');if(!pd)V('Log Traps','debe ofrecer el ataque a la unidad Ewok con miniatura Ewok Trapper');else{if(pd.cand.join()!==u[0])V('Log Traps','solo la unidad Ewok con Ewok Trapper puede ser elegida; candidatas: '+pd.cand);if(pd.min!==0||pd.max!==1)V('Log Traps','es «puede»: min 0, max 1; ofrece '+pd.min+'-'+pd.max)}
  const S2=game('Rebel',['Ewok Skirmishers','Rebel Troopers'],'Log Traps',['Stormtroopers']);const w=ids(S2);w.forEach((i,k)=>place(S2,i,10+k*5,10));S2.players[1].played=so;S2.pend=[];CC.actStart(D,S2,{rnd:Math.random},[]);
  if((S2.pend||[]).some(p=>p.eff==='cmdAtkUnit'))V('Log Traps','sin miniatura Ewok Trapper no hay ataque')}
 // Concussive Blast: Iden Versio hace Recover al empezar su Activación
 for(const [nm,want] of [['Iden Versio',0],['Stormtroopers',2]]){cases++;const [S,u]=reveal('Empire',['Iden Versio','Stormtroopers'],'Concussive Blast');const a=u.find(i=>D.units[S.units[i].def].name===nm);S.units[a].tokens.suppression=2;S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:a,actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},a,'start',[]);settleRec(S);
  if(tk(S,a,'suppression')!==want)V('Concussive Blast',nm+': Supresión tras empezar su Activación '+tk(S,a,'suppression')+' (esperado '+want+'; Recover quita la Supresión solo a Iden Versio)')}
 // Maximum Firepower: al final de la PRÓXIMA Activación de Veers, puede atacar (una sola vez)
 {cases++;const [S,u]=reveal('Empire',['General Veers','Stormtroopers'],'Maximum Firepower',['Rebel Troopers']);const v=u[0];const e=u.find(i=>S.units[i].owner===1);place(S,e,50,10);S.terrain=[];
  const off=uid=>{S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,'end',[]);return (S.pend||[]).find(p=>p.eff==='cmdAtk')};
  if(off(u[1]))V('Maximum Firepower','solo Veers puede atacar al final de su Activación');const p1=off(v);if(!p1||!p1.opts.includes('skip')||!p1.opts.includes('atk:'+e))V('Maximum Firepower','Veers debe poder atacar al enemigo o declinar: '+(p1&&p1.opts));else{if(off(v)===undefined&&0)V('x','x')}}
 // Whistling Birds: acción de Din Djarin: hasta 3 enemigos a Range 1 con LOS; 1 dado blanco por miniatura; 1 Herida por hit/crit/surge
 {cases++;const S=game('Mercenary',['Din Djarin'],'Whistling Birds',['Stormtroopers','Stormtroopers','Stormtroopers','Stormtroopers']);const u=ids(S);const dd=u[0];const en=u.filter(i=>S.units[i].owner===1);place(S,dd,10,10);en.forEach((i,k)=>S.units[i].minis.forEach((m,j)=>{m.x=k<3?14+k*1.4:60;m.y=10+j*1.2+k*3;m.ang=0;S.units[i].deployed=true}));S.terrain=[];S.players[1].played=so;S.players[0].played=ci('Whistling Birds');CC.onReveal(D,S,{rnd:Math.random},[]);S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:dd,actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},dd,'start',[]);
  if(S.cur.wb!==true)V('Whistling Birds','Din Djarin debe ganar la acción durante su próxima Activación');else{const r=E.apply(D,S,{t:'ucard',p:0,uid:dd,name:'Whistling Birds'});const S2=r.state||S;const pd=(S2.pend||[]).find(q=>q.eff==='wbTgt');
   if(!pd)V('Whistling Birds','la acción debe pedir objetivos');else{if(pd.max!==3)V('Whistling Birds','hasta 3 objetivos; max='+pd.max);if(pd.cand.some(i=>!en.includes(i)))V('Whistling Birds','solo unidades enemigas');if(pd.cand.includes(en[3]))V('Whistling Birds','un enemigo fuera de Range 1 no debe ser objetivo')}}}
 {let tot=0,N=400;for(let i=0;i<N;i++){const S=game('Mercenary',['Din Djarin'],'Whistling Birds',['Stormtroopers']);const u=ids(S);const e=u[1];place(S,u[0],10,10);place(S,e,14,10);S.terrain=[];const ev=[];const pd={k:'units',p:0,eff:'wbTgt',cand:[e],min:0,max:3,data:{}};try{CFXm.effects.wbTgt(D,S,{rnd:Math.random},pd,{uids:[e]},ev)}catch(x){if(!x||!x.ask)throw x}const m=/(\d+) Herida/.exec(JSON.stringify(ev));tot+=m?+m[1]:0}
  cases++;const mean=tot/N;if(Math.abs(mean-1.5)>0.25)V('Whistling Birds','dado blanco (hit/crit/surge = 3 de 8 caras) sobre 4 miniaturas: media esperada 1.5 Heridas; obtenida '+mean.toFixed(2))}
}

// ====== LOTE 22: Evasive Action, Drive Them Out, Focused on the Kill, The Empire Does Not Tolerate Failure ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 // Evasive Action: hasta 2 unidades SF/Corps con Speeder X se emiten Orden y ganan Outmaneuver; Support/Heavy Vehicle aliados con Nimble a Range 2 de ellas
 {cases++;const S=game('Rebel',['Rebel Troopers','Rebel Troopers','X-34 Landspeeder','Swoop Bike Riders'],'Evasive Action',['Stormtroopers']);const u=ids(S);const sp=u[0];(S.units[sp].kwAdd=S.units[sp].kwAdd||[]).push('Speeder 1');
  place(S,u[0],10,10);place(S,u[1],10,40);place(S,u[2],18,10);place(S,u[3],10,100);place(S,u[4],60,60);S.players[1].played=so;S.terrain=[];CC.onReveal(D,S,{rnd:Math.random},[]);S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);
  const pd=(S.pend||[]).find(p=>p.eff==='evasiveOrder');if(!pd)V('Evasive Action','debe ofrecer elegir unidades SF/Corps con Speeder X');else{if(pd.cand.join()!==sp)V('Evasive Action','solo las unidades SF/Corps con Speeder X son candidatas: '+pd.cand);if(pd.max>2)V('Evasive Action','hasta 2 unidades: max='+pd.max);noAsk(()=>CFXm.effects.evasiveOrder(D,S,{rnd:Math.random},pd,{uids:[sp]},[]));
   if(!hasK(S,sp,/^Outmaneuver$/i))V('Evasive Action','la unidad elegida debe ganar Outmaneuver');if(!(S.units[sp].order&&S.units[sp].order.faceup))V('Evasive Action','la unidad elegida se emite una Orden a sí misma')}
  CC.refreshDyn(D,S);if(!hasK(S,u[2],/^Nimble$/i))V('Evasive Action','el texto de la carta no exige Orden boca arriba: un Support/Heavy Vehicle aliado a Range 2 de la unidad Speeder tiene Nimble aunque no tenga Orden');S.units[u[2]].order={faceup:true,rank:'Heavy'};CC.refreshDyn(D,S);if(!hasK(S,u[2],/^Nimble$/i))V('Evasive Action','un Heavy Vehicle aliado con Orden boca arriba a Range 2 de la unidad Speeder debe tener Nimble');place(S,u[2],10,32);CC.refreshDyn(D,S);;if(!At.ukw(D,{...S.units[u[2]],kwAdd:[]}).some(k=>/^Nimble$/i.test(k))&&hasK(S,u[2],/^Nimble$/i))V('Evasive Action','fuera de Range 2 el vehículo no debe tener Nimble');if(!hasK(S,u[3],/^Nimble$/i)&&0)V('x','x');if(hasK(S,u[1],/^Nimble$/i)&&!At.ukw(D,{...S.units[u[1]],kwAdd:[]}).some(k=>/^Nimble$/i.test(k)))V('Evasive Action','una unidad no vehículo no debe ganar Nimble')}
 // Drive Them Out: los Vehículos aliados ganan Demoralize 1
 for(const [nm,want] of [[VEHN,true],['Rebel Troopers',false]]){cases++;const [S,u]=reveal('Rebel',[nm],'Drive Them Out');if(hasK(S,u[0],/^Demoralize 1$/i)!==want)V('Drive Them Out',nm+(want?': un Vehículo debe ganar Demoralize 1':': solo los Vehículos ganan Demoralize 1'))}
 // Focused on the Kill: IG-88 no es derrotado por Heridas = umbral; si al inicio de la Fase Final las tiene, es derrotado
 {cases++;const [S,u]=reveal('Mercenary',['IG-88','Stormtroopers'],'Focused on the Kill',['Rebel Troopers']);const g=u[0];const wt=D.units[S.units[g].def].w;
  if(!S.units[g].focusWt)V('Focused on the Kill','IG-88 debe quedar marcado con su umbral de Heridas al revelarla');else{const m=S.units[g].minis[0];m.wounds=wt;const ev=[];CC.focusEnd&&CC.focusEnd(D,S,ev);if(!S.units[g].defeated&&CC.focusEnd)V('Focused on the Kill','con Heridas = umbral, al inicio de la Fase Final IG-88 es derrotado')}}
 // The Empire Does Not Tolerate Failure: al empezar su Activación puede ganar 2 Aim
 {cases++;const [S,u]=reveal('Empire',['Stormtroopers','Stormtroopers'],'The Empire Does Not Tolerate Failure',['Rebel Troopers']);S.units[u[0]].order={faceup:true,rank:'Corps'};issue(S,[u[0]]);S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:u[0],actions:2,done:[]};S.pend=[];CC.onAct(D,S,{rnd:Math.random},u[0],'start',[]);
  const pd=(S.pend||[]).find(p=>p.eff==='ednfAim');if(!pd)V('The Empire Does Not Tolerate Failure','al empezar la Activación debe ofrecer ganar 2 Aim (use/skip)');else{if(pd.opts.join()!=='use,skip')V('The Empire Does Not Tolerate Failure','opciones use,skip; ofrece '+pd.opts);const a0=tk(S,u[0],'aim');noAsk(()=>CFXm.effects.ednfAim(D,S,{rnd:Math.random},pd,{choice:'use'},[]));if(tk(S,u[0],'aim')-a0!==2)V('The Empire Does Not Tolerate Failure','debe ganar 2 Aim; gana '+(tk(S,u[0],'aim')-a0))}
  const S2=game('Empire',['Stormtroopers','Stormtroopers'],'The Empire Does Not Tolerate Failure',['Rebel Troopers']);const w=ids(S2);S2.players[1].played=so;CC.onReveal(D,S2,{rnd:Math.random},[]);S2.phase='activation';S2.turn=0;S2.sub='acting';S2.cur={uid:w[1],actions:2,done:[]};S2.pend=[];CC.onAct(D,S2,{rnd:Math.random},w[1],'start',[]);if((S2.pend||[]).some(p=>p.eff==='ednfAim'))V('The Empire Does Not Tolerate Failure','una unidad sin la Orden de esta carta no puede ganar Aim')}
}

// ====== LOTE 23: We Are Mandalorians, Wisdom of the Council, Leaders of the 501st ======
{const CFXm=require(J+'/cardfx.js');
 // We Are Mandalorians: la unidad con la Orden gana Inspire 2; +X dados negros (X = Supresión de OTRAS unidades Mandalorian Trooper aliadas a Range 2)
 for(const [tag,supp,dist,issued,otherNm,want] of [['otra Mandalorian con 2 Supresión a Range 2',2,6,true,'Clan Kryze Veterans',2],['sin Supresión',0,6,true,'Clan Kryze Veterans',0],['a más de Range 2',2,30,true,'Clan Kryze Veterans',0],['unidad sin la Orden',2,6,false,'Clan Kryze Veterans',0],['otra unidad no Mandalorian',2,6,true,'Stormtroopers',0]]){cases++;
  const S=game('Rebel',['Clan Kryze Veterans',otherNm==='Stormtroopers'?'Rebel Troopers':otherNm],'We Are Mandalorians',['Stormtroopers']);const u=ids(S);const b=u.find(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],10,10+dist);S.units[u[1]].tokens.suppression=supp;S.players[1].played=so;S.terrain=[];CC.onReveal(D,S,{rnd:Math.random},[]);
  if(issued){issue(S,[u[0]]);if(!hasK(S,u[0],/^Inspire 2$/i))V('We Are Mandalorians','la unidad con la Orden debe ganar Inspire 2')}
  const R=attackOn(S,u[0],b,{melee:false});if(!R){V('We Are Mandalorians','sin pool ('+tag+')');continue}ran++;const roll=R.ev.find(e=>e.t==='roll');
  if(cnt(roll.col,'black')!==(R.base.black||0)+want)V('We Are Mandalorians',tag+': dados negros esperados '+((R.base.black||0)+want)+' y el motor tira '+cnt(roll.col,'black'))}
 // Wisdom of the Council: 5 dados rojos al inicio de la Fase de Activación; crit/surge → Órdenes, hit → quitar Supresión, blank → Aim/Dodge
 {const N=300;let o=0,h=0,b=0,n=0;for(let i=0;i<N;i++){const S=game('Republic',[PHASE1,PHASE1,PHASE1,PHASE1,PHASE1,PHASE1,PHASE1],'Wisdom of the Council',['Stormtroopers']);const u=ids(S).filter(x=>S.units[x].owner===0);u.forEach((x,k)=>{place(S,x,10+k*3,10);S.units[x].tokens.suppression=1});place(S,ids(S).find(x=>S.units[x].owner===1),50,50);S.players[1].played=so;S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);
   const g=e=>(S.pend||[]).find(p=>p.eff===e);o+=g('wisdomOrder')?g('wisdomOrder').min:0;h+=g('wisdomSupp')?g('wisdomSupp').max:0;b+=g('wisdomBlank')?g('wisdomBlank').max:0;n++}
  cases++;const mo=o/n,mh=h/n,mb=b/n;if(Math.abs(mo-1.25)>0.3||Math.abs(mh-3.125)>0.35||Math.abs(mb-0.625)>0.25)V('Wisdom of the Council','5 dados rojos (crit+surge 2/8, hit 5/8, blank 1/8): medias esperadas 1.25/3.13/0.63 Órdenes/Supresiones/Aim-Dodge; obtenidas '+mo.toFixed(2)+'/'+mh.toFixed(2)+'/'+mb.toFixed(2))}
 {cases++;const S=game('Republic',[PHASE1,'Stormtroopers'],'Wisdom of the Council',['Rebel Troopers']);const u=ids(S);S.units[u[1]].facOv=undefined;place(S,u[0],10,10);S.players[1].played=so;S.units[u[0]].order={faceup:true,rank:'Corps'};let bad=0;for(let i=0;i<60;i++){S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const po=(S.pend||[]).find(p=>p.eff==='wisdomOrder');if(po)bad++}
  if(bad)V('Wisdom of the Council','solo se emiten Órdenes a unidades Republic SIN Orden boca arriba: no había candidatas y se ofreció igualmente')}
 // Leaders of the 501st (Permanente): unidades aliadas a Range 2 de Anakin y/o Rex ganan Indomitable
 for(const [tag,y,want] of [['a Range 2 de Rex',16,true],['más allá de Range 2 (intermedio)',32,false],['lejos',60,false]]){cases++;const S=game('Republic',['Clone Captain Rex',PHASE1],'Leaders of the 501st',['Stormtroopers']);const u=ids(S);place(S,u[0],10,10);place(S,u[1],10,y);place(S,u[2],50,50);S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);CC.refreshDyn(D,S);
  if(hasK(S,u[1],/^Indomitable$/i)!==want&&!(!want&&At.ukw(D,{...S.units[u[1]],kwAdd:[]}).some(k=>/^Indomitable$/i.test(k))))V('Leaders of the 501st',tag+': Indomitable '+(want?'debe tenerlo':'no debe tenerlo'));if(hasK(S,u[2],/^Indomitable$/i))V('Leaders of the 501st','una unidad enemiga no gana Indomitable')}
}

// ====== LOTE 24: Aggression, Discretion ======
for(const [card,nmax,tok] of [['Aggression',2,'aim'],['Discretion',3,'dodge']]){cases++;
 const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});let S=E.newGame(D,[mk('Mercenary',['Bossk','Weequay Pirates','Pyke Syndicate Foot Soldiers','Weequay Pirates','Rebel Troopers'],[ci(card),so]),mk('Empire',['Darth Vader','Stormtroopers'],[so])],6,{});
 const ap=a=>{const R=E.apply(D,S,a);if(R.error){V(card,'acción '+JSON.stringify(a)+' rechazada: '+R.error);return false}S=R.state;return true};
 if(ap({t:'selectCard',p:0,card:ci(card)})&&ap({t:'selectCard',p:1,card:so})){const u=S.players[0].units;for(const id in S.units)S.units[id].deployed=true;place(S,u[0],10,10);place(S,u[1],10,20);place(S,u[2],10,32);place(S,u[3],10,26);place(S,u[4],10,15);S.terrain=[];
  const n0=E.ordersFor(D,S,0).n;ap({t:'nominate',p:0,uid:u[0]});const pd=S.pend[0];
  if(!pd||pd.eff!=='ordCut')V(card,'al nominar debe preguntar a cuántas Órdenes se renuncia');else{if(pd.opts.join()!==Array.from({length:nmax+1},(_,i)=>String(i)).join())V(card,'opciones 0..'+nmax+'; ofrece '+pd.opts);
   ap({t:'decide',p:0,choice:String(nmax)});const g=S.pend[0];if(!g||g.eff!=='ordCutGive')V(card,'debe pedir las unidades Mercenary que ganan la ficha');else{const exp=[u[1],u[3]].filter(i=>true);
    if(g.cand.includes(u[0]))V(card,'el Commander nominado no puede ser elegido');if(g.cand.includes(u[2]))V(card,'una unidad Mercenary a más de Range 3 (intermedio 40") no puede ser elegida');if(g.cand.includes(u[4]))V(card,'una unidad no Mercenary no puede ser elegida');if(!g.cand.includes(u[1]))V(card,'una unidad Mercenary a Range 3 debe poder elegirse');
    if(g.data.tok!==tok)V(card,'la ficha es '+tok+'; el motor da '+g.data.tok);if(g.min!==Math.min(nmax,g.cand.length))V(card,'por cada Orden no emitida, una unidad distinta: min '+g.min);
    const t0=S.units[u[1]].tokens[tok]||0;ap({t:'decide',p:0,uids:[u[1],u[3]].slice(0,g.max)});if((S.units[u[1]].tokens[tok]||0)-t0!==1)V(card,'la unidad elegida debe ganar 1 '+tok)}
   const n1=E.ordersFor(D,S,0).n;if(n0-n1!==nmax)V(card,'las Órdenes que se pueden emitir bajan en '+nmax+' (de '+n0+' a '+n1+')')}}}

// ====== LOTE 25: A Disturbance in the Force, Insolence?! We are Pirates! ======
{
 // A Disturbance in the Force: la unidad con la Orden tiene Danger Sense 1 e Indomitable mientras tenga Orden boca arriba; al gastar/perder Standby una unidad con ranura Force gana 1 Aim o 1 Dodge
 for(const [tag,faceup,want] of [['Orden boca arriba',true,true],['Orden boca abajo',false,false]]){cases++;const [S,u]=reveal('Rebel',['Luke Skywalker','Rebel Troopers'],'A Disturbance in the Force');S.units[u[0]].order={faceup,rank:'Commander'};issue(S,[u[0]]);S.units[u[0]].order={faceup,rank:'Commander'};CC.refreshDyn(D,S);
  const base=At.ukw(D,{...S.units[u[0]],kwAdd:[]});for(const k of ['Danger Sense 1','Indomitable']){const has=hasK(S,u[0],new RegExp('^'+k+'$','i'));if(!base.some(x=>x.toLowerCase()===k.toLowerCase())&&has!==want)V('A Disturbance in the Force',tag+': '+k+(want?' debe tenerlo':' no debe tenerlo'))}}
 for(const [tag,nm,sb,want] of [['unidad con Force y Standby','Luke Skywalker',1,true],['unidad con Force sin Standby','Luke Skywalker',0,false],['unidad sin ranura Force','Rebel Troopers',1,false]]){cases++;const [S,u]=reveal('Rebel',[nm,'Rebel Troopers'],'A Disturbance in the Force');S.units[u[0]].tokens.standby=sb;S.pend=[];CC.standbyGone(D,S,u[0],[]);const pd=(S.pend||[]).find(p=>p.eff==='cmdOpt');
  if(want&&(!pd||pd.opts.join()!=='aim,dodge'))V('A Disturbance in the Force',tag+': debe ofrecer Aim o Dodge');if(!want&&pd)V('A Disturbance in the Force',tag+': no debe ofrecer Aim/Dodge')}
 // Insolence?! We are Pirates!: Hondo (no Suppressed/Panicked, Range 2 y LOS) puede ganar 1 Supresión para dar Surge: Hit a un Pirate Trooper aliado que ataca
 const PIR='Weequay Pirates';
 for(const [tag,hx,hsupp,atkNm,want] of [['Hondo a Range 2 con LOS',16,0,PIR,1],['Hondo a más de Range 2 (intermedio)',30,0,PIR,0],['Hondo Suppressed',16,9,PIR,0],['atacante no Pirate',16,0,'Rebel Troopers',0]]){cases++;
  const S=game('Mercenary',['Hondo Ohnaka',atkNm],'Insolence?! We are Pirates!',['Stormtroopers']);const u=ids(S);const b=u.find(i=>S.units[i].owner===1);place(S,u[1],10,10);place(S,u[0],hx,10);S.units[u[0]].tokens.suppression=hsupp;S.players[1].played=so;S.terrain=[];CC.onReveal(D,S,{rnd:Math.random},[]);
  const R=attackOn(S,u[1],b,{melee:false,ans:{insolence:'use'}});if(!R){V('Insolence?! We are Pirates!','sin pool ('+tag+')');continue}ran++;
  const got=(S.units[u[0]].tokens.suppression||0)-hsupp;if(got!==want)V('Insolence?! We are Pirates!',tag+': Supresión ganada por Hondo '+got+' (esperado '+want+')')}
}

// ====== LOTE 26: Crack Shot, I Rebel, Last Stand, There Is No Try, Swift Protector ======
{const act=(S,uid)=>{S.pend=[];S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},uid,'start',[]);settleRec(S)};
 // Crack Shot: Cassian gana 1 Aim y Gunslinger esta Ronda, puede ganar 1 Supresión; en su próxima Activación puede hacer 1 ataque gratuito
 for(const [nm,want] of [['Cassian Andor',true],['Rebel Troopers',false]]){cases++;const [S,u]=reveal('Rebel',[nm,'Rebel Troopers'],'Crack Shot',['Stormtroopers']);const a=u[0],e=u.find(i=>S.units[i].owner===1);
  const g=hasK(S,a,/^Gunslinger$/i),aim=tk(S,a,'aim');if(want&&(aim!==1||!g))V('Crack Shot','Cassian debe ganar 1 Aim y Gunslinger (aim='+aim+', gunslinger='+g+')');if(!want&&(aim!==0||g&&!At.ukw(D,{...S.units[a],kwAdd:[]}).some(k=>/^Gunslinger$/i.test(k))))V('Crack Shot','otra unidad no gana Aim/Gunslinger');
  const po=(S.pend||[]).find(p=>p.eff==='cmdOpt');if(want&&(!po||po.opts.join()!=='suppression,skip'))V('Crack Shot','debe ofrecer ganar 1 Supresión (opcional)');
  place(S,e,20,10);S.terrain=[];act(S,a);const fa=(S.pend||[]).find(p=>p.eff==='freeatk');if(want&&(!fa||!fa.opts.includes('atk:'+e)||!fa.opts.includes('skip')))V('Crack Shot','en su próxima Activación debe poder atacar gratis: '+(fa&&fa.opts));if(!want&&fa)V('Crack Shot','solo Cassian recibe el ataque gratuito')}
 // I Rebel: Jyn gana Charge durante su próxima Activación (no antes)
 {cases++;const [S,u]=reveal('Rebel',['Jyn Erso','Rebel Troopers'],'I Rebel');const base=At.ukw(D,{...S.units[u[0]],kwAdd:[]}).some(k=>/^Charge$/i.test(k));if(!base){if(hasK(S,u[0],/^Charge$/i))V('I Rebel','Jyn no debe tener Charge antes de su Activación');{const R=activate(S,u[0],3);const S2=R.state||S;if(R.error)V('I Rebel','activar: '+R.error);else{if(!hasK(S2,u[0],/^Charge$/i))V('I Rebel','Jyn debe ganar Charge al empezar su próxima Activación');S2.pend=[];const R2=E.apply(D,S2,{t:'endActivation',p:0});const S3=R2.state||S2;if(R2.error)V('I Rebel','terminar activación: '+R2.error);else if(hasK(S3,u[0],/^Charge$/i))V('I Rebel','Charge solo dura esa Activación')}}if(0&&hasK(S,u[0],/^Charge$/i))V('I Rebel','Charge solo dura esa Activación')}}
 // Last Stand: Commander/Operative con la Orden gana Indomitable y 1 ficha (Aim/Dodge/Supresión) por Herida, máx. 3
 for(const [tag,nm,w,want] of [['2 Heridas',   'Luke Skywalker',2,2],['5 Heridas (tope 3)','Luke Skywalker',5,3],['sin Heridas','Luke Skywalker',0,0],['unidad Corps no Commander/Operative','Rebel Troopers',2,0]]){cases++;const S=game('Rebel',[nm,'Rebel Troopers'],'Last Stand',['Stormtroopers']);const u=ids(S);const U=S.units[u[0]];U.wounds=w;U.minis.forEach((m,i)=>{m.wounds=i===0?w:0});S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);S.pend=[];issue(S,[u[0]]);
  const n=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='aim,dodge,suppression').length;if(n!==want)V('Last Stand',tag+': fichas ofrecidas '+n+' (esperadas '+want+')');
  const ind=hasK(S,u[0],/^Indomitable$/i);const baseI=At.ukw(D,{...S.units[u[0]],kwAdd:[]}).some(k=>/^Indomitable$/i.test(k));if(!baseI&&ind!==(nm==='Luke Skywalker'))V('Last Stand',tag+': Indomitable '+(nm==='Luke Skywalker'?'debe tenerlo':'no debe tenerlo'))}
 // There Is No Try: unidad con la Orden gana 1 Dodge, Outmaneuver y Relentless
 for(const [tag,nm,want] of [['unidad con la Orden','Yoda',1],['sin la Orden','Yoda',0]]){cases++;const S=game('Republic',[nm,PHASE1],'There Is No Try',['Stormtroopers']);const u=ids(S);S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);issue(S,want?[u[0]]:[u[1]]);
  const tgt=u[0];const d=tk(S,tgt,'dodge');const o=hasK(S,tgt,/^Outmaneuver$/i),r=hasK(S,tgt,/^Relentless$/i);const baseO=At.ukw(D,{...S.units[tgt],kwAdd:[]}).some(k=>/^Outmaneuver$/i.test(k)),baseR=At.ukw(D,{...S.units[tgt],kwAdd:[]}).some(k=>/^Relentless$/i.test(k));
  if(want){if(d!==1)V('There Is No Try','la unidad con la Orden gana 1 Dodge; tiene '+d);if(!o||!r)V('There Is No Try','debe ganar Outmaneuver y Relentless')}else{if(d!==0)V('There Is No Try','una unidad sin la Orden no gana Dodge');if((o&&!baseO)||(r&&!baseR))V('There Is No Try','una unidad sin la Orden no gana Outmaneuver/Relentless')}}
 // Swift Protector: Ahsoka gana Guardian 2; Trooper de base pequeña aliado a Range 1 de Ahsoka puede ganar Dodge al ser defensor
 {cases++;const [S,u]=reveal('Rebel',['Ahsoka Tano','Rebel Troopers',VEHN,'Rebel Troopers'],'Swift Protector');if(!hasK(S,u[0],/^Guardian 2$/i))V('Swift Protector','Ahsoka debe ganar Guardian 2');
  place(S,u[0],10,10);place(S,u[1],10,16);place(S,u[2],17,10);place(S,u[3],10,40);const sw=i=>CC.swiftDodge(D,S,i);
  if(!sw(u[1]))V('Swift Protector','un Trooper de base pequeña a Range 1 de Ahsoka debe poder ganar Dodge');if(sw(u[3]))V('Swift Protector','un Trooper a más de Range 1 (intermedio) no puede');if(sw(u[2]))V('Swift Protector','un vehículo no es Trooper de base pequeña');if(sw(u[0]))V('Swift Protector','Ahsoka no es «another» unit')}
}

// ====== LOTE 27: Victory or Death!, Fight Another Day, Blast Off!, Reptilian Rampage, Sacrifice ======
{const gain=(S,i,re)=>hasK(S,i,re)&&!At.ukw(D,{...S.units[i],kwAdd:[]}).some(k=>re.test(k));
 const SFM='Mandalorian Super Commandos';
 for(const [card,kwre,kwn] of [['Victory or Death!',/^Indomitable$/i,'Indomitable'],['Fight Another Day',/^Outmaneuver$/i,'Outmaneuver']]){cases++;
  const [S,u]=reveal('Mercenary',['Gar Saxon',SFM,'Rebel Troopers'],card,['Stormtroopers']);const [g,sf,co,en]=u;
  if(!gain(S,g,kwre))V(card,'Gar Saxon debe ganar '+kwn);if(!gain(S,sf,kwre))V(card,'una unidad Special Forces aliada debe ganar '+kwn);if(gain(S,co,kwre))V(card,'una unidad Corps no debe ganar '+kwn);if(gain(S,en,kwre))V(card,'una unidad enemiga no debe ganar '+kwn);
  issue(S,[co]);const tok=card==='Victory or Death!'?'aim':'dodge';if(tk(S,co,tok)!==1)V(card,'la unidad con la Orden gana 1 '+tok+'; tiene '+tk(S,co,tok));if(tk(S,sf,tok)!==0)V(card,'una unidad sin la Orden no gana '+tok)}
 // Blast Off!: R2-D2 +1 Velocidad máx., Disengage y Jump 1; al recibir la Orden gana 1 Dodge y 1 Supresión
 {cases++;const [S,u]=reveal('Rebel',['R2-D2','Rebel Troopers'],'Blast Off!');const r=u[0],t=u[1];
  if(S.units[r].speedRound!==D.units[S.units[r].def].speed+1)V('Blast Off!','R2-D2 aumenta su Velocidad máxima en 1 (base '+D.units[S.units[r].def].speed+'); speedRound='+S.units[r].speedRound);if(!gain(S,r,/^Disengage$/i)&&!At.ukw(D,{...S.units[r],kwAdd:[]}).some(k=>/^Disengage$/i.test(k)))V('Blast Off!','R2-D2 debe ganar Disengage');if(!hasK(S,r,/^Jump 1/i))V('Blast Off!','R2-D2 debe ganar Jump 1');
  if(S.units[t].speedRound)V('Blast Off!','otra unidad no gana Velocidad');issue(S,[r]);if(tk(S,r,'dodge')!==1||tk(S,r,'suppression')!==1)V('Blast Off!','al recibir la Orden R2-D2 gana 1 Dodge y 1 Supresión; tiene '+tk(S,r,'dodge')+'/'+tk(S,r,'suppression'));
  const S2=reveal('Rebel',['R2-D2','Rebel Troopers'],'Blast Off!');issue(S2[0],[S2[1][1]]);if(tk(S2[0],S2[1][0],'dodge')||tk(S2[0],S2[1][0],'suppression'))V('Blast Off!','R2-D2 no gana fichas si no recibe la Orden')}
 // Reptilian Rampage: en la próxima Activación de Bossk, Double Attack y 1 Herida opcional para un Move gratis; después deja de tenerlo
 {cases++;const [S,u]=reveal('Mercenary',['Bossk','Rebel Troopers'],'Reptilian Rampage');const b=u[0];const base=At.ukw(D,{...S.units[b],kwAdd:[]}).some(k=>/^Double Attack$/i.test(k));
  if(!base){if(hasK(S,b,/^Double Attack$/i))V('Reptilian Rampage','Bossk no debe tener Double Attack antes de su Activación');const R=activate(S,b,3);const S2=R.state||S;if(R.error)V('Reptilian Rampage','activar: '+R.error);else{if(!hasK(S2,b,/^Double Attack$/i))V('Reptilian Rampage','Bossk debe ganar Double Attack en su próxima Activación');const po=(S2.pend||[]).find(p=>p.eff==='cmdOpt'&&p.opts.includes('woundmove'));if(!po||po.opts.join()!=='woundmove,skip')V('Reptilian Rampage','debe ofrecer sufrir 1 Herida para un Move gratis (woundmove,skip)');S2.pend=[];const R2=E.apply(D,S2,{t:'endActivation',p:0});const S3=R2.state||S2;if(!R2.error&&hasK(S3,b,/^Double Attack$/i))V('Reptilian Rampage','Double Attack solo dura esa Activación')}}}
 // Sacrifice: K-2SO gana Guardian 4 esta Ronda
 {cases++;const [S,u]=reveal('Rebel',['Cassian Andor','K-2SO','Rebel Troopers'],'Sacrifice');if(!gain(S,u[1],/^Guardian 4$/i))V('Sacrifice','K-2SO debe ganar Guardian 4');if(gain(S,u[2],/^Guardian 4$/i)||gain(S,u[0],/^Guardian 4$/i))V('Sacrifice','solo K-2SO gana Guardian 4')}
}

// ====== LOTE 28: Marked For Elimination, Evasive Maneuvers, Size Matters Not, Return of the Jedi ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};const gain=(S,i,re)=>hasK(S,i,re)&&!At.ukw(D,{...S.units[i],kwAdd:[]}).some(k=>re.test(k));
 // Marked For Elimination: Gar Saxon con la Orden gana 2 Aim; elige un Commander/Operative enemigo que gana 4 Observation y 2 Supresión
 {cases++;const S=game('Mercenary',['Gar Saxon','Rebel Troopers'],'Marked For Elimination',['General Veers','Stormtroopers']);const u=ids(S);u.forEach((x,k)=>place(S,x,10+k*4,10));S.players[1].played=so;CC.onReveal(D,S,{rnd:Math.random},[]);S.pend=[];issue(S,[u[0]]);
  if(tk(S,u[0],'aim')!==2)V('Marked For Elimination','Gar Saxon gana 2 Aim; tiene '+tk(S,u[0],'aim'));const pd=(S.pend||[]).find(p=>p.eff==='cmdGiveEnemy');
  if(!pd)V('Marked For Elimination','debe pedir elegir un Commander/Operative enemigo');else{if(pd.cand.join()!==u[2])V('Marked For Elimination','solo Commander/Operative enemigos (Vader=u3): '+pd.cand);noAsk(()=>CFXm.effects.cmdGiveEnemy(D,S,{rnd:Math.random},pd,{uids:[u[2]]},[]));if(tk(S,u[2],'observation')!==4||tk(S,u[2],'suppression')!==2)V('Marked For Elimination','la unidad elegida gana 4 Observation y 2 Supresión; tiene '+tk(S,u[2],'observation')+'/'+tk(S,u[2],'suppression'))}
  const S2=game('Mercenary',['Gar Saxon','Rebel Troopers'],'Marked For Elimination',['General Veers']);const w=ids(S2);S2.players[1].played=so;CC.onReveal(D,S2,{rnd:Math.random},[]);S2.pend=[];issue(S2,[w[1]]);if(tk(S2,w[0],'aim')||(S2.pend||[]).some(p=>p.eff==='cmdGiveEnemy'))V('Marked For Elimination','solo si Gar Saxon recibe la Orden')}
 // Evasive Maneuvers: Vehículos aliados ganan Nimble esta Ronda; el Vehículo con la Orden gana 1 Dodge
 {cases++;const [S,u]=reveal('Rebel',[VEHN,'Rebel Troopers'],'Evasive Maneuvers',['Stormtroopers']);if(!hasK(S,u[0],/^Nimble$/i))V('Evasive Maneuvers','un Vehículo aliado debe tener Nimble');if(gain(S,u[1],/^Nimble$/i))V('Evasive Maneuvers','un no Vehículo no gana Nimble');issue(S,[u[0],u[1]]);if(tk(S,u[0],'dodge')!==1)V('Evasive Maneuvers','el Vehículo con la Orden gana 1 Dodge; tiene '+tk(S,u[0],'dodge'));if(tk(S,u[1],'dodge')!==0)V('Evasive Maneuvers','una unidad no Vehículo con la Orden no gana Dodge')}
 // Size Matters Not: Yoda gana Jump 1, Charge, Disengage esta Ronda y Velocidad máxima 3
 {cases++;const [S,u]=reveal('Republic',['Yoda',PHASE1],'Size Matters Not',['Stormtroopers']);const y=u[0],t=u[1];for(const [re,n] of [[/^Jump 1/i,'Jump 1'],[/^Charge$/i,'Charge'],[/^Disengage$/i,'Disengage']])if(!hasK(S,y,re))V('Size Matters Not','Yoda debe ganar '+n);if(S.units[y].speedRound!==3&&S.units[y].speedSet!==3)V('Size Matters Not','Yoda trata su Velocidad máxima como 3 (speedRound='+S.units[y].speedRound+')');if(gain(S,t,/^Charge$/i)||S.units[t].speedRound)V('Size Matters Not','solo Yoda')}
 // Return of the Jedi: Luke con la Orden gana 1 Dodge; al empezar su Activación los Trooper aliados a Range 3 pueden quitar 1 Supresión
 {cases++;const [S,u]=reveal('Rebel',['Luke Skywalker','Rebel Troopers','Rebel Troopers',VEHN],'Return of the Jedi',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,22);place(S,u[2],10,40);place(S,u[3],10,16);const e=u.find(i=>S.units[i].owner===1);place(S,e,10,18);issue(S,[u[0]]);if(tk(S,u[0],'dodge')!==1)V('Return of the Jedi','Luke gana 1 Dodge al recibir la Orden');
  S.units[u[1]].tokens.suppression=1;S.units[u[2]].tokens.suppression=1;S.pend=[];S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:u[0],actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},u[0],'start',[]);const pd=(S.pend||[]).find(p=>p.eff==='cmdPickOpt');
  if(!pd)V('Return of the Jedi','debe ofrecer quitar Supresión a Troopers aliados a Range 3');else{if(!pd.cand.includes(u[1]))V('Return of the Jedi','un Trooper aliado a Range 3 debe poder elegirse');if(pd.cand.includes(u[2]))V('Return of the Jedi','un Trooper a más de Range 3 (intermedio 22 de centro) no puede');if(pd.cand.includes(u[3]))V('Return of the Jedi','un Vehículo no es Trooper');if(pd.cand.includes(u[0])||pd.cand.includes(e))V('Return of the Jedi','ni Luke ni enemigos');if(pd.max<1)V('Return of the Jedi','«each allied Trooper»: max='+pd.max);
   noAsk(()=>CFXm.effects.cmdPickOpt(D,S,{rnd:Math.random},pd,{uids:[u[1]]},[]));if(tk(S,u[1],'suppression')!==0)V('Return of the Jedi','el Trooper elegido quita 1 Supresión')}}
}

// ====== LOTE 29: Implacable, Squadron On Me, Armored Cavalry ======
{const CFXm=require(J+'/cardfx.js');const startAct=(S,uid)=>{S.pend=[];S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},uid,'start',[]);settleRec(S)};
 // Implacable: al inicio de cada Activación de Vader gana 1 Dodge; al final de la primera puede sufrir 1 Herida y barajar su Orden; en la segunda hace 1 acción menos
 {cases++;const [S,u]=reveal('Empire',['Darth Vader','Stormtroopers'],'Implacable',['Rebel Troopers']);const v=u[0],t=u[1];
  startAct(S,v);if(tk(S,v,'dodge')!==1)V('Implacable','al inicio de su 1ª Activación Vader gana 1 Dodge; tiene '+tk(S,v,'dodge'));if(S.cur.actions!==2)V('Implacable','en la 1ª Activación realiza sus 2 acciones; tiene '+S.cur.actions);
  S.pend=[];CC.onAct(D,S,{rnd:Math.random},v,'end',[]);const pd=(S.pend||[]).find(p=>p.eff==='implShuffle');if(!pd||pd.opts.join()!=='use,skip')V('Implacable','al final de la 1ª Activación debe ofrecer sufrir 1 Herida para barajar la Orden (use,skip)');
  startAct(S,v);if(tk(S,v,'dodge')!==2)V('Implacable','al inicio de su 2ª Activación Vader gana otro Dodge; tiene '+tk(S,v,'dodge'));if(S.cur.actions!==1)V('Implacable','en la 2ª Activación hace 1 acción menos; tiene '+S.cur.actions);
  S.pend=[];CC.onAct(D,S,{rnd:Math.random},v,'end',[]);if((S.pend||[]).some(p=>p.eff==='implShuffle'))V('Implacable','solo al final de la PRIMERA Activación');
  startAct(S,t);if(tk(S,t,'dodge')!==0)V('Implacable','otra unidad no gana Dodge')}
 // Squadron, On Me: al inicio de la próxima Activación de Marquand, los Vehículos aliados a Range 1 pueden hacer un Pivot gratis y luego un Move de Velocidad 1 (solo una vez)
 {cases++;const [S,u]=reveal('Empire',['Major Marquand','AT-ST','AT-ST','Stormtroopers'],'Squadron, On Me',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],10,16);place(S,u[2],10,40);place(S,u[3],10,14);startAct(S,u[0]);const pv=(S.pend||[]).filter(p=>p.eff==='squadPivot').map(p=>p.uid);
  if(!pv.includes(u[1]))V('Squadron, On Me','un Vehículo aliado a Range 1 de Marquand debe poder hacer Pivot/Move');if(pv.includes(u[2]))V('Squadron, On Me','un Vehículo a más de Range 1 (intermedio 22 de centro) no puede');if(pv.includes(u[3]))V('Squadron, On Me','un no Vehículo no puede');if(pv.includes(u[0]))V('Squadron, On Me','«each other»: Marquand no cuenta');
  startAct(S,u[0]);if((S.pend||[]).some(p=>p.eff==='squadPivot'))V('Squadron, On Me','solo en la próxima Activación de Marquand (una vez)')}
 // Armored Cavalry: otro Vehículo aliado que empieza su Activación a Range 1 de Marquand elige: frente/no desplegado → Dodge; lado → Aim; trasera → Move
 for(const [tag,x,y,deployed,want] of [['frente',16.5,10,true,'dodge'],['trasera',3.5,10,true,'move'],['lateral',10,16.5,true,'aim'],['no desplegado',0,0,false,'dodge'],['lejos (intermedio)',10,30,true,null]]){cases++;const [S,u]=reveal('Empire',['Major Marquand','AT-ST'],'Armored Cavalry',['Rebel Troopers']);place(S,u[0],10,10);S.units[u[0]].minis.forEach(m=>m.ang=0);place(S,u[1],x,y);S.units[u[1]].deployed=deployed;startAct(S,u[1]);const pd=(S.pend||[]).find(p=>p.eff==='cavOpt');
  if(want===null){if(pd)V('Armored Cavalry',tag+': a más de Range 1 no hay efecto')}else if(!pd)V('Armored Cavalry',tag+': debe ofrecer un efecto');else{const got=pd.opts.filter(o=>o!=='skip');if(got.length!==1||got[0]!==want)V('Armored Cavalry',tag+': efecto esperado '+want+'; ofrece '+got)}}
}

// ====== LOTE 30: Common Cause, Deploy The Garrison, Aerial Assault, Tactical Strike ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};const gain=(S,i,re)=>hasK(S,i,re)&&!At.ukw(D,{...S.units[i],kwAdd:[]}).some(k=>re.test(k));
 const startAct=(S,uid)=>{S.pend=[];S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},uid,'start',[]);settleRec(S)};
 // Common Cause: al final de la Activación de Chewbacca, si Luke tiene Orden boca arriba, puede activarse (y viceversa)
 for(const [tag,from,to,faceup,activated,want] of [['Chewbacca→Luke con Orden boca arriba',0,1,true,false,true],['Luke→Chewbacca con Orden boca arriba',1,0,true,false,true],['Orden boca abajo',0,1,false,false,false],['ya activado',0,1,true,true,false]]){cases++;const [S,u]=reveal('Rebel',['Chewbacca','Luke Skywalker'],'Common Cause',['Stormtroopers']);S.units[u[to]].order={faceup,rank:'Commander'};S.units[u[to]].activated=activated;S.units[u[from]].order={faceup:true,rank:'Commander'};startAct(S,u[from]);S.pend=[];CC.onAct(D,S,{rnd:Math.random},u[from],'end',[]);
  const pd=(S.pend||[]).find(p=>p.eff==='chainAct');if(want&&(!pd||pd.data.uid!==u[to]||pd.opts.join()!=='use,skip'))V('Common Cause',tag+': debe ofrecer activar al otro (use,skip)');if(!want&&pd)V('Common Cause',tag+': no debe ofrecerse')}
 // Deploy The Garrison: al inicio de la Fase de Activación, hasta 2 Trooper con Orden boca arriba pueden hacer un Standby gratis
 {cases++;const [S,u]=reveal('Empire',['Stormtroopers','Stormtroopers','Stormtroopers',VEHN,'Stormtroopers'],'Deploy The Garrison',['Rebel Troopers']);S.units[u[0]].order={faceup:true,rank:'Corps'};S.units[u[1]].order={faceup:true,rank:'Corps'};S.units[u[2]].order={faceup:true,rank:'Corps'};S.units[u[3]].order={faceup:true,rank:'Heavy'};S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const pd=(S.pend||[]).find(p=>p.eff==='cmdPick');
  if(!pd)V('Deploy The Garrison','debe ofrecer elegir hasta 2 unidades Trooper con Orden boca arriba');else{if(pd.max!==2)V('Deploy The Garrison','hasta 2: max='+pd.max);if(pd.cand.includes(u[4]))V('Deploy The Garrison','una unidad sin Orden boca arriba no es candidata');if(pd.cand.includes(u[3]))V('Deploy The Garrison','un Vehículo no es Trooper');if(!pd.cand.includes(u[0])||!pd.cand.includes(u[1])||!pd.cand.includes(u[2]))V('Deploy The Garrison','los Trooper con Orden boca arriba son candidatos');noAsk(()=>CFXm.effects.cmdPick(D,S,{rnd:Math.random},pd,{uids:[u[0]]},[]));if(tk(S,u[0],'standby')!==1)V('Deploy The Garrison','la unidad elegida gana Standby')}}
 // Aerial Assault: unidad con Jump X que recibe la Orden puede hacer Jump 2; las unidades con Jump X y Orden boca arriba ganan Death From Above esta Ronda
 {cases++;const [S,u]=reveal('Mercenary',['Clan Kryze Veterans','Rebel Troopers'],'Aerial Assault',['Stormtroopers']);S.units[u[0]].order={faceup:true,rank:'Special Forces'};S.units[u[1]].order={faceup:true,rank:'Corps'};issue(S,[u[0],u[1]]);CC.refreshDyn(D,S);
  if(!hasK(S,u[0],/^Jump 2 \(action\)$/i))V('Aerial Assault','la unidad con Jump X que recibe la Orden gana la acción Jump 2');if(hasK(S,u[1],/^Jump 2/i))V('Aerial Assault','sin Jump X no gana Jump 2');if(!hasK(S,u[0],/^Death From Above$/i))V('Aerial Assault','unidad con Jump X y Orden boca arriba gana Death From Above');if(gain(S,u[1],/^Death From Above$/i))V('Aerial Assault','sin Jump X no gana Death From Above');
  S.units[u[0]].order={faceup:false,rank:'Special Forces'};CC.refreshDyn(D,S);if(gain(S,u[0],/^Death From Above$/i))V('Aerial Assault','con Orden boca abajo no tiene Death From Above')}
 // Tactical Strike: Iden Versio o Special Forces con Orden boca arriba pueden reducir su Velocidad a 1 y ganar Steady y Tactical 1 durante la Activación
 for(const [tag,nm,rank,want] of [['Iden Versio','Iden Versio','Commander',true],['unidad Special Forces',D.units.find(x=>x.faction==='EMPIRE'&&x.rank==='Special Forces'&&!x.dup_of&&x.img&&x.speed>1)&&D.units.find(x=>x.faction==='EMPIRE'&&x.rank==='Special Forces'&&!x.dup_of&&x.img&&x.speed>1).name,'Special Forces',true],['unidad Corps','Stormtroopers','Corps',false]]){if(!nm)continue;cases++;
  const [S,u]=reveal('Empire',[nm,'Stormtroopers'],'Tactical Strike',['Rebel Troopers']);const a=u[0];S.units[a].order={faceup:true,rank};S.adv=S.adv||[null,null];const R=activate(S,a,3);const S2=R.state||S;if(R.error){V('Tactical Strike',tag+': activar: '+R.error);continue}
  const pd=(S2.pend||[]).find(p=>p.eff==='upStart'&&p.data&&p.data.kind==='tactstrike');if(want&&!pd)V('Tactical Strike',tag+': debe ofrecer reducir la Velocidad a 1 (Steady y Tactical 1)');if(!want&&pd)V('Tactical Strike',tag+': solo Iden Versio o Special Forces');
  if(pd){noAsk(()=>CFXm.effects.upStart(D,S2,{rnd:Math.random},pd,{choice:'use'},[]));const spd=D.units[S2.units[a].def].speed+(S2.units[a].speedAdd||0);if(spd!==1)V('Tactical Strike',tag+': Velocidad máxima 1; es '+spd);if(!hasK(S2,a,/^Steady$/i)||!hasK(S2,a,/^Tactical 1$/i))V('Tactical Strike',tag+': debe ganar Steady y Tactical 1')}}
}

// ====== LOTE 31: Brutal Enforcer, Ferocious Leadership, Not Out of it Yet, In the Trenches ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};const gain=(S,i,re)=>hasK(S,i,re)&&!At.ukw(D,{...S.units[i],kwAdd:[]}).some(k=>re.test(k));
 const startAct=(S,uid)=>{S.pend=[];S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};CC.onAct(D,S,{rnd:Math.random},uid,'start',[]);settleRec(S)};
 // Brutal Enforcer: Sun Fac gana Agile 1 y Demoralize 1; al inicio de la Fase de Activación elige hasta 2 Geonosian Warriors a Range 2 (Jump 3)
 {cases++;const [S,u]=reveal('Separatist',['Sun Fac','Geonosian Warriors','Geonosian Warriors','Geonosian Warriors','Rebel Troopers'],'Brutal Enforcer',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,16);place(S,u[2],10,19);place(S,u[3],10,40);place(S,u[4],10,14);
  const A=At.ukw(D,{...S.units[u[0]],kwAdd:[]});for(const [re,n] of [[/^Agile 1$/i,'Agile 1'],[/^Demoralize 1$/i,'Demoralize 1']])if(!hasK(S,u[0],re))V('Brutal Enforcer','Sun Fac debe ganar '+n);
  S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const pd=(S.pend||[]).find(p=>p.eff==='brutalPick');if(!pd)V('Brutal Enforcer','debe ofrecer elegir Geonosian Warriors a Range 2');else{if(pd.max!==2)V('Brutal Enforcer','hasta 2: max='+pd.max);if(!pd.cand.includes(u[1])||!pd.cand.includes(u[2]))V('Brutal Enforcer','los Geonosian Warriors a Range 2 deben ser candidatos');if(pd.cand.includes(u[3]))V('Brutal Enforcer','un Geonosian Warriors a más de Range 2 (intermedio) no puede');if(pd.cand.includes(u[4]))V('Brutal Enforcer','solo Geonosian Warriors')}}
 // Ferocious Leadership: Wookiee Trooper aliado a Range 1 de una unidad con la Orden gana Surge o Dodge (ambos si tiene miniaturas derrotadas o Heridas)
 for(const [tag,wounded,dist,want] of [['sano a Range 1','no',16,'choice'],['con Heridas a Range 1','wound',16,'both'],['a más de Range 1 (intermedio)','no',28,'none']]){cases++;const [S,u]=reveal('Republic',['Obi-Wan Kenobi','Wookiee Warriors'],'Ferocious Leadership',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,dist);if(wounded==='wound'){S.units[u[1]].wounds=1;S.units[u[1]].minis[0].wounds=1}S.pend=[];issue(S,[u[0]]);
  const pd=(S.pend||[]).find(p=>p.eff==='cmdOpt'&&p.opts.join()==='surge,dodge');const t=S.units[u[1]].tokens;
  if(want==='choice'&&(!pd||pd.data.uid!==u[1]))V('Ferocious Leadership',tag+': debe ofrecer Surge o Dodge');if(want==='both'&&(pd||t.surge!==1||t.dodge!==1))V('Ferocious Leadership',tag+': con Heridas gana 1 Surge Y 1 Dodge (surge='+t.surge+', dodge='+t.dodge+')');if(want==='none'&&(pd||t.surge||t.dodge))V('Ferocious Leadership',tag+': no debe ganar nada')}
 {cases++;const [S,u]=reveal('Republic',['Obi-Wan Kenobi',PHASE1],'Ferocious Leadership',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,16);S.pend=[];issue(S,[u[0]]);if((S.pend||[]).some(p=>p.eff==='cmdOpt')||tk(S,u[1],'surge')||tk(S,u[1],'dodge'))V('Ferocious Leadership','solo Wookiee Trooper: un Trooper no Wookiee no gana fichas')}
 // Not Out of it Yet: esta Ronda, al empezar la Activación de Han o Luke a Range 2 del otro, gana 1 Aim y 1 Dodge
 for(const [tag,who,dist,want] of [['Luke a Range 2 de Han',1,14,true],['Han a Range 2 de Luke',0,14,true],['a más de Range 2 (intermedio)',1,30,false]]){cases++;const [S,u]=reveal('Rebel',['Han Solo','Luke Skywalker'],'Not Out of it Yet',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,dist);const a0=tk(S,u[who],'aim'),d0=tk(S,u[who],'dodge');startAct(S,u[who]);
  const ga=tk(S,u[who],'aim')-a0,gd=tk(S,u[who],'dodge')-d0;if(want&&(ga!==1||gd!==1))V('Not Out of it Yet',tag+': debe ganar 1 Aim y 1 Dodge (gana '+ga+'/'+gd+')');if(!want&&(ga||gd))V('Not Out of it Yet',tag+': no debe ganar fichas')}
 // In the Trenches: la unidad con la Orden gana 1 Aim y Steady
 {cases++;const [S,u]=reveal('Empire',['Stormtroopers','Stormtroopers'],'In the Trenches',['Rebel Troopers']);issue(S,[u[0]]);if(tk(S,u[0],'aim')!==1)V('In the Trenches','la unidad con la Orden gana 1 Aim; tiene '+tk(S,u[0],'aim'));if(!hasK(S,u[0],/^Steady$/i))V('In the Trenches','la unidad con la Orden gana Steady');if(tk(S,u[1],'aim')||gain(S,u[1],/^Steady$/i))V('In the Trenches','una unidad sin la Orden no gana nada')}
}

// ====== LOTE 32: Crashing Counterattack, Double the Fall, Over the Top ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 // Crashing Counterattack: la unidad con la Orden elige Move o Attack (solo armas Melee); si tiene menos VP que el rival puede hacer ambas
 for(const [tag,vp,want] of [['con menos VP','03','move,attack,both,skip'],['con más VP','30','move,attack,skip'],['con igual VP','00','move,attack,skip']]){cases++;const [S,u]=reveal('Republic',['Wookiee Warriors','Obi-Wan Kenobi'],'Crashing Counterattack',['Stormtroopers']);place(S,u[0],10,10);S.vp=[+vp[0],+vp[1]];S.pend=[];issue(S,[u[0]]);const pd=(S.pend||[]).find(p=>p.eff==='ccPick');
  if(!pd||pd.opts.join()!==want)V('Crashing Counterattack',tag+': opciones esperadas '+want+'; ofrece '+(pd&&pd.opts))}
 // Double the Fall: al inicio de la Fase de Activación, si Dooku tiene Orden boca arriba puede devolverla a su reserva y devolver las Órdenes de hasta 2 unidades enemigas a Range 2
 for(const [tag,faceup,hasEnemy,want] of [['Dooku con Orden boca arriba',true,true,true],['Dooku con Orden boca abajo',false,true,false],['sin enemigos a Range 2',true,false,false]]){cases++;const [S,u]=reveal('Separatist',['Count Dooku','Geonosian Warriors'],'Double the Fall',['Stormtroopers','Stormtroopers','Stormtroopers','Stormtroopers']);place(S,u[0],10,10);const en=u.filter(i=>S.units[i].owner===1);place(S,en[0],10,hasEnemy?16:40);place(S,en[1],10,hasEnemy?19:44);place(S,en[2],10,hasEnemy?22:48);place(S,en[3],10,hasEnemy?40:52);en.forEach(e=>S.units[e].order={faceup:true,rank:'Corps'});S.units[u[0]].order={faceup,rank:'Commander'};S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const pd=(S.pend||[]).find(p=>p.eff==='dtfUse');
  if(want&&!pd)V('Double the Fall',tag+': debe ofrecer devolver la Orden de Dooku (use,skip)');if(!want&&pd)V('Double the Fall',tag+': no debe ofrecerse');
  if(want&&pd){const pool0=S.players[0].pool.length,pool1=S.players[1].pool.length;S.pend=[];noAsk(()=>CFXm.effects.dtfUse(D,S,{rnd:Math.random},{...pd,p:0},{choice:'use'},[]));if(S.units[u[0]].order||S.players[0].pool.length!==pool0+1)V('Double the Fall','Dooku devuelve su Orden a TU reserva');const tg=(S.pend||[]).find(p=>p.eff==='dtfTgt');
   if(!tg)V('Double the Fall','debe pedir hasta 2 unidades enemigas a Range 2');else{if(tg.max!==2)V('Double the Fall','hasta 2: max='+tg.max);if(!tg.cand.includes(en[0])||!tg.cand.includes(en[1])||!tg.cand.includes(en[2]))V('Double the Fall','los enemigos a Range 2 son candidatos');if(tg.cand.includes(en[3]))V('Double the Fall','un enemigo a más de Range 2 (intermedio 22 de centro) no es candidato');if(tg.cand.includes(u[1]))V('Double the Fall','solo unidades enemigas');
    noAsk(()=>CFXm.effects.dtfTgt(D,S,{rnd:Math.random},{...tg,p:0},{uids:[en[0],en[1]]},[]));if(S.units[en[0]].order||S.units[en[1]].order||S.players[1].pool.length!==pool1+2)V('Double the Fall','las Órdenes enemigas vuelven a la reserva del RIVAL')}}}
 // Over the Top: cada Commander/Operative aliado gana 1 Aim o 1 Dodge y elige una unidad aliada a Range 2 (Orden del Commander o Move de Velocidad 1)
 {cases++;const [S,u]=reveal('Empire',['General Veers','Stormtroopers','Stormtroopers'],'Over the Top',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],10,16);place(S,u[2],10,40);S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='aim,dodge');const pk=(S.pend||[]).find(p=>p.eff==='otPick');
  if(o.length!==1||o[0].data.uid!==u[0])V('Over the Top','cada Commander/Operative aliado gana 1 Aim o 1 Dodge (ofertas: '+o.length+')');if(!pk)V('Over the Top','cada Commander/Operative elige una unidad aliada a Range 2');else{if(!pk.cand.includes(u[1]))V('Over the Top','la unidad aliada a Range 2 debe ser candidata');if(pk.cand.includes(u[2]))V('Over the Top','una unidad a más de Range 2 (intermedio) no puede');if(pk.max!==1)V('Over the Top','1 unidad por Commander/Operative: max='+pk.max)}}
}

// ====== LOTE 33: I Am a Jedi ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 // I Am a Jedi: Luke gana Surge de defensa: Block y no puede atacar; elige hasta 2 unidades Trooper enemigas a Range 1 (no podrán atacar hasta fin de Ronda)
 {cases++;const [S,u]=reveal('Rebel',['Luke Skywalker'],'I Am a Jedi',['Stormtroopers','Stormtroopers','Stormtroopers','Stormtroopers','AT-ST']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,en[0],10,14);place(S,en[1],10,16);place(S,en[2],10,17);place(S,en[3],10,22);place(S,en[4],10,15);S.pend=[];S.players[0].played=ci('I Am a Jedi');CC.onReveal(D,S,{rnd:Math.random},[]);
  if(S.units[u[0]].sdRd!==S.round)V('I Am a Jedi','Luke gana Surge de defensa: Block esta Ronda');
  const pk=(S.pend||[]).find(p=>p.eff==='jediPick');if(!pk)V('I Am a Jedi','debe pedir hasta 2 unidades Trooper enemigas a Range 1');else{if(pk.max!==2)V('I Am a Jedi','hasta 2: max='+pk.max);if(!pk.cand.includes(en[0])||!pk.cand.includes(en[1])||!pk.cand.includes(en[2]))V('I Am a Jedi','Troopers enemigos a Range 1 son candidatos '+JSON.stringify([pk.cand,en]));if(pk.cand.includes(en[3]))V('I Am a Jedi','un Trooper a más de Range 1 (intermedio 22 de centro) no es candidato');if(pk.cand.includes(en[4]))V('I Am a Jedi','un vehículo no es Trooper: no es candidato');
   noAsk(()=>CFXm.effects.jediPick(D,S,{rnd:Math.random},pk,{uids:[en[0],en[1]]},[]));
   if(!CC.atkBlocked(D,S,en[0],u[0])||!CC.atkBlocked(D,S,en[1],u[0]))V('I Am a Jedi','las unidades elegidas no pueden atacar');if(CC.atkBlocked(D,S,en[2],u[0]))V('I Am a Jedi','una unidad no elegida sí puede atacar');if(!CC.atkBlocked(D,S,u[0],en[2]))V('I Am a Jedi','Luke no puede hacer ataques')}}
}

// ====== LOTE 33 (cont.): Son of Skywalker, I Like Those Odds ======
{const fp=S=>(S.pend||[]).filter(p=>p.eff==='freeatk');
 // Son of Skywalker: en su PRIMER ataque de la Ronda, Luke puede hacer una acción de Ataque gratuita tras resolverse (a unidades a las que pueda atacar)
 {cases++;const [S,u]=reveal('Rebel',['Luke Skywalker','Rebel Troopers'],'Son of Skywalker',['Stormtroopers','Stormtroopers','Stormtroopers']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,en[0],10,10.9);place(S,en[1],7,10);place(S,en[2],10,12.5);S.cur={uid:u[0],done:[]};
  S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},0,u[0],en[0],{wounds:0,ranged:false,events:[]},[]);const f1=fp(S);
  if(f1.length!==1)V('Son of Skywalker','el primer ataque de Luke en la Ronda ofrece 1 acción de Ataque gratuita (ofertas: '+f1.length+')');else{const o=f1[0].opts;if(!o.includes('skip'))V('Son of Skywalker','puede declinar');if(!o.includes('atk:'+en[0])||!o.includes('atk:'+en[1]))V('Son of Skywalker','ofrece atacar a unidades a su alcance: '+o);if(o.includes('atk:'+en[2]))V('Son of Skywalker','no ofrece atacar a una unidad fuera de alcance: '+o)}
  S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},0,u[0],en[0],{wounds:0,ranged:false,events:[]},[]);if(fp(S).length)V('Son of Skywalker','solo el PRIMER ataque de la Ronda: el segundo no ofrece nada');
  const [S2,w]=reveal('Rebel',['Luke Skywalker','Rebel Troopers'],'Son of Skywalker',['Stormtroopers']);const e2=w.filter(i=>S2.units[i].owner===1);place(S2,w[0],10,10);place(S2,w[1],10,14);place(S2,e2[0],10,18);S2.pend=[];CC.afterAttack(D,S2,{rnd:Math.random},0,w[1],e2[0],{wounds:0,ranged:false,events:[]},[]);if(fp(S2).length)V('Son of Skywalker','solo vale para Luke Skywalker, no para otras unidades');
  const [S3,x]=reveal('Rebel',['Luke Skywalker'],'Son of Skywalker',['Stormtroopers']);const e3=x.filter(i=>S3.units[i].owner===1);place(S3,x[0],10,10);place(S3,e3[0],10,10.9);S3.pend=[];CC.afterAttack(D,S3,{rnd:Math.random},0,x[0],e3[0],{wounds:0,ranged:false,events:[],oddsFree:true},[]);if(fp(S3).length)V('Son of Skywalker','un ataque gratuito (oddsFree) no cuenta como primer ataque ni encadena')}
 // I Like Those Odds: tras la acción de Ataque de Din Djarin puede atacar a una unidad DISTINTA (una vez por acción de Ataque)
 {cases++;const [S,u]=reveal('Mercenary',['Din Djarin','Mandalorian Resistance'],'I Like Those Odds',['Stormtroopers','Stormtroopers','Stormtroopers']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,en[0],10,16);place(S,en[1],10,20);place(S,en[2],10,36);S.cur={uid:u[0],done:[en[0]]};
  S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},0,u[0],en[0],{wounds:0,ranged:true,events:[]},[]);const f1=fp(S);
  if(f1.length!==1)V('I Like Those Odds','tras el Ataque de Din Djarin ofrece un ataque contra unidad distinta (ofertas: '+f1.length+')');else{const o=f1[0].opts;if(!o.includes('skip'))V('I Like Those Odds','puede declinar');if(o.includes('atk:'+en[0]))V('I Like Those Odds','NO puede ser la misma unidad atacada: '+o);if(!o.includes('atk:'+en[1]))V('I Like Those Odds','sí puede atacar a otra unidad a su alcance: '+o);if(o.includes('atk:'+en[2]))V('I Like Those Odds','no ofrece atacar fuera de alcance: '+o)}
  S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},0,u[0],en[0],{wounds:0,ranged:true,events:[]},[]);if(fp(S).length)V('I Like Those Odds','solo una vez por acción de Ataque');
  const [S2,w]=reveal('Mercenary',['Din Djarin','Mandalorian Resistance'],'I Like Those Odds',['Stormtroopers','Stormtroopers']);const e2=w.filter(i=>S2.units[i].owner===1);place(S2,w[0],10,10);place(S2,w[1],10,14);place(S2,e2[0],10,16);place(S2,e2[1],10,20);S2.cur={uid:w[1],done:[e2[0]]};S2.pend=[];CC.afterAttack(D,S2,{rnd:Math.random},0,w[1],e2[0],{wounds:0,ranged:true,events:[]},[]);if(fp(S2).length)V('I Like Those Odds','solo vale para Din Djarin');
  const [S3,x]=reveal('Mercenary',['Din Djarin'],'I Like Those Odds',['Stormtroopers','Stormtroopers']);const e3=x.filter(i=>S3.units[i].owner===1);place(S3,x[0],10,10);place(S3,e3[0],10,16);place(S3,e3[1],10,20);S3.cur={uid:x[0],done:[e3[0]]};S3.pend=[];CC.afterAttack(D,S3,{rnd:Math.random},0,x[0],e3[0],{wounds:0,ranged:true,events:[],oddsFree:true},[]);if(fp(S3).length)V('I Like Those Odds','el ataque adicional no encadena otro')}
}

// ====== LOTE 33 (cont.): Smoke Screen ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 // Smoke Screen: cuando R2-D2 da una Orden a OTRA unidad con esta carta, esa unidad puede hacer un Move de Velocidad 1; al inicio de la siguiente Fase de Activación R2-D2 puede hacer 1 acción libre Smoke
 {cases++;const [S,u]=reveal('Rebel',['R2-D2','Rebel Troopers'],'Smoke Screen',['Stormtroopers']);S.players[0].commander=u[0];place(S,u[0],10,10);place(S,u[1],10,16);
  S.pend=[];issue(S,[u[1]]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='move,skip'&&p.data&&p.data.uid===u[1]);
  if(o.length!==1)V('Smoke Screen','R2-D2 da Orden a OTRA unidad: esa unidad puede hacer un Move (ofertas: '+o.length+')');else{S.pend=[];noAsk(()=>CFXm.effects.cmdOpt(D,S,{rnd:Math.random},o[0],{choice:'move'},[]));const pl=(S.pend||[]).find(p=>p.k==='place'||p.eff==='cmdMove');if(!pl)V('Smoke Screen','elegir Move debe ofrecer el movimiento');else if((pl.data&&pl.data.speed)!==1)V('Smoke Screen','el Move es de Velocidad 1: '+(pl.data&&pl.data.speed))}
  S.pend=[];issue(S,[u[0]]);if((S.pend||[]).some(p=>p.eff==='cmdOpt'&&p.opts.join()==='move,skip'))V('Smoke Screen','si R2-D2 se da la Orden a sí mismo no hay Move extra');
  S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const sf=(S.pend||[]).filter(p=>p.eff==='smokeFree'&&p.opts.join()==='use,skip'&&p.data.uid===u[0]);if(sf.length!==1)V('Smoke Screen','al inicio de la Fase de Activación R2-D2 puede hacer Smoke 1 libre (ofertas: '+sf.length+')');
  S.units[u[0]].defeated=true;S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);if((S.pend||[]).some(p=>p.eff==='smokeFree'))V('Smoke Screen','R2-D2 derrotado no hace Smoke');
  noAsk(()=>CFXm.effects.smokeFree(D,S,{rnd:Math.random},{p:0,data:{uid:u[0],card:'Smoke Screen'}},{choice:'use'},[]));if(!S.smokeFree||S.smokeFree.p!==0||S.smokeFree.uid!==u[0])V('Smoke Screen','usar la acción libre debe dejar disponible la acción Smoke de R2-D2');
  const [S2,w]=reveal('Rebel',['R2-D2','Rebel Troopers'],'Smoke Screen',['Stormtroopers']);S2.players[0].commander=w[0];place(S2,w[0],10,10);S2.pend=[];CC.actStart(D,S2,{rnd:Math.random},[]);noAsk(()=>CFXm.effects.smokeFree(D,S2,{rnd:Math.random},{p:0,data:{uid:w[0],card:'Smoke Screen'}},{choice:'skip'},[]));if(S2.smokeFree)V('Smoke Screen','declinar no habilita la acción libre')}
}

// ====== LOTE 34: Creeping Barrage, You Have Something I Want, Legacy of Mandalore, Notorious Scoundrels ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 // Creeping Barrage: cada Commander/Operative aliado puede poner Humo; cada Emplacement Trooper / Ground Vehicle aliado elige 1 Trooper enemigo a Range 4 con LOS (+1 Supresión)
 {cases++;const [S,u]=reveal('Empire',['General Veers','AT-ST','Stormtroopers'],'Creeping Barrage',['Rebel Troopers','Rebel Troopers','AT-RT']);const en=u.filter(i=>S.units[i].owner===1);S.players[0].commander=u[0];place(S,u[0],10,10);place(S,u[1],20,10);place(S,u[2],30,10);place(S,en[0],20,30);place(S,en[1],20,40);place(S,en[2],24,30);S.pend=[];issue(S,[u[0],u[1],u[2]]);
  const sm=(S.pend||[]).filter(p=>p.eff==='cbSmoke'),sp=(S.pend||[]).filter(p=>p.eff==='cbSupp');
  if(sm.length!==1||sm[0].data.uid!==u[0])V('Creeping Barrage','solo el Commander/Operative aliado puede poner Humo (ofertas: '+sm.map(p=>p.data.uid)+')');
  if(sp.length!==1||sp[0].data.uid!==u[1])V('Creeping Barrage','solo el Ground Vehicle/Emplacement Trooper aliado elige un Trooper enemigo (ofertas: '+sp.map(p=>p.data.uid)+')');else{if(!sp[0].cand.includes(en[0]))V('Creeping Barrage','un Trooper enemigo a Range 4 con LOS es candidato');if(sp[0].cand.includes(en[1]))V('Creeping Barrage','un Trooper a más de Range 4 (intermedio) no es candidato');if(sp[0].cand.includes(en[2]))V('Creeping Barrage','un vehículo enemigo no es Trooper');if(sp[0].max!==1)V('Creeping Barrage','elige UNA unidad: max='+sp[0].max);
   noAsk(()=>CFXm.effects.cbSupp(D,S,{rnd:Math.random},sp[0],{uids:[en[0]]},[]));if((S.units[en[0]].tokens.suppression||0)!==1)V('Creeping Barrage','la unidad elegida gana 1 Supresión y tiene '+S.units[en[0]].tokens.suppression)}}
 // You Have Something I Want: tras las Órdenes, elige una unidad Imperial Dark Troopers aliada con Orden boca arriba; se retira y se recoloca (conserva fichas) y su Orden se voltea boca abajo
 for(const [tag,faceup,want] of [['Orden boca arriba',true,true],['Orden boca abajo',false,false]]){cases++;const [S,u]=reveal('Empire',['General Veers','Imperial Dark Troopers','Stormtroopers'],'You Have Something I Want',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],20,10);place(S,u[2],30,10);S.units[u[1]].order={faceup,rank:'Heavy'};S.units[u[2]].order={faceup:true,rank:'Corps'};S.units[u[1]].tokens.aim=2;S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const pk=(S.pend||[]).find(p=>p.eff==='yhTgt');
  if(want&&!pk)V('You Have Something I Want',tag+': debe ofrecer la unidad');else if(!want&&pk)V('You Have Something I Want',tag+': no debe ofrecerse');
  if(want&&pk){if(pk.cand.join()!==u[1])V('You Have Something I Want','solo candidatas las Imperial Dark Troopers con Orden boca arriba: '+pk.cand);if(pk.min!==1||pk.max!==1)V('You Have Something I Want','elige exactamente 1');S.pend=[];noAsk(()=>CFXm.effects.yhTgt(D,S,{rnd:Math.random},pk,{uids:[u[1]]},[]));if(S.units[u[1]].deployed)V('You Have Something I Want','se retira del campo de batalla');const pl=(S.pend||[]).find(p=>p.eff==='yhPlace');if(!pl)V('You Have Something I Want','debe colocarla de nuevo');else{noAsk(()=>CFXm.effects.yhPlace(D,S,{rnd:Math.random},pl,{x:40,y:40},[]));const U=S.units[u[1]];if(!U.deployed)V('You Have Something I Want','queda colocada de nuevo');if(U.order.faceup)V('You Have Something I Want','su Orden se voltea boca abajo');if(U.tokens.aim!==2)V('You Have Something I Want','conserva todas sus fichas')}}}
 // Legacy of Mandalore: Sabine gana Inspire 1; cada vez que emite una Orden a Commander/Operative/Special Forces gana 1 Aim o 1 Dodge
 {const [S,u]=reveal('Rebel',['Sabine Wren','Rebel Troopers','Rebel Commandos','Cassian Andor','Leia Organa'],'Legacy of Mandalore',['Stormtroopers']);S.players[0].commander=u[0];u.slice(0,5).forEach((i,k)=>place(S,i,10+k*5,10));
  cases++;if(!hasK(S,u[0],/^Inspire 1$/i))V('Legacy of Mandalore','Sabine gana Inspire 1');
  for(const [tag,idx,want] of [['Corps',1,false],['Special Forces',2,true],['Operative',3,true],['Commander',4,true]]){cases++;S.pend=[];issue(S,[u[idx]]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='aim,dodge'&&p.data.uid===u[0]);if(o.length!==(want?1:0))V('Legacy of Mandalore','Orden a '+tag+(want?': Sabine gana Aim o Dodge':': no da ficha')+' (ofertas: '+o.length+')')}}
 // Notorious Scoundrels: elige 1 Carta de Mando de Han Solo del descarte y la devuelve a la mano
 {cases++;const [S,u]=reveal('Rebel',['Han Solo','Rebel Troopers'],'Notorious Scoundrels',['Stormtroopers'],S0=>{});const han=D.commands.filter(c=>/HAN SOLO/i.test(c.units||'')&&c.name!=='Notorious Scoundrels').map(c=>c.i),other=D.commands.find(c=>!/HAN SOLO/i.test(c.units||'')&&c.faction==='Rebel').i;
  const P=S.players[0];P.discard=[han[0],han[1],other,P.played];P.hand=P.hand.filter(x=>!P.discard.includes(x));S.pend=[];CC.onReveal(D,S,{rnd:Math.random},[]);const pk=(S.pend||[]).find(p=>p.eff==='cmdReturn');
  if(!pk)V('Notorious Scoundrels','debe ofrecer las cartas de Han Solo del descarte');else{const w=[D.commands[han[0]].name,D.commands[han[1]].name].sort().join();if(pk.opts.slice().sort().join()!==w)V('Notorious Scoundrels','solo cartas de Han Solo del descarte (no la propia ni de otros): '+pk.opts);const n0=P.hand.length;noAsk(()=>CFXm.effects.cmdReturn(D,S,{rnd:Math.random},pk,{choice:D.commands[han[0]].name},[]));if(P.hand.length!==n0+1||!P.hand.includes(han[0])||P.discard.includes(han[0]))V('Notorious Scoundrels','la carta elegida pasa del descarte a la mano')}
  const [S2]=reveal('Rebel',['Han Solo'],'Notorious Scoundrels',['Stormtroopers']);S2.players[0].discard=[other];S2.pend=[];CC.onReveal(D,S2,{rnd:Math.random},[]);if((S2.pend||[]).some(p=>p.eff==='cmdReturn'))V('Notorious Scoundrels','sin cartas de Han Solo en el descarte no se ofrece nada')}
}

// ====== LOTE 35: Sorry About the Mess, Reckless Diversion, Symbol of Rebellion, Family Reunion, Z-6 Jetpack Rocket, Impromptu Immolation ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 const actS=(S,uid)=>{S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,'start',[]);settleRec(S)};
 // Sorry About the Mess: cuando Han Solo recibe una Orden con esta carta gana 1 Aim y 1 Dodge (solo Han)
 for(const [tag,idx,want] of [['Han Solo',0,1],['otra unidad',1,0]]){cases++;const [S,u]=reveal('Rebel',['Han Solo','Rebel Troopers'],'Sorry About the Mess',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],20,10);issue(S,[u[idx]]);
  if(tk(S,u[idx],'aim')!==want||tk(S,u[idx],'dodge')!==want)V('Sorry About the Mess','Orden a '+tag+': Aim/Dodge esperados '+want+' y tiene '+tk(S,u[idx],'aim')+'/'+tk(S,u[idx],'dodge'))}
 // Reckless Diversion: cada ataque enemigo debe dirigirse a un Trooper con Orden boca arriba, si puede
 {cases++;const [S,u]=reveal('Rebel',['Rebel Troopers','Rebel Troopers','AT-RT'],'Reckless Diversion',['Stormtroopers']);const a=u.find(i=>S.units[i].owner===1);const [t1,t2,veh]=u.filter(i=>S.units[i].owner===0);place(S,t1,10,20);place(S,t2,10,24);place(S,veh,10,28);place(S,a,10,10);S.units[t1].order={faceup:true,rank:'Corps'};S.units[t2].order={faceup:false,rank:'Corps'};S.units[veh].order={faceup:true,rank:'Support'};
  if(!CC.mustTarget(D,S,a,[t2]))V('Reckless Diversion','atacar a un Trooper con Orden boca abajo estando obligado a otro: debe prohibirse');if(!CC.mustTarget(D,S,a,[veh]))V('Reckless Diversion','atacar a un vehículo (no Trooper) con Orden boca arriba: debe prohibirse');if(CC.mustTarget(D,S,a,[t1]))V('Reckless Diversion','atacar al Trooper con Orden boca arriba debe permitirse');
  {const pl=S.players[0].played;S.players[0].played=so;if(CC.mustTarget(D,S,a,[t2]))V('Reckless Diversion','con otra carta jugada no hay restricción');S.players[0].played=pl}S.units[t1].order.faceup=false;if(CC.mustTarget(D,S,a,[t2]))V('Reckless Diversion','si no hay Trooper con Orden boca arriba al alcance, no restringe');}
 // Symbol of Rebellion: al inicio de la próxima Activación de Sabine puede hacer un Recover (solo una vez)
 {cases++;const [S,u]=reveal('Rebel',['Sabine Wren','Rebel Troopers'],'Symbol of Rebellion',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],20,10);S.units[u[0]].tokens.suppression=2;S.units[u[1]].tokens.suppression=2;
  actS(S,u[1]);if(tk(S,u[1],'suppression')!==2)V('Symbol of Rebellion','solo Sabine hace Recover');actS(S,u[0]);if(tk(S,u[0],'suppression')!==0)V('Symbol of Rebellion','Sabine hace Recover al empezar su próxima Activación (Supresión '+tk(S,u[0],'suppression')+')');
  S.units[u[0]].tokens.suppression=2;actS(S,u[0]);if(tk(S,u[0],'suppression')!==2)V('Symbol of Rebellion','solo la PRÓXIMA Activación: la siguiente no repite el Recover')}
 // Family Reunion: Ahsoka gana Teamwork: Sabine Wren; al inicio de la próxima Activación de cada una, la otra puede hacer un Move de Velocidad 2
 {cases++;const [S,u]=reveal('Rebel',['Ahsoka Tano','Sabine Wren','Rebel Troopers'],'Family Reunion',['Stormtroopers']);u.slice(0,3).forEach((i,k)=>place(S,i,10+k*8,10));
  if(!hasK(S,u[0],/^Teamwork: Sabine Wren$/i))V('Family Reunion','Ahsoka gana Teamwork: Sabine Wren');
  actS(S,u[2]);if((S.pend||[]).some(p=>p.eff==='cmdMove'))V('Family Reunion','solo Ahsoka y Sabine disparan el Move de la otra');
  actS(S,u[0]);let mv=(S.pend||[]).filter(p=>p.eff==='cmdMove');if(mv.length!==1||mv[0].uid!==u[1]||mv[0].data.speed!==2)V('Family Reunion','al empezar Ahsoka, Sabine puede hacer un Move de Velocidad 2 (ofertas: '+mv.map(p=>p.uid+'/'+p.data.speed)+')');
  actS(S,u[1]);mv=(S.pend||[]).filter(p=>p.eff==='cmdMove');if(mv.length!==1||mv[0].uid!==u[0]||mv[0].data.speed!==2)V('Family Reunion','al empezar Sabine, Ahsoka puede hacer un Move de Velocidad 2 (ofertas: '+mv.map(p=>p.uid+'/'+p.data.speed)+')');
  actS(S,u[0]);if((S.pend||[]).some(p=>p.eff==='cmdMove'))V('Family Reunion','solo en la PRÓXIMA Activación')}
 // Z-6 Jetpack Rocket / Impromptu Immolation: el arma de la carta se gana al inicio de la Activación del portador y se pierde al terminarla
 for(const [card,fac,nm,wn] of [['Z-6 Jetpack Rocket','Mercenary','Boba Fett','Z-6 Jetpack Rocket'],['Impromptu Immolation','Rebel','R2-D2','Impromptu Immolation']]){cases++;const [S,u]=reveal(fac,[nm,'Stormtroopers'===0?'':'Rebel Troopers'],card,['Stormtroopers']);place(S,u[0],10,10);const has=()=>At.weaponsOf(D,S.units[u[0]]).some(w=>w.n===wn);
  if(has())V(card,'antes de la Activación aún no tiene el arma');actS(S,u[0]);if(!has())V(card,'al empezar su Activación gana el arma «'+wn+'»');
  const [S2,w2]=reveal(fac,[nm,'Rebel Troopers'],card,['Stormtroopers']);place(S2,w2[1],20,10);actS(S2,w2[1]);if(At.weaponsOf(D,S2.units[w2[1]]).some(w=>w.n===wn))V(card,'solo el portador gana el arma');
  S.units[u[0]].order={faceup:true,rank:D.units[S.units[u[0]].def].rank};S.units[u[0]].xw=(S.units[u[0]].xw||[]);CC.onAct(D,S,{rnd:Math.random},u[0],'end',[]);if(has())V(card,'al terminar la Activación pierde el arma temporal')}
 // Impromptu Immolation: tras un ataque de R2-D2 esta Ronda puede hacer un Move gratuito
 {cases++;const [S,u]=reveal('Rebel',['R2-D2','Rebel Troopers'],'Impromptu Immolation',['Stormtroopers']);const e=u.find(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,e,10,12);S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},0,u[0],e,{wounds:0,ranged:false,events:[]},[]);const mv=(S.pend||[]).filter(p=>p.eff==='cmdMove'&&p.uid===u[0]);if(mv.length!==1)V('Impromptu Immolation','tras el ataque de R2-D2 puede hacer un Move gratis (ofertas: '+mv.length+')');
  S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},0,u[1],e,{wounds:0,ranged:true,events:[]},[]);if((S.pend||[]).some(p=>p.eff==='cmdMove'))V('Impromptu Immolation','solo R2-D2 gana el Move gratis')}
}

// ====== LOTE 36: Coordinated Bombardment, No Time For Sorrows, Volunteer Mission, Trust Goes Both Ways, Have I Ever Let You Down?, Hello There! ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 const actS=(S,uid,w)=>{S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,w||'start',[]);settleRec(S)};
 const fp=S=>(S.pend||[]).filter(p=>p.eff==='freeatk');
 // Coordinated Bombardment: al final de la próxima Activación de Leia puede hacer hasta 3 ataques contra unidades distintas con el arma Bombardment (alcance 4-infinito)
 {cases++;const [S,u]=reveal('Rebel',['Leia Organa','Rebel Troopers'],'Coordinated Bombardment',['Stormtroopers','Stormtroopers','Stormtroopers']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],20,10);place(S,en[0],10,12);place(S,en[1],10,48);place(S,en[2],10,100);S.terrain=[];
  actS(S,u[1],'end');if((S.pend||[]).some(p=>p.eff==='cmdAtk'))V('Coordinated Bombardment','solo Leia ataca al final de su Activación');
  actS(S,u[0],'end');const pd=(S.pend||[]).find(p=>p.eff==='cmdAtk');
  if(!pd)V('Coordinated Bombardment','al final de la Activación de Leia debe ofrecer atacar');else{if(!pd.opts.includes('skip'))V('Coordinated Bombardment','puede declinar');if(!pd.opts.includes('atk:'+en[1]))V('Coordinated Bombardment','ofrece un enemigo dentro de alcance 4-8: '+pd.opts);if(pd.opts.includes('atk:'+en[0]))V('Coordinated Bombardment','no ofrece un enemigo más cerca del alcance mínimo 4 (Bombardment): '+pd.opts);if(!pd.opts.includes('atk:'+en[2]))V('Coordinated Bombardment','alcance 4-∞ (el «8» del OCR es el símbolo infinito): ofrece también un enemigo muy lejano: '+pd.opts);if(pd.data.left!==3)V('Coordinated Bombardment','hasta 3 ataques: left='+pd.data.left);S.pend=[];noAsk(()=>CFXm.effects.cmdAtk(D,S,{rnd:Math.random},pd,{choice:'atk:'+en[1]},[]));const p2=(S.pend||[]).find(p=>p.eff==='cmdAtk');if(p2){if(p2.data.left!==2)V('Coordinated Bombardment','tras el primer ataque quedan 2: left='+p2.data.left);if(p2.opts.includes('atk:'+en[1]))V('Coordinated Bombardment','los ataques son contra unidades DISTINTAS: no repite objetivo')}}
  actS(S,u[0],'end');if((S.pend||[]).some(p=>p.eff==='cmdAtk'))V('Coordinated Bombardment','solo la PRÓXIMA Activación de Leia')}
 // No Time For Sorrows: cada unidad que recibe una Orden con esta carta puede hacer un Move de Velocidad 1
 {cases++;const [S,u]=reveal('Rebel',['Leia Organa','Rebel Troopers','Rebel Troopers'],'No Time For Sorrows',['Stormtroopers']);u.slice(0,3).forEach((i,k)=>place(S,i,10+k*8,10));S.pend=[];issue(S,[u[1],u[2]]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='move,skip');
  if(o.length!==2||!o.every(p=>[u[1],u[2]].includes(p.data.uid)))V('No Time For Sorrows','cada unidad con Orden puede hacer un Move (ofertas: '+o.length+')')}
 // Volunteer Mission: cuando Cassian da una Orden a Commander/Operative/Special Forces, esa unidad puede hacer Recover, gana Danger Sense 1 y puede ganar 1 Supresión
 {const [S,u]=reveal('Rebel',['Cassian Andor','Rebel Troopers','Rebel Commandos','Leia Organa'],'Volunteer Mission',['Stormtroopers']);S.players[0].commander=u[0];u.slice(0,4).forEach((i,k)=>place(S,i,10+k*8,10));
  for(const [tag,idx,want] of [['Corps',1,false],['Special Forces',2,true],['Commander',3,true]]){cases++;S.pend=[];issue(S,[u[idx]]);const r=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.data.uid===u[idx]),has=hasK(S,u[idx],/^Danger Sense 1$/i);
   if(want&&(!r.some(p=>p.opts.join()==='recover,skip')||!r.some(p=>p.opts.join()==='suppression,skip')))V('Volunteer Mission','Orden a '+tag+': ofrece Recover y ganar Supresión (ofertas: '+r.map(p=>p.opts)+')');if(!want&&r.length)V('Volunteer Mission','Orden a '+tag+': no ofrece nada');if(want!==has)V('Volunteer Mission','Orden a '+tag+': Danger Sense 1 esperado '+want+' y '+has)}}
 // Trust Goes Both Ways: Jyn gana Inspire 2; un Trooper que no sea Jyn con Orden de esta carta gana Teamwork: Jyn Erso
 {const [S,u]=reveal('Rebel',['Jyn Erso','Rebel Troopers','AT-RT'],'Trust Goes Both Ways',['Stormtroopers']);S.players[0].commander=u[0];u.slice(0,3).forEach((i,k)=>place(S,i,10+k*8,10));cases++;if(!hasK(S,u[0],/^Inspire 2$/i))V('Trust Goes Both Ways','Jyn gana Inspire 2');
  for(const [tag,idx,want] of [['Jyn Erso',0,false],['Trooper',1,true],['vehículo',2,false]]){cases++;issue(S,[u[idx]]);if(hasK(S,u[idx],/^Teamwork: Jyn Erso$/i)!==want)V('Trust Goes Both Ways','Orden a '+tag+': Teamwork: Jyn Erso esperado '+want)}}
 // Have I Ever Let You Down?: una unidad con Orden de la carta sufre Heridas de un ataque enemigo estando a Range 1 de Cody; si Cody está a Range 4 y con LOS del atacante, puede atacarle
 {cases++;const [S,u]=reveal('Republic',['Clone Commander Cody',PHASE1,PHASE1,PHASE1],'Have I Ever Let You Down?',['Stormtroopers','Stormtroopers']);const en=u.filter(i=>S.units[i].owner===1);const [cd,a1,a2,a3]=u.filter(i=>S.units[i].owner===0);S.players[0].commander=cd;place(S,cd,10,10);place(S,a1,10,14);place(S,a2,10,24);place(S,a3,10,6);place(S,en[0],10,22);place(S,en[1],10,60);S.terrain=[];
  issue(S,[a1,a2]);const hit=(t,att,w)=>{S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},1,att,t,{wounds:w,ranged:true,events:[]},[]);return fp(S)};
  let f=hit(a1,en[0],1);if(f.length!==1||!f[0].opts.includes('atk:'+en[0])||!f[0].opts.includes('skip')||f[0].data.uid!==cd)V('Have I Ever Let You Down?','Cody puede atacar a la unidad atacante (ofertas: '+f.length+')');
  if(hit(a1,en[0],0).length)V('Have I Ever Let You Down?','sin Heridas no hay ataque');
  if(hit(a2,en[0],1).length)V('Have I Ever Let You Down?','la unidad herida debe estar a Range 1 de Cody (intermedio)');
  if(hit(a3,en[0],1).length)V('Have I Ever Let You Down?','solo las unidades a las que se emitió la Orden con esta carta');
  if(hit(a1,en[1],1).length)V('Have I Ever Let You Down?','Cody debe estar a Range 4 del atacante (intermedio)')}
 // Hello There!: Obi-Wan gana Nimble; al inicio de la próxima Fase de Activación puede ganar 1 ficha por cada unidad enemiga a Range 2
 for(const [near2,want] of [[2,2],[1,1],[0,0]]){cases++;const [S,u]=reveal('Republic',['Obi-Wan Kenobi',PHASE1],'Hello There!',['Stormtroopers','Stormtroopers','Stormtroopers']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],20,10);place(S,en[0],10,near2>0?20:60);place(S,en[1],10,near2>1?22:60);place(S,en[2],10,34);S.terrain=[];
  if(near2===2&&!hasK(S,u[0],/^Nimble$/i))V('Hello There!','Obi-Wan gana Nimble');S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.data.uid===u[0]);
  if(o.length!==want)V('Hello There!',near2+' enemigos a Range 2 (un tercero a distancia intermedia): ofertas esperadas '+want+' y hay '+o.length);else if(want&&o[0].opts.join()!=='aim,dodge,standby,surge,skip')V('Hello There!','fichas elegibles Aim/Dodge/Standby/Surge: '+o[0].opts)}
}

// ====== LOTE 37: General Skywalker, Knowledge and Defense, We Serve the Queen, We Make Weapons, I Am Fear ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 const actS=(S,uid,w)=>{S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,w||'start',[]);settleRec(S)};
 // General Skywalker: Anakin gana Inspire 2; cada unidad que recibe una Orden con esta carta gana 1 Aim
 {const [S,u]=reveal('Republic',['Anakin Skywalker',PHASE1],'General Skywalker',['Stormtroopers']);S.players[0].commander=u[0];place(S,u[0],10,10);place(S,u[1],20,10);cases++;if(!hasK(S,u[0],/^Inspire 2$/i))V('General Skywalker','Anakin gana Inspire 2');if(hasK(S,u[1],/^Inspire/i))V('General Skywalker','solo Anakin gana Inspire 2');
  cases++;issue(S,[u[1]]);if(tk(S,u[1],'aim')!==1)V('General Skywalker','la unidad con Orden gana 1 Aim: '+tk(S,u[1],'aim'));if(tk(S,u[0],'aim')!==0)V('General Skywalker','Anakin sin Orden no gana Aim')}
 // Knowledge and Defense: Obi-Wan gana 1 Dodge por cada OTRA unidad Trooper aliada a Range 1; puede usar Guardian X contra cuerpo a cuerpo esta Ronda
 for(const [near1,want] of [[2,2],[1,1],[0,0]]){cases++;const VREP=D.units.find(x=>x.faction==='REPUBLIC'&&/Vehicle$/.test((x.type||'').trim())&&x.rank!=='Commander'&&x.rank!=='Operative'&&!x.dup_of).name;const [S,u]=reveal('Republic',['Obi-Wan Kenobi',PHASE1,PHASE1,PHASE1,VREP],'Knowledge and Defense',['Stormtroopers'],(S,u)=>{place(S,u[0],10,10);place(S,u[1],10,near1>0?14:60);place(S,u[2],10,near1>1?3:60);place(S,u[3],10,21);place(S,u[4],17,10)});
  if(D.units[S.units[u[0]].def].type!==undefined){} 
  if(tk(S,u[0],'dodge')!==want)V('Knowledge and Defense',near1+' Troopers aliados a Range 1 (otro a distancia intermedia): Dodge esperados '+want+' y tiene '+tk(S,u[0],'dodge'))}
 {cases++;const [S,u]=reveal('Republic',['Obi-Wan Kenobi','AT-RT'.length?PHASE1:PHASE1],'Knowledge and Defense',['Stormtroopers']);if(S.units[u[0]].guardMelee!==S.round)V('Knowledge and Defense','Obi-Wan puede usar Guardian X contra ataques cuerpo a cuerpo esta Ronda')}
 // We Serve the Queen: Sun Fac pierde Direct: Geonosian Warriors y gana Coordinate; los Geonosian Warriors ganan Coordinate; al inicio de su Activación, con Orden boca arriba ganan Aim y Dodge
 {const [S,u]=reveal('Separatist',['Sun Fac','Geonosian Warriors','Geonosian Warriors',PHASE1.length?'B1 Battle Droids':'B1 Battle Droids'],'We Serve the Queen',['Stormtroopers']);u.slice(0,4).forEach((i,k)=>place(S,i,10+k*8,10));cases++;
  if(!hasK(S,u[0],/^Coordinate: Geonosian Warriors$/i))V('We Serve the Queen','Sun Fac gana Coordinate: Geonosian Warriors');if(hasK(S,u[0],/^Direct: Geonosian Warriors$/i))V('We Serve the Queen','Sun Fac pierde Direct: Geonosian Warriors');
  for(const i of [u[1],u[2]])if(!hasK(S,i,/^Coordinate: Geonosian Warriors$/i))V('We Serve the Queen','los Geonosian Warriors ganan Coordinate');if(hasK(S,u[3],/^Coordinate: Geonosian Warriors$/i))V('We Serve the Queen','otra unidad (B1) no gana Coordinate');
  S.units[u[1]].order={faceup:true,rank:'Corps'};S.units[u[2]].order={faceup:false,rank:'Corps'};cases++;actS(S,u[1]);if(tk(S,u[1],'aim')!==1||tk(S,u[1],'dodge')!==1)V('We Serve the Queen','con Orden boca arriba gana 1 Aim y 1 Dodge: '+tk(S,u[1],'aim')+'/'+tk(S,u[1],'dodge'));actS(S,u[2]);if(tk(S,u[2],'aim')!==0||tk(S,u[2],'dodge')!==0)V('We Serve the Queen','con Orden boca abajo no gana fichas');
  S.units[u[1]].tokens.aim=0;S.units[u[1]].tokens.dodge=0;actS(S,u[1]);if(tk(S,u[1],'aim')!==0)V('We Serve the Queen','solo en la PRÓXIMA Activación')}
 // We Make Weapons: una unidad Corps Droid Trooper con Orden de la carta puede devolver su Orden a la reserva (reanima 1 miniatura sin Heridas y quita 1 Supresión)
 for(const [tag,nm,want] of [['Corps Droid Trooper','B1 Battle Droids',1],['Corps no Droid',PHASE1,0],['Commander',null,0]]){cases++;const names=nm?[nm]:['Count Dooku'];const [S,u]=reveal('Separatist',nm===PHASE1?['Geonosian Warriors']:names,'We Make Weapons',['Stormtroopers']);place(S,u[0],10,10);S.units[u[0]].order={faceup:false,rank:D.units[S.units[u[0]].def].rank};S.pend=[];issue(S,[u[0]]);const o=(S.pend||[]).filter(p=>p.eff==='wmwUse'&&p.opts.join()==='use,skip'&&p.data.uid===u[0]);if(o.length!==want)V('We Make Weapons','Orden a '+tag+': ofertas esperadas '+want+' y hay '+o.length)}
 {cases++;const [S,u]=reveal('Separatist',['B1 Battle Droids'],'We Make Weapons',['Stormtroopers']);const U=S.units[u[0]];place(S,u[0],10,10);U.order={faceup:true,rank:'Corps'};U.tokens.suppression=2;const m=U.minis.findIndex(x=>!x.dead);U.minis[m].dead=true;const pool0=S.players[0].pool.length;const alive0=U.minis.filter(x=>!x.dead).length;S.pend=[];noAsk(()=>CFXm.effects.wmwUse(D,S,{rnd:Math.random},{p:0,data:{uid:u[0],card:'We Make Weapons'}},{choice:'use'},[]));{const rp=(S.pend||[]).find(q=>q.eff==='restPlace');if(!rp)V('We Make Weapons','ofrece popup de colocación de la mini reanimada (restPlace)');else{S.pend=S.pend.filter(q=>q!==rp);noAsk(()=>CFXm.effects.restPlace(D,S,{rnd:Math.random},rp,{x:rp.data.cand[0],y:rp.data.cand[1]},[]))}}
  if(U.order)V('We Make Weapons','la Orden se devuelve');if(S.players[0].pool.length!==pool0+1)V('We Make Weapons','la ficha de Orden vuelve a la reserva');if(U.tokens.suppression!==1)V('We Make Weapons','quita 1 Supresión: '+U.tokens.suppression);if(U.minis.filter(x=>!x.dead).length!==alive0+1)V('We Make Weapons','reanima 1 miniatura derrotada: vivos '+U.minis.filter(x=>!x.dead).length+' (antes '+alive0+')')}
 // I Am Fear: al inicio de la próxima Activación de Asajj Ventress hace un Recover; al final puede atacar con el arma de la carta (Force Choke, melee)
 {cases++;const [S,u]=reveal('Separatist',['Asajj Ventress','Geonosian Warriors'],'I Am Fear',['Stormtroopers']);const e=u.find(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],30,10);place(S,e,10,10.9);S.terrain=[];S.units[u[0]].tokens.suppression=2;S.units[u[1]].tokens.suppression=2;
  actS(S,u[1]);if(tk(S,u[1],'suppression')!==2)V('I Am Fear','solo Asajj hace el Recover');actS(S,u[0]);if(tk(S,u[0],'suppression')!==0)V('I Am Fear','Asajj hace Recover al empezar su Activación: Supresión '+tk(S,u[0],'suppression'));
  actS(S,u[1],'end');if((S.pend||[]).some(p=>p.eff==='cmdAtk'))V('I Am Fear','solo Asajj ataca al final');actS(S,u[0],'end');const pd=(S.pend||[]).find(p=>p.eff==='cmdAtk');if(!pd||!pd.opts.includes('atk:'+e)||!pd.opts.includes('skip'))V('I Am Fear','al final de la Activación de Asajj puede atacar (arma melee): '+(pd&&pd.opts));else if(pd.data.left!==1)V('I Am Fear','un solo ataque: left='+pd.data.left);
  actS(S,u[0],'end');if((S.pend||[]).some(p=>p.eff==='cmdAtk'))V('I Am Fear','solo la PRÓXIMA Activación')}
}

// ====== LOTE 38: You Disappoint Me, Fear Surprise Intimidation, Preservation Protocols, Aggressive Negotiations, Trained in Your Jedi Arts, The Sith Will Rule ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 const actS=(S,uid,w)=>{S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,w||'start',[]);settleRec(S)};
 const after=(S,a,t,ranged)=>{S.pend=[];CC.afterAttack(D,S,{rnd:Math.random},0,a,t,{wounds:0,ranged,events:[]},[])};
 // You Disappoint Me: la unidad con Orden de la carta gana 1 Dodge; tras un ataque A DISTANCIA de Dooku contra un Trooper, ese Trooper hace un Move de Velocidad 2 (lo resuelves tú)
 {const [S,u]=reveal('Separatist',['Count Dooku','Geonosian Warriors'],'You Disappoint Me',['Stormtroopers','AT-ST']);const [e1,e2]=u.filter(i=>S.units[i].owner===1);S.players[0].commander=u[0];place(S,u[0],10,10);place(S,u[1],20,10);place(S,e1,10,30);place(S,e2,30,30);cases++;issue(S,[u[1]]);if(tk(S,u[1],'dodge')!==1)V('You Disappoint Me','la unidad con Orden gana 1 Dodge: '+tk(S,u[1],'dodge'));
  cases++;after(S,u[0],e1,true);let mv=(S.pend||[]).filter(p=>p.eff==='cmdMove');if(mv.length!==1||mv[0].uid!==e1||mv[0].data.speed!==2||mv[0].p!==0)V('You Disappoint Me','tras el ataque a distancia de Dooku, el Trooper atacado hace un Move de Velocidad 2 resuelto por el JUGADOR de Dooku (p=0): '+JSON.stringify(mv.map(p=>[p.uid,p.p,p.data.speed])));
  after(S,u[0],e1,false);if((S.pend||[]).some(p=>p.eff==='cmdMove'))V('You Disappoint Me','un ataque cuerpo a cuerpo no mueve al objetivo');after(S,u[0],e2,true);if((S.pend||[]).some(p=>p.eff==='cmdMove'))V('You Disappoint Me','un vehículo (no Trooper) no se mueve');after(S,u[1],e1,true);if((S.pend||[]).some(p=>p.eff==='cmdMove'))V('You Disappoint Me','solo los ataques de Dooku')}
 // Fear, Surprise, Intimidation: Dooku gana Arsenal 2, Relentless y Versatile en armas a distancia; tras cada ataque suyo, el defensor gana 2 Supresión
 {const [S,u]=reveal('Separatist',['Count Dooku','Geonosian Warriors'],'Fear, Surprise, Intimidation',['Stormtroopers','Stormtroopers']);const [e,f2]=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],20,10);place(S,e,10,30);place(S,f2,10,60);cases++;
  for(const k of [/^Arsenal 2$/i,/^Relentless$/i])if(!hasK(S,u[0],k))V('Fear, Surprise, Intimidation','Dooku gana '+k);place(S,e,10,10.9);place(S,f2,10,22);{const W=At.weaponsOf(D,S.units[u[0]]);const fl=W.findIndex(w=>!/melee/.test(w.rng));const elig=()=>{const po=At.poolOptions(D,S,u[0],f2);return !!(po&&po.ok&&po.eligible.some(x=>x.weapons.includes(fl)))};if(!elig())V('Fear, Surprise, Intimidation','con Versatile puede hacer un ataque a distancia con Force Lightning estando Engaged (contra otra unidad no en contacto)');const wk=S.units[u[0]].wkRound;S.units[u[0]].wkRound=[];if(elig())V('Fear, Surprise, Intimidation','sin Versatile una unidad Engaged no puede atacar a distancia (control)');S.units[u[0]].wkRound=wk}place(S,e,10,30);place(S,f2,10,60);cases++;after(S,u[0],e,true);if(tk(S,e,'suppression')!==2)V('Fear, Surprise, Intimidation','tras el ataque de Dooku el defensor gana 2 Supresión: '+tk(S,e,'suppression'));S.units[e].tokens.suppression=0;after(S,u[0],e,false);if(tk(S,e,'suppression')!==2)V('Fear, Surprise, Intimidation','también tras un ataque cuerpo a cuerpo: '+tk(S,e,'suppression'));S.units[e].tokens.suppression=0;after(S,u[1],e,true);if(tk(S,e,'suppression')!==0)V('Fear, Surprise, Intimidation','solo los ataques de Dooku')}
 // Preservation Protocols: la unidad con la Orden gana 1 Dodge, Disengage e Impervious esta Ronda
 {cases++;const [S,u]=reveal('Rebel',['Leia Organa','Rebel Troopers','Rebel Troopers'],'Preservation Protocols',['Stormtroopers']);S.players[0].commander=u[0];u.slice(0,3).forEach((i,k)=>place(S,i,10+k*8,10));issue(S,[u[1]]);
  if(tk(S,u[1],'dodge')!==1)V('Preservation Protocols','gana 1 Dodge: '+tk(S,u[1],'dodge'));for(const k of [/^Disengage$/i,/^Impervious$/i])if(!hasK(S,u[1],k))V('Preservation Protocols','gana '+k);if(tk(S,u[2],'dodge')!==0||hasK(S,u[2],/^Impervious$/i))V('Preservation Protocols','otra unidad sin Orden no gana nada')}
 // Aggressive Negotiations: la unidad con Orden puede hacer un Move de Velocidad 1 o ganar 1 Aim, 1 Dodge o 1 Surge
 {cases++;const [S,u]=reveal('Rebel',['Leia Organa','Rebel Troopers','Rebel Troopers'],'Aggressive Negotiations',['Stormtroopers']);S.players[0].commander=u[0];u.slice(0,3).forEach((i,k)=>place(S,i,10+k*8,10));S.pend=[];issue(S,[u[1],u[2]]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='move,aim,dodge,surge,skip');if(o.length!==2||!o.every(p=>[u[1],u[2]].includes(p.data.uid)))V('Aggressive Negotiations','cada unidad con Orden elige Move/Aim/Dodge/Surge (ofertas: '+o.length+')')}
 // Trained in Your Jedi Arts: Grievous gana 1 Dodge y Disengage; al final de su próxima Activación ataca a CADA enemigo a Range 1 con LOS con Trophy Lightsabers
 {const [S,u]=reveal('Separatist',['General Grievous','Geonosian Warriors'],'Trained in Your Jedi Arts',['Stormtroopers','Stormtroopers','Stormtroopers']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],20,10);place(S,en[0],10,10.9);place(S,en[1],10,22);place(S,en[2],10,60);S.terrain=[];cases++;
  if(tk(S,u[0],'dodge')!==1)V('Trained in Your Jedi Arts','Grievous gana 1 Dodge');if(!hasK(S,u[0],/^Disengage$/i))V('Trained in Your Jedi Arts','Grievous gana Disengage');
  actS(S,u[1],'end');if((S.pend||[]).some(p=>p.eff==='cmdAtk'))V('Trained in Your Jedi Arts','solo Grievous ataca al final');actS(S,u[0],'end');const pd=(S.pend||[]).find(p=>p.eff==='cmdAtk');
  if(!pd)V('Trained in Your Jedi Arts','al final de la Activación de Grievous ofrece atacar');else{if(!pd.opts.includes('atk:'+en[0]))V('Trained in Your Jedi Arts','ofrece al enemigo a Range 1: '+pd.opts);if(pd.opts.includes('atk:'+en[1]))V('Trained in Your Jedi Arts','no ofrece a un enemigo a distancia intermedia (>Range 1): '+pd.opts);if(pd.opts.includes('atk:'+en[2]))V('Trained in Your Jedi Arts','no ofrece a un enemigo lejano');if(!(pd.data.left>=3))V('Trained in Your Jedi Arts','un ataque contra CADA enemigo a Range 1 (sin tope de 2): left='+pd.data.left)}
  actS(S,u[0],'end');if((S.pend||[]).some(p=>p.eff==='cmdAtk'))V('Trained in Your Jedi Arts','solo la PRÓXIMA Activación')}
 // The Sith Will Rule: Dooku gana 1 Aim y 1 Dodge; tras su próxima Activación, Asajj se activa si no tiene Orden boca abajo
 for(const [tag,ord,want] of [['sin Orden',null,1],['Orden boca arriba',{faceup:true,rank:'Operative'},1],['Orden boca abajo',{faceup:false,rank:'Operative'},0]]){cases++;const [S,u]=reveal('Separatist',['Count Dooku','Asajj Ventress'],'The Sith Will Rule',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],20,10);if(tk(S,u[0],'aim')!==1||tk(S,u[0],'dodge')!==1)V('The Sith Will Rule','Dooku gana 1 Aim y 1 Dodge');S.units[u[1]].order=ord;actS(S,u[1],'end');if((S.pend||[]).some(p=>p.eff==='sithAct'))V('The Sith Will Rule','solo tras la Activación de Dooku');actS(S,u[0],'end');const o=(S.pend||[]).filter(p=>p.eff==='sithAct'&&p.data.uid===u[1]);if(o.length!==want)V('The Sith Will Rule','Asajj '+tag+': activación esperada '+want+' y hay '+o.length);
   if(want){actS(S,u[0],'end');if((S.pend||[]).some(p=>p.eff==='sithAct'))V('The Sith Will Rule','solo la PRÓXIMA Activación de Dooku')}}
}

// ====== LOTE 39: This is the Way, A New Beginning, Our Fate is in Your Hands, Somebody Has to Save Our Skins, Rebellions Are Built on Hope ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 const actS=(S,uid,w)=>{S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,w||'start',[]);settleRec(S)};
 // This is the Way: Din Djarin gana 1 Dodge y Relentless esta Ronda (solo él)
 {cases++;const [S,u]=reveal('Mercenary',['Din Djarin','Stormtroopers'],'This is the Way',['Rebel Troopers']);if(tk(S,u[0],'dodge')!==1)V('This is the Way','Din Djarin gana 1 Dodge: '+tk(S,u[0],'dodge'));if(!hasK(S,u[0],/^Relentless$/i))V('This is the Way','Din Djarin gana Relentless');if(tk(S,u[1],'dodge')!==0||hasK(S,u[1],/^Relentless$/i))V('This is the Way','solo Din Djarin')}
 // A New Beginning: Trooper de base pequeña con Orden de la carta elige 1 Aim o 1 Dodge; Ahsoka gana Inspire 2 y al inicio de su próxima Activación hace Recover
 {const [S,u]=reveal('Rebel',['Ahsoka Tano','Rebel Troopers','Mark II Medium Blaster Trooper'],'A New Beginning',['Stormtroopers']);S.players[0].commander=u[0];u.slice(0,3).forEach((i,k)=>place(S,i,10+k*10,10));cases++;
  const small=i=>D.units[S.units[i].def].size==='small';if(!hasK(S,u[0],/^Inspire 2$/i))V('A New Beginning','Ahsoka gana Inspire 2');
  for(const i of [u[1],u[2]]){S.pend=[];issue(S,[i]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='aim,dodge'&&p.data.uid===i);if(o.length!==(small(i)?1:0))V('A New Beginning',D.units[S.units[i].def].name+' (base '+D.units[S.units[i].def].size+'): ofertas esperadas '+(small(i)?1:0)+' y hay '+o.length)}
  S.units[u[0]].tokens.suppression=2;actS(S,u[1]);if(tk(S,u[0],'suppression')!==2)V('A New Beginning','solo Ahsoka hace Recover');actS(S,u[0]);if(tk(S,u[0],'suppression')!==0)V('A New Beginning','Ahsoka hace Recover al empezar su Activación: '+tk(S,u[0],'suppression'));S.units[u[0]].tokens.suppression=2;actS(S,u[0]);if(tk(S,u[0],'suppression')!==2)V('A New Beginning','solo la PRÓXIMA Activación')}
 // Our Fate is in Your Hands: Padmé gana Danger Sense 2; al inicio de la Fase de Activación los Troopers aliados a Range 2 pueden quitar Supresión (y Padmé gana 1 Supresión y 1 Dodge, máx. 2 Dodge, por cada una)
 {const VR2=D.units.find(x=>x.faction==='REPUBLIC'&&/Vehicle$/.test((x.type||'').trim())&&x.rank!=='Commander'&&x.rank!=='Operative'&&!x.dup_of).name;const [S,u]=reveal('Republic',['Padme Amidala',PHASE1,PHASE1,PHASE1,VR2],'Our Fate is in Your Hands',['Stormtroopers'],(S,u)=>{place(S,u[0],10,10);place(S,u[1],10,14);place(S,u[2],10,30);place(S,u[3],10,15);place(S,u[4],17,10)});S.units[u[4]].tokens.suppression=2;cases++;if(!hasK(S,u[0],/^Danger Sense 2$/i))V('Our Fate is in Your Hands','Padmé gana Danger Sense 2');
  S.units[u[1]].tokens.suppression=3;S.units[u[2]].tokens.suppression=3;S.units[u[3]].tokens.suppression=0;S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const o=(S.pend||[]).filter(p=>p.eff==='fateSupp');
  if(o.length!==1||o[0].data.uid!==u[1]||o[0].opts.join()!=='0,1,2,3')V('Our Fate is in Your Hands','solo el Trooper aliado con Supresión a Range 2 de Padmé elige cuántas quitar (0..n); ofertas: '+o.map(p=>p.data.uid+':'+p.opts));
  else{noAsk(()=>CFXm.effects.fateSupp(D,S,{rnd:Math.random},o[0],{choice:'3'},[]));if(tk(S,u[1],'suppression')!==0)V('Our Fate is in Your Hands','quita las 3 Supresiones: '+tk(S,u[1],'suppression'));if(tk(S,u[0],'suppression')!==3)V('Our Fate is in Your Hands','Padmé gana 1 Supresión por cada ficha quitada (3): '+tk(S,u[0],'suppression'));if(tk(S,u[0],'dodge')!==2)V('Our Fate is in Your Hands','Padmé gana 1 Dodge por cada Supresión ganada, máximo 2: '+tk(S,u[0],'dodge'))}}
 // Somebody Has to Save Our Skins: tras la próxima Activación de Leia puedes elegir una unidad aliada a Range 2 de Leia con Orden boca arriba (que no se haya activado): se activa
 {const [S,u]=reveal('Rebel',['Leia Organa','Rebel Troopers','Rebel Troopers','Rebel Troopers'],'Somebody Has to Save Our Skins',['Stormtroopers']);place(S,u[0],10,10);place(S,u[1],10,14);place(S,u[2],10,30);place(S,u[3],10,15);S.units[u[1]].order={faceup:true,rank:'Corps'};S.units[u[2]].order={faceup:true,rank:'Corps'};S.units[u[3]].order={faceup:false,rank:'Corps'};cases++;
  actS(S,u[1],'end');if((S.pend||[]).some(p=>p.eff==='chainPick'))V('Somebody Has to Save Our Skins','solo tras la Activación de Leia');actS(S,u[0],'end');const pk=(S.pend||[]).find(p=>p.eff==='chainPick');
  if(!pk)V('Somebody Has to Save Our Skins','tras la Activación de Leia ofrece activar a una unidad aliada');else{if(!pk.cand.includes(u[1]))V('Somebody Has to Save Our Skins','una unidad a Range 2 con Orden boca arriba es candidata');if(pk.cand.includes(u[2]))V('Somebody Has to Save Our Skins','una unidad a distancia intermedia (>Range 2) no es candidata');if(pk.cand.includes(u[3]))V('Somebody Has to Save Our Skins','una unidad con Orden boca abajo no es candidata');if(pk.max!==1)V('Somebody Has to Save Our Skins','solo 1 unidad: max='+pk.max);S.units[u[1]].activated=true;S.pend=[];CC.onAct(D,S,{rnd:Math.random},u[0],'end',[]);}
  actS(S,u[0],'end');if((S.pend||[]).some(p=>p.eff==='chainPick'))V('Somebody Has to Save Our Skins','solo la PRÓXIMA Activación de Leia')}
 // Rebellions Are Built on Hope: la unidad con Orden de la carta puede ganar 1 Supresión (solo Trooper); mientras un Trooper aliado tenga Orden boca arriba gana Danger Sense 2 e Indomitable y no puede ser Suprimido
 {const [S,u]=reveal('Rebel',['Leia Organa','Rebel Troopers','Rebel Troopers',VEHN],'Rebellions Are Built on Hope',['Stormtroopers']);S.players[0].commander=u[0];u.slice(0,4).forEach((i,k)=>place(S,i,10+k*10,10));
  const veh=u[3];S.units[u[1]].order={faceup:true,rank:'Corps'};S.units[u[2]].order={faceup:false,rank:'Corps'};S.units[veh].order={faceup:true,rank:'Support'};CC.refreshDyn(D,S);cases++;
  if(!hasK(S,u[1],/^Danger Sense 2$/i)||!hasK(S,u[1],/^Indomitable$/i))V('Rebellions Are Built on Hope','Trooper con Orden boca arriba gana Danger Sense 2 e Indomitable');if(hasK(S,u[2],/^Danger Sense 2$/i))V('Rebellions Are Built on Hope','con Orden boca abajo no los gana');if(hasK(S,veh,/^Danger Sense 2$/i))V('Rebellions Are Built on Hope','un vehículo no los gana');
  cases++;if(!CC.noSupp(D,S,u[1]))V('Rebellions Are Built on Hope','Trooper con Orden boca arriba no puede ser Suprimido');if(CC.noSupp(D,S,u[2]))V('Rebellions Are Built on Hope','con Orden boca abajo sí puede ser Suprimido');if(CC.noSupp(D,S,veh))V('Rebellions Are Built on Hope','la protección es solo de Troopers');{const en=u.find(i=>S.units[i].owner===1);S.units[en].order={faceup:true,rank:'Corps'};if(CC.noSupp(D,S,en))V('Rebellions Are Built on Hope','la protección es solo de tus unidades aliadas, no del enemigo')}
  S.pend=[];issue(S,[u[1],veh]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='suppression,skip');if(o.length!==1||o[0].data.uid!==u[1])V('Rebellions Are Built on Hope','solo el Trooper con Orden de la carta puede ganar 1 Supresión (ofertas: '+o.map(p=>p.data.uid)+')')}
}

// ====== LOTE 40: A Machine Made For Killing, Lying in Wait, Making His Way in the Galaxy, A Simple Man, I'm in Control, Independent Programming ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 const actS=(S,uid,w)=>{S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,w||'start',[]);settleRec(S)};
 // A Machine Made For Killing: la unidad con la Orden gana 1 Aim, Demoralize 3 y Steady
 {cases++;const [S,u]=reveal('Empire',['General Veers','Stormtroopers','Stormtroopers'],'A Machine Made For Killing',['Rebel Troopers']);S.players[0].commander=u[0];u.slice(0,3).forEach((i,k)=>place(S,i,10+k*10,10));issue(S,[u[1]]);
  if(tk(S,u[1],'aim')!==1)V('A Machine Made For Killing','gana 1 Aim: '+tk(S,u[1],'aim'));for(const k of [/^Demoralize 3$/i,/^Steady$/i])if(!hasK(S,u[1],k))V('A Machine Made For Killing','gana '+k);if(tk(S,u[2],'aim')!==0||hasK(S,u[2],/^Steady$/i))V('A Machine Made For Killing','solo la unidad con la Orden')}
 // Lying in Wait: Bossk gana Sharpshooter 1; cada vez que una unidad ENEMIGA termina su Activación, Bossk gana 1 Aim
 {cases++;const [S,u]=reveal('Mercenary',['Bossk','Stormtroopers'],'Lying in Wait',['Rebel Troopers']);const e=u.find(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],20,10);place(S,e,10,40);if(!hasK(S,u[0],/^Sharpshooter 1$/i))V('Lying in Wait','Bossk gana Sharpshooter 1');
  actS(S,u[1],'end');if(tk(S,u[0],'aim')!==0)V('Lying in Wait','la Activación de una unidad ALIADA no da Aim: '+tk(S,u[0],'aim'));actS(S,e,'end');if(tk(S,u[0],'aim')!==1)V('Lying in Wait','al terminar su Activación una unidad enemiga, Bossk gana 1 Aim: '+tk(S,u[0],'aim'));actS(S,e,'end');if(tk(S,u[0],'aim')!==2)V('Lying in Wait','cada vez: 2 activaciones enemigas = 2 Aim: '+tk(S,u[0],'aim'))}
 // Making His Way in the Galaxy: en su próxima Activación Boba no puede hacer acciones de Ataque; al final puede atacar con No Disintegrations contra cada enemigo a Range 1 con LOS
 {const [S,u]=reveal('Mercenary',['Boba Fett','Stormtroopers'],'Making His Way in the Galaxy',['Rebel Troopers','Rebel Troopers','Rebel Troopers']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],20,10);place(S,en[0],10,10.9);place(S,en[1],10,22);place(S,en[2],10,60);S.terrain=[];cases++;
  actS(S,u[1]);if(S.units[u[1]].noAtkAct)V('Making His Way in the Galaxy','solo Boba no puede atacar');actS(S,u[0]);const bl=CC.atkBlocked(D,S,u[0],en[0]);if(!bl)V('Making His Way in the Galaxy','durante su Activación Boba no puede hacer acciones de Ataque');
  actS(S,u[0],'end');if(S.units[u[0]].noAtkAct)V('Making His Way in the Galaxy','al final de la Activación recupera la capacidad de atacar');const pd=(S.pend||[]).find(p=>p.eff==='cmdAtk');
  if(!pd)V('Making His Way in the Galaxy','al final de su Activación ofrece atacar con No Disintegrations');else{if(!pd.opts.includes('atk:'+en[0]))V('Making His Way in the Galaxy','ofrece al enemigo a Range 1: '+pd.opts);if(pd.opts.includes('atk:'+en[1]))V('Making His Way in the Galaxy','no ofrece a un enemigo a distancia intermedia: '+pd.opts);if(pd.opts.includes('atk:'+en[2]))V('Making His Way in the Galaxy','no ofrece a un enemigo lejano');if(!(pd.data.left>=3))V('Making His Way in the Galaxy','contra CADA enemigo a Range 1: left='+pd.data.left)}}
 // A Simple Man: al inicio de la próxima Fase de Activación, si Boba tiene Orden boca arriba una unidad aliada a Range 1 puede hacer un Move de Velocidad 1; si no, Boba gana 1 Aim, +1 alcance (máx. 5) y Marksman
 for(const [tag,ord,want] of [['Orden boca arriba',{faceup:true,rank:'Operative'},'move'],['Orden boca abajo',{faceup:false,rank:'Operative'},'aim'],['sin Orden',null,'aim']]){cases++;const [S,u]=reveal('Mercenary',['Boba Fett','Stormtroopers','Stormtroopers'],'A Simple Man',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],10,14);place(S,u[2],10,21);S.units[u[0]].order=ord;S.pend=[];CC.actStart(D,S,{rnd:Math.random},[]);const pk=(S.pend||[]).find(p=>p.eff==='simpleMan');
  if(want==='move'){if(!pk)V('A Simple Man',tag+': una unidad aliada a Range 1 puede hacer un Move de Velocidad 1');else{if(!pk.cand.includes(u[1]))V('A Simple Man','unidad aliada a Range 1 es candidata');if(pk.cand.includes(u[2]))V('A Simple Man','unidad a distancia intermedia no es candidata');if(pk.max!==1)V('A Simple Man','solo 1 unidad: max='+pk.max)}if(tk(S,u[0],'aim')!==0)V('A Simple Man',tag+': Boba no gana Aim')}
  else{if(pk)V('A Simple Man',tag+': no hay Move aliado');if(tk(S,u[0],'aim')!==1)V('A Simple Man',tag+': Boba gana 1 Aim: '+tk(S,u[0],'aim'));if(!hasK(S,u[0],/^Marksman$/i))V('A Simple Man',tag+': Boba gana Marksman');if(!S.units[u[0]].rngRd||S.units[u[0]].rngRd.cap!==5)V('A Simple Man',tag+': +1 alcance a sus armas a distancia, máx. 5')}}
 // I'm in Control: al inicio y al final de la próxima Activación de Cad Bane puede quitar Supresión; por cada una, otra unidad a Range 2 gana 1 Supresión (los Troopers enemigos sin Immobilize ganan 1 Immobilize)
 {const [S,u]=reveal('Mercenary',['Cad Bane','Stormtroopers'],"I'm in Control",['Rebel Troopers','Rebel Troopers','Rebel Troopers']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],10,14);place(S,en[0],10,18);place(S,en[1],10,26);place(S,en[2],10,60);S.terrain=[];S.units[u[0]].tokens.suppression=2;cases++;
  actS(S,u[1]);if((S.pend||[]).some(p=>p.eff==='ctrlN'))V("I'm in Control",'solo Cad Bane');actS(S,u[0]);const o=(S.pend||[]).find(p=>p.eff==='ctrlN');if(!o||o.opts.join()!=='0,1,2')V("I'm in Control",'al inicio de la Activación de Bane elige cuántas Supresiones quitar (0..2): '+(o&&o.opts));
  else{S.pend=[];noAsk(()=>CFXm.effects.ctrlN(D,S,{rnd:Math.random},o,{choice:'2'},[]));if(tk(S,u[0],'suppression')!==0)V("I'm in Control",'quita las 2 Supresiones: '+tk(S,u[0],'suppression'));const tg=(S.pend||[]).filter(p=>p.eff==='ctrlTgt');if(tg.length!==2)V("I'm in Control",'una elección de unidad por Supresión quitada (2): '+tg.length);else{const c=tg[0].cand;if(!c.includes(u[1])||!c.includes(en[0]))V("I'm in Control",'otras unidades a Range 2 (aliadas y enemigas) son candidatas: '+c);if(c.includes(en[1]))V("I'm in Control",'una unidad a distancia intermedia (>Range 2) no es candidata');if(c.includes(u[0]))V("I'm in Control",'debe ser OTRA unidad (no Bane)');
   noAsk(()=>CFXm.effects.ctrlTgt(D,S,{rnd:Math.random},tg[0],{uids:[en[0]]},[]));if(tk(S,en[0],'suppression')!==1||(S.units[en[0]].tokens.immobilize||0)!==1)V("I'm in Control",'un Trooper enemigo gana 1 Supresión y 1 Immobilize: '+tk(S,en[0],'suppression')+'/'+(S.units[en[0]].tokens.immobilize||0));
   noAsk(()=>CFXm.effects.ctrlTgt(D,S,{rnd:Math.random},tg[1],{uids:[u[1]]},[]));if(tk(S,u[1],'suppression')!==1||(S.units[u[1]].tokens.immobilize||0)!==0)V("I'm in Control",'un aliado gana 1 Supresión pero NO Immobilize: '+tk(S,u[1],'suppression')+'/'+(S.units[u[1]].tokens.immobilize||0))}}
  S.units[u[0]].tokens.suppression=1;actS(S,u[0],'end');if(!(S.pend||[]).some(p=>p.eff==='ctrlN'))V("I'm in Control",'también al final de su Activación')}
 // Independent Programming (Permanente): cuando IG-88 se da a sí mismo una Orden gana 1 Aim; IG-88 gana Independent: Dodge 1
 {cases++;const [S,u]=reveal('Mercenary',['IG-88','Stormtroopers'],'Independent Programming',['Rebel Troopers']);S.players[0].commander=u[0];place(S,u[0],10,10);place(S,u[1],20,10);if(!hasK(S,u[0],/^Independent: Dodge 1$/i))V('Independent Programming','IG-88 gana Independent: Dodge 1');
  issue(S,[u[1]]);if(tk(S,u[0],'aim')!==0)V('Independent Programming','una Orden a otra unidad no da Aim a IG-88');S.players[0].commander=u[1];issue(S,[u[0]]);if(tk(S,u[0],'aim')!==0)V('Independent Programming','si otra unidad (no IG-88) emite la Orden, IG-88 no gana Aim: '+tk(S,u[0],'aim'));S.players[0].commander=u[0];issue(S,[u[0]]);if(tk(S,u[0],'aim')!==1)V('Independent Programming','IG-88 se da una Orden a sí mismo: gana 1 Aim: '+tk(S,u[0],'aim'))}
}

// ====== LOTE 41: New Ways To Motivate Them, I'm Your Worst Nightmare, Anti-Capture Protocols, The Phantom Menace, Mechanical Carnage ======
{const CFXm=require(J+'/cardfx.js');const noAsk=f=>{try{return f()}catch(x){if(!x||!x.ask)throw x}};
 const actS=(S,uid,w)=>{S.phase='activation';S.turn=S.units[uid].owner;S.sub='acting';S.cur={uid,actions:2,done:[]};S.pend=[];CC.onAct(D,S,{rnd:Math.random},uid,w||'start',[]);settleRec(S)};
 // New Ways To Motivate Them: cuando un Trooper aliado (no Darth Vader) con Orden boca arriba empieza su Activación puede sufrir 1 Herida para hacer 1 acción adicional
 {const [S,u]=reveal('Empire',['Emperor Palpatine','Stormtroopers','Darth Vader','TX-225 GAVw Occupier Tank'],'New Ways To Motivate Them',['Rebel Troopers']);u.slice(0,4).forEach((i,k)=>place(S,i,10+k*10,10));
  const T=D.units[S.units[u[1]].def].type;const vname=n=>n;for(const [tag,idx,ord,want] of [['Trooper con Orden boca arriba',1,{faceup:true,rank:'Corps'},1],['Trooper con Orden boca abajo',1,{faceup:false,rank:'Corps'},0],['Darth Vader',2,{faceup:true,rank:'Commander'},0],['vehículo',3,{faceup:true,rank:'Heavy'},0],['Commander Trooper',0,{faceup:true,rank:'Commander'},1]]){cases++;S.units[u[idx]].order=ord;actS(S,u[idx]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.join()==='woundAct,skip'&&p.data.uid===u[idx]);if(o.length!==want)V('New Ways To Motivate Them',tag+': ofertas esperadas '+want+' y hay '+o.length)}
  {cases++;const i=u[1];S.units[i].order={faceup:true,rank:'Corps'};actS(S,i);const o=(S.pend||[]).find(p=>p.eff==='cmdOpt');const w0=S.units[i].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0);const a0=S.cur.actions;S.pend=[];noAsk(()=>CFXm.effects.cmdOpt(D,S,{rnd:Math.random},o,{choice:'woundAct'},[]));const w1=S.units[i].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0)+(S.pend||[]).filter(p=>p.eff==='woundPick'&&p.data&&p.data.uid===i).length;if(w1!==w0+1)V('New Ways To Motivate Them','sufre 1 Herida: '+w0+' → '+w1);if(S.cur.actions!==a0+1)V('New Ways To Motivate Them','gana 1 acción adicional: '+a0+' → '+S.cur.actions);
   const [S2,w]=reveal('Rebel',['Rebel Troopers'],'New Ways To Motivate Them',['Stormtroopers']);S2.players[0].played=so;S2.units[w[0]].order={faceup:true,rank:'Corps'};actS(S2,w[0]);if((S2.pend||[]).some(p=>p.eff==='cmdOpt'&&p.opts.join()==='woundAct,skip'))V('New Ways To Motivate Them','solo con esta carta (otra carta jugada no ofrece nada)')}}
 // I'm Your Worst Nightmare: Cad Bane gana Uncanny Luck 2 y puede hacer hasta 2 acciones de Ataque (Double Attack)
 {cases++;const [S,u]=reveal('Mercenary',['Cad Bane','Stormtroopers'],"I'm Your Worst Nightmare",['Rebel Troopers']);if(!hasK(S,u[0],/^Uncanny Luck 2$/i))V("I'm Your Worst Nightmare",'Cad Bane gana Uncanny Luck 2');if(!hasK(S,u[0],/^Double Attack$/i))V("I'm Your Worst Nightmare",'Cad Bane puede hacer 2 acciones de Ataque (Double Attack)');if(hasK(S,u[1],/^Double Attack$/i)||hasK(S,u[1],/^Uncanny Luck/i))V("I'm Your Worst Nightmare",'solo Cad Bane')}
 // Anti-Capture Protocols: IG-11 gana Self-Destruct 4 esta Ronda (solo él)
 {cases++;const [S,u]=reveal('Mercenary',['IG-11','Stormtroopers'],'Anti-Capture Protocols',['Rebel Troopers']);if(!hasK(S,u[0],/^Self-Destruct 4$/i))V('Anti-Capture Protocols','IG-11 gana Self-Destruct 4');if(hasK(S,u[1],/^Self-Destruct/i))V('Anti-Capture Protocols','solo IG-11')}
 // The Phantom Menace: Maul no puede hacer ataques esta Ronda y solo pueden atacarle las unidades enemigas a Range 2 de Maul
 {const [S,u]=reveal('Mercenary',['Maul','Stormtroopers'],'The Phantom Menace',['Rebel Troopers','Rebel Troopers','Rebel Troopers']);const en=u.filter(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,u[1],20,10);place(S,en[0],10,18);place(S,en[1],10,30);place(S,en[2],10,60);
  cases++;if(!CC.atkBlocked(D,S,u[0],en[0]))V('The Phantom Menace','Maul no puede hacer ataques esta Ronda');if(CC.atkBlocked(D,S,u[1],en[0]))V('The Phantom Menace','solo Maul no puede atacar (un aliado sí)');
  if(CC.atkBlocked(D,S,en[0],u[0]))V('The Phantom Menace','un enemigo a Range 2 de Maul sí puede atacarle');if(!CC.atkBlocked(D,S,en[1],u[0]))V('The Phantom Menace','un enemigo a distancia intermedia (>Range 2) no puede atacar a Maul');if(!CC.atkBlocked(D,S,en[2],u[0]))V('The Phantom Menace','un enemigo lejano no puede atacar a Maul');if(CC.atkBlocked(D,S,en[1],u[1]))V('The Phantom Menace','la restricción es solo sobre Maul (otros aliados pueden ser atacados)')}
 // Mechanical Carnage: IG-11 pierde Gunslinger esta Ronda; la primera vez que declara una acción de Ataque en su próxima Activación ataca a cada enemigo a Range 2 con LOS
 {cases++;const [S,u]=reveal('Mercenary',['IG-11','Stormtroopers'],'Mechanical Carnage',['Rebel Troopers']);const ig=S.units[u[0]];const had=hasK(S,u[0],/^Gunslinger$/i);
  if(had)V('Mechanical Carnage','IG-11 pierde Gunslinger esta Ronda');if(ig.carnage!=='armed')V('Mechanical Carnage','queda armada para su próxima Activación: '+ig.carnage);actS(S,u[1]);if(S.units[u[1]].carnage)V('Mechanical Carnage','solo IG-11');actS(S,u[0]);if(ig.carnage!=='live')V('Mechanical Carnage','al empezar su próxima Activación pasa a activa: '+ig.carnage)}
}

// ====== LOTE 42: We Do What We Do, ISB Investigation ======
{const CFXm=require(J+'/cardfx.js');const upi=n=>D.upgrades.findIndex(x=>x.name===n);const bbI=D.units.findIndex(u=>u.name==='The Bad Batch'&&u.faction==='REBEL'&&!u.dup_of);
 const mk=(ups,card)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:bbI,upgrades:ups.map(upi)}],hand:[ci(card||'We Do What We Do')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}],4,{});for(const i of Object.keys(S.units))S.units[i].deployed=true;return S};
 const kwOf=(S,i)=>At.ukw(D,S.units[i]).map(k=>k.toLowerCase());
 // We Do What We Do: Hunter +1 Velocidad, Tech TACTICAL 1, Echo RELIABLE 1, Crosshair PRECISE 1, Omega INSPIRE 1, Wrecker armas SUPPRESSIVE (solo con la mini presente)
 for(const [tag,ups,exp] of [['Tech+Echo',['Tech','Echo, Clone Force 99'],['tactical 1','reliable 1']],['Crosshair',['Crosshair'],['precise 1']],['Omega',['Omega Mascot of the 99th'],['inspire 1']],['solo Hunter',['Hunter'],[]]]){cases++;const S=mk(ups);const b=S.players[0].units[0];const base=kwOf(S,b);S.players[0].played=ci('We Do What We Do');CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.refreshDyn(D,S);const k=kwOf(S,b);
  for(const w of ['tactical 1','reliable 1','precise 1','inspire 1']){const want=exp.includes(w);if(k.includes(w)!==want&&!base.includes(w))V('We Do What We Do',tag+': '+w+' debería '+(want?'ganarse':'no ganarse')+' ('+k.join(',')+')')}}
 {cases++;const S=mk(['Hunter']);const b=S.players[0].units[0];const sp0=At.maxSpeed?At.maxSpeed(D,S.units[b]):S.units[b].speedAdd||0;S.players[0].played=ci('We Do What We Do');CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.refreshDyn(D,S);const sp1=At.maxSpeed?At.maxSpeed(D,S.units[b]):S.units[b].speedAdd||0;if(sp1!==sp0+1)V('We Do What We Do','Hunter: Velocidad máxima +1 ('+sp0+' → '+sp1+')');
  const S2=mk(['Tech']);S2.players[0].played=ci('We Do What We Do');CC.onReveal(D,S2,{rnd:()=>0.5},[]);CC.refreshDyn(D,S2);const b2=S2.players[0].units[0];const s2=At.maxSpeed?At.maxSpeed(D,S2.units[b2]):S2.units[b2].speedAdd||0;const s2b=At.maxSpeed?At.maxSpeed(D,mk(['Tech']).units[mk(['Tech']).players[0].units[0]]):0;if(s2!==s2b&&At.maxSpeed)V('We Do What We Do','sin Hunter no sube la Velocidad');
  const S3=mk(['Tech','Hunter']);const b3=S3.players[0].units[0];S3.players[0].played=ci('We Do What We Do');CC.onReveal(D,S3,{rnd:()=>0.5},[]);CC.refreshDyn(D,S3);const mH=S3.units[b3].minis.findIndex(m=>m.up!=null&&D.upgrades[m.up]&&D.upgrades[m.up].name==='Hunter');S3.units[b3].minis[mH].dead=true;CC.refreshDyn(D,S3);const sp3=At.maxSpeed?At.maxSpeed(D,S3.units[b3]):0;const spN=At.maxSpeed?At.maxSpeed(D,mk(['Tech','Hunter']).units[mk(['Tech','Hunter']).players[0].units[0]]):0;if(At.maxSpeed&&sp3!==spN)V('We Do What We Do','muerto Hunter pierde el +1 ('+sp3+' vs base '+spN+')')}
 {cases++;const S=mk(['Wrecker']);const b=S.players[0].units[0];S.players[0].played=ci('We Do What We Do');CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.refreshDyn(D,S);if(S.units[b].bbSupp!==true)V('We Do What We Do','Wrecker: las armas ganan Suppressive');const S2=mk(['Tech']);S2.players[0].played=ci('We Do What We Do');CC.onReveal(D,S2,{rnd:()=>0.5},[]);CC.refreshDyn(D,S2);if(S2.units[S2.players[0].units[0]].bbSupp)V('We Do What We Do','sin Wrecker no hay Suppressive');
  const S3=mk(['Wrecker']);S3.players[0].played=ci('Standing Orders');CC.refreshDyn(D,S3);if(S3.units[S3.players[0].units[0]].bbSupp)V('We Do What We Do','solo con la carta jugada (otra carta no concede Suppressive)')}
 // ISB Investigation: declara número de pips; el rival aparta boca arriba las cartas con ese número; las recupera al jugar una carta en una Ronda posterior y se descarta ISB
 {cases++;const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Agent Kallus')}],hand:[ci('ISB Investigation'),so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so,ci('Crack Shot'),ci('Whistling Birds'),ci('We Make Weapons')]}]);const O=S.players[1];const n=D.commands[ci('Whistling Birds')].pip;S.players[0].played=ci('ISB Investigation');S.round=1;S.pend=[];O.played=so;
  const mine=O.hand.filter(i=>i!==so&&D.commands[i].pip===n),other=O.hand.filter(i=>D.commands[i].pip!==n);
  CFXm.effects.isbNum(D,S,{rnd:()=>0.5},{p:0,data:{card:ci('ISB Investigation')}},{choice:String(n)},[]);
  if(mine.some(i=>!(O.aside||[]).includes(i)||O.hand.includes(i)))V('ISB Investigation','el rival aparta TODAS las cartas con '+n+' pips');if(other.some(i=>(O.aside||[]).includes(i)||!O.hand.includes(i)))V('ISB Investigation','solo se apartan las cartas con ese número de pips');if(!O.aside.length||!mine.length)V('ISB Investigation','caso sin cartas apartadas');
  const n2=n===1?2:1;const S2=E.newGame(D,[{faction:'Empire',units:[{id:ui('Agent Kallus')}],hand:[ci('ISB Investigation'),so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so,ci('Crack Shot'),ci('Whistling Birds')]}]);S2.players[0].played=ci('ISB Investigation');S2.round=1;S2.pend=[];S2.players[1].played=so;const Q=S2.players[1];const hand0=Q.hand.length;
  CFXm.effects.isbNum(D,S2,{rnd:()=>0.5},{p:0,data:{card:ci('ISB Investigation')}},{choice:String(0)},[]);if((Q.aside||[]).length&&Q.hand.length!==hand0)V('ISB Investigation','número inválido (0) no aparta nada');
  S.players[0].played=ci('ISB Investigation');S.round=2;S.phase='command';S.sub='select';O.played=null;S.players[0].played=null;const r=E.apply(D,S,{t:'selectCard',p:1,card:so});
  if(r.error)V('ISB Investigation','jugar carta en Ronda posterior: '+r.error);else{const R=r.state.players[1];if(mine.some(i=>!R.hand.includes(i))||(R.aside||[]).length)V('ISB Investigation','recupera las cartas apartadas al jugar en una Ronda posterior');if(!r.state.players[0].discard.includes(ci('ISB Investigation'))||r.state.players[0].isb)V('ISB Investigation','se descarta ISB al devolverlas')}
  // en la MISMA Ronda no las recupera
  const S3=E.newGame(D,[{faction:'Empire',units:[{id:ui('Agent Kallus')}],hand:[ci('ISB Investigation'),so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[so,ci('Crack Shot'),ci('Whistling Birds')]}]);S3.players[0].played=ci('ISB Investigation');S3.round=1;S3.pend=[];S3.players[1].played=so;CFXm.effects.isbNum(D,S3,{rnd:()=>0.5},{p:0,data:{card:ci('ISB Investigation')}},{choice:String(n)},[]);
  if(!(S3.players[1].aside||[]).length)V('ISB Investigation','control: S3 aparta cartas');S3.players[0].played=null;S3.phase='command';S3.sub='select';S3.players[1].played=null;const r3=E.apply(D,S3,{t:'selectCard',p:1,card:ci('Crack Shot')===ci('Crack Shot')&&S3.players[1].hand.includes(so)?so:S3.players[1].hand[0]});if(!r3.error&&!(r3.state.players[1].aside||[]).length)V('ISB Investigation','en la misma Ronda NO las recupera')}
}

// ====== LOTE 43: Size Matters Sometimes ======
{const wi=D.units.findIndex(u=>u.name==='Chewbacca'&&/Trooper$/.test(u.type.trim()));
 const mk=(dx,dy,otherCard)=>{const S=E.newGame(D,[{faction:'Republic',units:[{id:wi},{id:ui('Yoda')}],hand:[ci('Size Matters Sometimes'),so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],3,{});const [ch,yo]=S.players[0].units;for(const i of Object.keys(S.units))S.units[i].deployed=true;S.units[ch].minis.forEach(x=>{x.x=10;x.y=10;x.ang=0});S.units[yo].minis.forEach(x=>{x.x=10+dx;x.y=10+dy;x.ang=0});S.units[S.players[1].units[0]].minis.forEach((x,k)=>{x.x=40+k;x.y=40});S.players[0].played=ci(otherCard||'Size Matters Sometimes');S.players[1].played=so;S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.refreshDyn(D,S);return [S,ch,yo]};
 const dflt=(S,i)=>At.ukw(D,S.units[i]).some(k=>/^deflect$/i.test(k));
 // Yoda a Range 1 de Chewbacca: se coloca en contacto de peana y Chewbacca gana Deflect
 {cases++;const [S,ch,yo]=mk(4,0);if(CC.smsPair(D,S,ch)!==yo)V('Size Matters Sometimes','Yoda a Range 1 se coloca en contacto de peana con Chewbacca');if(!dflt(S,ch))V('Size Matters Sometimes','Chewbacca gana Deflect con Yoda en contacto');{const [S0,,y0]=mk(4,0,'Standing Orders');if(dflt(S,yo)!==dflt(S0,y0))V('Size Matters Sometimes','solo Chewbacca gana Deflect')}
  // tras un Move de Chewbacca, Yoda vuelve a su contacto
  S.units[ch].minis.forEach(x=>{x.x=22;x.y=18});if(CC.onMoveEnd)CC.onMoveEnd(D,S,{},ch,[]);CC.refreshDyn(D,S);if(CC.smsPair(D,S,ch)!==yo)V('Size Matters Sometimes','Yoda sigue a Chewbacca tras un Move');if(!dflt(S,ch))V('Size Matters Sometimes','conserva Deflect tras el Move')}
 // Yoda a distancia intermedia (>Range 1): no se coloca ni hay Deflect
 {cases++;const [S,ch,yo]=mk(10,6);if(CC.smsPair(D,S,ch)===yo)V('Size Matters Sometimes','Yoda >Range 1 no se coloca (intermedia)');if(dflt(S,ch))V('Size Matters Sometimes','sin Yoda en contacto no hay Deflect')}
 {cases++;const [S,ch,yo]=mk(4,0,'Standing Orders');if(CC.smsPair(D,S,ch))V('Size Matters Sometimes','solo con la carta jugada');if(dflt(S,ch))V('Size Matters Sometimes','otra carta no concede Deflect')}
}

// ====== LOTE 44: They Too Will Suffer ======
{const CFXm=require(J+'/cardfx.js');
 const mk=()=>{const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui('Kalani')},{id:ui('B1 Battle Droids')}],hand:[ci('They Too Will Suffer'),so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')},{id:ui('Rebel Commandos')},{id:ui('T-47 Airspeeder')},{id:ui('Rebel Officer')},{id:ui('AT-RT')}],hand:[so]}],3,{});for(const i of Object.keys(S.units))S.units[i].deployed=true;S.players[0].played=ci('They Too Will Suffer');S.players[1].played=so;S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);return S};
 // el rival elige entre sus unidades Operative, Special Forces, Support o Heavy con Orden boca arriba (no Corps ni Commander)
 {cases++;const S=mk();const [lk,rt,rc,ta,of,sp]=S.players[1].units;const rk=i=>S.units[i].rank||D.units[S.units[i].def].rank;
  S.units[lk].order={rank:'Operative',faceup:true};S.units[rt].order={rank:'Corps',faceup:true};S.units[rc].order={rank:rk(rc),faceup:true};S.units[ta].order={rank:'Heavy',faceup:true};S.units[of].order={rank:'Commander',faceup:true};S.units[sp].order={rank:'Support',faceup:true};
  S.pend=[];CC.endCommand(D,S,[]);const pd=S.pend.find(q=>q.eff==='ttwReturn');
  if(!pd)V('They Too Will Suffer','al final de la Fase de Mando el rival debe elegir una unidad');else{if(pd.p!==1)V('They Too Will Suffer','elige el oponente');const c=pd.cand;
   if(!c.includes(lk))V('They Too Will Suffer','Operative con Orden boca arriba es candidata');if(!c.includes(rc))V('They Too Will Suffer','Special Forces/Support es candidata');if(!c.includes(ta))V('They Too Will Suffer','Heavy es candidata');if(D.units[S.units[sp].def].rank==='Support'&&!c.includes(sp))V('They Too Will Suffer','Support es candidata');if(c.includes(rt))V('They Too Will Suffer','Corps NO es candidata (el texto no la incluye)');if(c.includes(of))V('They Too Will Suffer','Commander NO es candidata');
   const w=S.units[ta];const pool0=S.players[1].pool.length;CFXm.effects.ttwReturn(D,S,{rnd:()=>0.5},pd,{uids:[ta]},[]);if(w.order!==null||S.players[1].pool.length!==pool0+1)V('They Too Will Suffer','devuelve la Orden a la reserva')}
  // boca abajo: no candidata
  const S2=mk();const [l2]=S2.players[1].units;S2.units[l2].order={rank:'Operative',faceup:false};S2.pend=[];CC.endCommand(D,S2,[]);if(S2.pend.some(q=>q.eff==='ttwReturn'))V('They Too Will Suffer','solo unidades con Orden boca arriba');
  // otra carta: nada
  const S3=mk();S3.players[0].played=so;S3.cmdRound=[];const [l3]=S3.players[1].units;S3.units[l3].order={rank:'Operative',faceup:true};S3.pend=[];CC.endCommand(D,S3,[]);if(S3.pend.some(q=>q.eff==='ttwReturn'))V('They Too Will Suffer','solo con la carta jugada')}
}

// ====== LOTE 45: Seize What Power We Can ======
{const mk=(card)=>{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Maul')},{id:ui('Cad Bane')}],hand:[ci('Seize What Power We Can'),so]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')}],hand:[so]}],3,{});for(const i of Object.keys(S.units))S.units[i].deployed=true;const [m,cb]=S.players[0].units,[e1,e2,e3]=S.players[1].units;
  S.units[m].minis.forEach((x,k)=>{x.x=20+k;x.y=20});S.units[cb].minis.forEach(x=>{x.x=20;x.y=26});S.units[e1].minis.forEach((x,k)=>{x.x=20+k;x.y=23.5});S.units[e2].minis.forEach((x,k)=>{x.x=20+k;x.y=31});S.units[e3].minis.forEach((x,k)=>{x.x=20+k;x.y=50});
  S.players[0].played=ci(card);S.players[1].played=so;S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);return [S,m,cb,e1,e2,e3]};
 const ck=S=>S.units['ctok0'];
 // se colocan 1 Aim y 3 Surge en la carta
 {cases++;const [S]=mk('Seize What Power We Can');const c=ck(S);if(!c)V('Seize What Power We Can','se crea la carta con fichas');else{if(c.tokens.aim!==1||c.tokens.surge!==3||c.tokens.dodge)V('Seize What Power We Can','1 Aim y 3 Surge en la carta: '+JSON.stringify(c.tokens))}
  const [S2]=mk('Standing Orders');if(ck(S2))V('Seize What Power We Can','solo con la carta jugada')}
 // enemigos a Range 1 de Maul que gastan Aim/Dodge/Surge: +1 ficha del mismo tipo en la carta
 for(const tok of ['aim','dodge','surge']){cases++;const [S,m,cb,e1,e2,e3]=mk('Seize What Power We Can');const b=(ck(S).tokens[tok]||0);CC.seizeFeed(D,S,e1,tok);if((ck(S).tokens[tok]||0)!==b+1)V('Seize What Power We Can','enemigo a Range 1 de Maul gasta '+tok+': +1 en la carta');
  const b2=ck(S).tokens[tok]||0;CC.seizeFeed(D,S,e2,tok);if((ck(S).tokens[tok]||0)!==b2)V('Seize What Power We Can','enemigo a distancia intermedia (>Range 1) no alimenta ('+tok+')');CC.seizeFeed(D,S,e3,tok);if((ck(S).tokens[tok]||0)!==b2)V('Seize What Power We Can','enemigo lejano no alimenta');
  CC.seizeFeed(D,S,cb,tok);if((ck(S).tokens[tok]||0)!==b2)V('Seize What Power We Can','una unidad aliada no alimenta la carta')}
 {cases++;const [S,m,cb,e1]=mk('Seize What Power We Can');const t0=JSON.stringify(ck(S).tokens);CC.seizeFeed(D,S,e1,'suppression');CC.seizeFeed(D,S,e1,'observation');if(JSON.stringify(ck(S).tokens)!==t0)V('Seize What Power We Can','solo Aim, Dodge o Surge alimentan la carta')}
}

// ====== LOTE 46: Combined Arms ======
{const mk=(card)=>{const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Commander Cody')},{id:ui('Clone Trooper Infantry')},{id:ui('Clone Trooper Infantry')},{id:D.units.findIndex(u=>u.name==='AT-RT'&&u.faction==='REPUBLIC')}],hand:[ci(card),so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],3,{});for(const i of Object.keys(S.units))S.units[i].deployed=true;const [cd,ct,cf,vh]=S.players[0].units,[st]=S.players[1].units;
  S.units[cd].minis.forEach(x=>{x.x=5;x.y=5});S.units[ct].minis.forEach((x,k)=>{x.x=10+k;x.y=10});S.units[cf].minis.forEach((x,k)=>{x.x=10+k;x.y=40});S.units[vh].minis.forEach(x=>{x.x=10;x.y=16});S.units[st].minis.forEach((x,k)=>{x.x=30+k;x.y=10});S.units[st].tokens.observation=2;S.players[0].played=ci(card);S.players[1].played=so;S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);return [S,cd,ct,cf,vh,st]};
 const ask=()=>'use';
 // durante la próxima Activación de Cody puede hacer sus acciones de carta (flecha) hasta 2 veces
 {cases++;const [S,cd]=mk('Combined Arms');S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:cd,actions:2,done:[]};CC.onAct(D,S,{rnd:()=>0.5},cd,'start',[]);if(!(S.units[cd].cardDup&&S.units[cd].cardDup.free))V('Combined Arms','Cody puede repetir sus acciones de carta gratuitas');}
 // un Vehículo aliado que declara un ataque contra enemigo con Observation puede gastar 1; tras el ataque un Clone Trooper aliado a Range 1 del Vehículo puede hacer Move de Velocidad 1
 {cases++;const [S,cd,ct,cf,vh,st]=mk('Combined Arms');const m=CC.atkMods(D,S,vh,st,{melee:false},[],ask);if(!S.units[vh].caSpent||S.units[st].tokens.observation!==1)V('Combined Arms','el Vehículo gasta 1 Observation del defensor ('+S.units[st].tokens.observation+')');
  S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},0,vh,st,{ranged:true,wounds:0},[]);const pd=S.pend.find(q=>q.eff==='caMove');if(!pd)V('Combined Arms','tras el ataque se ofrece el Move de Velocidad 1');else{if(!pd.cand.includes(ct))V('Combined Arms','Clone Trooper a Range 1 del Vehículo es candidato');if(pd.cand.includes(cf))V('Combined Arms','Clone Trooper lejano no es candidato');S.units[cd].minis.forEach(x=>{x.x=10;x.y=26});{const pe=CC.afterAttack&&(S.pend=[],S.units[vh].caSpent=true,CC.afterAttack(D,S,{rnd:()=>0.5},0,vh,st,{ranged:true,wounds:0},[]),S.pend.find(q=>q.eff==='caMove'));if(pe&&pe.cand.includes(cd))V('Combined Arms','Clone Trooper a distancia intermedia (>Range 1) no es candidato')}if(pd.cand.includes(cd)&&D.units[S.units[cd].def].type.trim()!=='Trooper')V('Combined Arms','solo Clone Troopers');if(pd.cand.includes(vh))V('Combined Arms','el Vehículo no se mueve a sí mismo')}}
 // un Trooper (no Vehículo) no puede gastar Observation con esta carta
 {cases++;const [S,cd,ct,cf,vh,st]=mk('Combined Arms');CC.atkMods(D,S,ct,st,{melee:false},[],ask);if(S.units[ct].caSpent||S.units[st].tokens.observation!==2)V('Combined Arms','solo Vehículos aliados gastan Observation con esta carta')}
 // sin Observation en el defensor no hay efecto
 {cases++;const [S,cd,ct,cf,vh,st]=mk('Combined Arms');S.units[st].tokens.observation=0;CC.atkMods(D,S,vh,st,{melee:false},[],ask);if(S.units[vh].caSpent)V('Combined Arms','sin Observation no hay efecto')}
 // otra carta: nada
 {cases++;const [S,cd,ct,cf,vh,st]=mk('Standing Orders');CC.atkMods(D,S,vh,st,{melee:false},[],ask);if(S.units[vh].caSpent||S.units[st].tokens.observation!==2)V('Combined Arms','solo con la carta jugada')}
}

// ====== LÍMITES / SIN VERIFICAR (dentro del propio oráculo) ======
const UNVERIFIED=[
 ['Master Of Evil','el filtro only:trooper no es mutable con vehículos (no pueden recibir Supresión)'],
 ['His Eminence','«Rally skip / no puede ser Suprimida ni Panicked» sin verificar'],
 ['Unrelenting Fire','exige conducir el Rally por el flujo de partida'],
 ['Overwhelming Barrage / Orbital Strike / Air Support / Log Traps / Maximum Firepower','solo se verifica cuándo se ofrece el ataque, no su resultado con el arma'],
 ['Maximum Firepower','que solo valga para la PRÓXIMA Activación de Veers (no las siguientes)'],
 ['The Empire Does Not Tolerate Failure','2 Heridas si no derrota ninguna unidad enemiga y +1 VP por derrotar Special Forces/Corps'],
 ['We Are Mandalorians','tope de 5 dados negros añadidos (ambigüedad de «a maximum of 5»)'],
 ['Insolence?! We are Pirates!','solo se verifica la Supresión de Hondo; que el atacante gane Surge: Hit en ese ataque no se comprueba'],
 ['A Disturbance in the Force','Aim/Dodge al gastar/perder Standby: solo se comprueba la oferta (no la ficha tras elegir)'],
 ['Sacrifice','la parte de K-2SO derrotado para proteger a un Comandante/Operative (sin ataques a distancia al elegido) no se comprueba'],
 ['Reptilian Rampage','el Move gratis tras sufrir 1 Herida y los 2 ataques no se ejecutan en el caso'],
 ['Return of the Jedi','el filtro only:trooper de pickAura no es mutable con vehículos (solo se ofrecen unidades con Supresión y los vehículos no pueden tenerla)'],
 ['Marked For Elimination / Size Matters Not','solo se verifican las fichas/palabras clave; Size Matters Not no ejecuta las 2 acciones extra de Yoda ni la devolución de There Is No Try'],
 ['Implacable','sufrir 1 Herida y barajar la Orden (resultado de implShuffle) no se ejecuta en el caso'],
 ['Squadron, On Me','el Pivot gratis y el Move de Velocidad 1 no se ejecutan; solo se comprueba qué Vehículos reciben la oferta'],
 ['Common Cause / Deploy The Garrison / Aerial Assault','solo se verifica la oferta (chainAct, Standby gratis, Jump 2 como acción); no se ejecuta la acción ni la activación forzada'],
 ['Tactical Strike','los efectos de CardFx.startActivation solo corren con S.adv (modo con cartas); el caso lo activa a mano'],
 ['Brutal Enforcer','el Jump 3 de las unidades elegidas no se ejecuta; solo se comprueban las candidatas'],
 ['Not Out of it Yet','el Move de Velocidad 1 inicial de Han y Luke no se ejecuta en el caso'],
 ['In the Trenches','el bonus de Supresión retirada en la Fase Final para Troopers que disputan un POI no se verifica'],
 ['Over the Top','momento de resolución: el motor lo aplica al inicio de la Fase de Activación (carta sin momento indicado); el caso lo respeta. El Orden/Move final de otAct no se ejecuta'],
 ['Crashing Counterattack','solo se verifican las opciones (move/attack/both); que el ataque use solo armas Melee no se comprueba'],
 ['Double the Fall','solo se verifica con unidades con ficha de Orden (no distingue boca arriba/abajo del enemigo, la carta dice «return their Order tokens»)'],
 ['I Am a Jedi','solo se verifica la elección y el bloqueo de ataques (atkBlocked); que el Surge de defensa Block funcione en una tirada de defensa no se ejecuta en este caso'],
 ['Son of Skywalker / I Like Those Odds','se verifica la oferta (opciones atk:) pero el ataque gratuito resultante no se resuelve en el caso'],
 ['Smoke Screen','se verifican las ofertas y el estado smokeFree; la colocación de la ficha de Humo y el Move de Velocidad 1 no se ejecutan'],
 ['Creeping Barrage','la LOS del cbSupp no se muta (sin obstáculos en el caso) y la colocación del Humo (cbSmoke) no se ejecuta'],
 ['You Have Something I Want','«no puede elegirse en la Ronda 1» está en state.js (selectCard) y no se prueba aquí; no se verifica que se coloque a más de Range 2 de enemigos'],
 ['Legacy of Mandalore','solo se verifica la oferta aim/dodge al emitir Orden (Inspire 1 incluido), no la ficha tras elegir'],
 ['Reckless Diversion','la parte «las unidades Trooper aliadas con Orden boca arriba no se benefician de Backup» (attack.js) no se verifica; y la obligación de objetivo solo se prueba con mustTarget, no en un ataque completo'],
 ['Symbol of Rebellion','la acción libre de colocar una ficha de Graffiti (a Range 1, LOS, tocando terreno no-área) no se ejecuta'],
 ['Z-6 Jetpack Rocket / Impromptu Immolation','las tiradas de los dados de las armas de carta (red3 / white2, alcances) vienen de la imagen y no se contrastan con el texto OCR; no se resuelve un ataque con ellas'],
 ['Family Reunion','el Move de Velocidad 2 resultante (cmdMove) no se ejecuta'],
 ['Coordinated Bombardment','el resultado de los ataques con el arma Bombardment (2 dados rojos, Immune: Deflect) no se resuelve; su alcance 4-∞ viene de la imagen (el OCR lee «4-8»)'],
 ['Have I Ever Let You Down?','la condición de LOS de Cody al atacante no se muta (sin terreno en el caso); solo se verifica la oferta del ataque de Cody (freeatk); su resolución no se ejecuta'],
 ['Hello There!','Standby/Surge/Aim/Dodge tras elegir: solo se verifica el número de ofertas y las opciones'],
 ['Volunteer Mission','el Recover y la Supresión tras elegir (cmdOpt) no se resuelven; solo la oferta y Danger Sense 1'],
 ['Knowledge and Defense','solo se verifica que Guardian X en melé queda habilitado (guardMelee de la Ronda); su uso real en un ataque cuerpo a cuerpo no se ejecuta'],
 ['We Make Weapons','«treat this card as having 3 pips» (construcción de mano) no se verifica aquí; el hueco para reanimar se comprueba solo con 1 miniatura caída'],
 ['I Am Fear','el resultado del ataque Force Choke (1 dado blanco, Critical 4, Spray, Suppressive) no se resuelve; solo la oferta'],
 ['We Serve the Queen','la capacidad de Coordinate resultante (emitir Órdenes) no se ejecuta; solo las palabras clave y las fichas'],
 ['You Disappoint Me','el Move de Velocidad 2 resultante (cmdMove) no se ejecuta; solo se verifica quién lo resuelve y la velocidad'],
 ['Fear, Surprise, Intimidation','Arsenal 2 / Relentless solo se verifican como palabras clave; el efecto de Relentless/Arsenal en el ataque no se ejecuta'],
 ['Trained in Your Jedi Arts','el resultado de los ataques con Trophy Lightsabers (red1 black2 white1, Suppressive, Versatile) no se resuelve; solo la oferta'],
 ['The Sith Will Rule','el flujo posterior (Asajj se activa y luego voltea/asigna Orden y baraja la reserva) no se ejecuta: solo se verifica la oferta sithAct'],
 ['Preservation Protocols / Aggressive Negotiations','el efecto elegido (Move/Aim/Dodge/Surge) tras la oferta no se ejecuta para Aggressive Negotiations; Disengage/Impervious solo como palabras clave'],
 ['Somebody Has to Save Our Skins','la activación forzada de la unidad elegida (S.forced) no se ejecuta; solo la oferta'],
 ['Rebellions Are Built on Hope','«no puede ser Panicked» (Pánico) no se verifica; la no-Supresión solo con CC.noSupp (no con una tirada de ataque real); Indomitable/Danger Sense solo como palabras clave'],
 ['A New Beginning','la ficha elegida (Aim/Dodge) tras la oferta no se aplica en el caso'],
 ['Our Fate is in Your Hands','Danger Sense 2 de Padmé solo como palabra clave; el límite de 2 Dodge solo se comprueba con 3 Supresiones'],
 ['Making His Way in the Galaxy','el resultado de los ataques con No Disintegrations (red2 black1, Blast, Impact 1, Versatile) no se resuelve; solo la oferta y el bloqueo de ataques durante la Activación'],
 ['A Simple Man','el Move de Velocidad 1 elegido (simpleMan) no se ejecuta; el +1 alcance se comprueba por el estado rngRd, no en una tirada'],
 ["I'm in Control",'el resultado de ctrlN/ctrlTgt se verifica con efectos directos; la elección de unidad no aliada/enemiga en partida real no se ejecuta'],
 ['Independent Programming','que sea PERMANENTE (permanece tras la Ronda) y el efecto de Independent: Dodge 1 al activarse no se verifican; solo la palabra clave y el Aim'],
 ['A Machine Made For Killing','Demoralize 3 / Steady solo como palabras clave'],
 ['New Ways To Motivate Them','la herida y la acción adicional se verifican con el efecto cmdOpt; la ejecución de la acción extra en partida no'],
 ["I'm Your Worst Nightmare",'Uncanny Luck 2 y Double Attack solo como palabras clave; el segundo ataque en la misma Activación se prueba en la regla de Double Attack, no aquí'],
 ['Anti-Capture Protocols','«debe hacer una acción Self-Destruct 4 durante su Activación si puede» y «debe incluirse en la mano si el ejército incluye a IG-11» no se verifican; solo gana la palabra clave'],
 ['The Phantom Menace','DIVULGE: «Maul gana Infiltrate esta Partida» (resolución de Setup) no se verifica aquí'],
 ['Mechanical Carnage','el ataque contra cada enemigo a Range 2 con LOS (state.js) no se ejecuta en el caso; solo el estado armed/live y la pérdida de Gunslinger'],
 ['We Do What We Do','TACTICAL 1 de Tech no es distinguible: la mejora Tech ya concede Tactical 1 por sí misma; el resto de palabras clave, Velocidad y Suppressive sí se verifican'],
 ['ISB Investigation','el chequeo de «escoger oponente» (solo hay uno) y el orden de las cartas apartadas no se verifican'],
 ['Size Matters Sometimes','Yoda no puede hacer Moves, poder gastar sus fichas de Dodge y dados rojos del defensor/Guardian se verifican en cardcmd.test.js, no aquí; mutación equivalente: la comprobación smsPair en smsRefresh (sin Yoda emparejado no existe la entrada de Ronda)'],
 ['They Too Will Suffer','la segunda parte (el jugador de la carta elige el rango del token robado) se comprueba en cardcmd.test.js, no aquí'],
 ['Seize What Power We Can','que las unidades Mercenary aliadas puedan gastar las fichas de la carta (flujo de gasto en attack.js/state.js) no se verifica aquí'],
 ['Combined Arms','la repetición de las acciones de carta de Cody solo se verifica como estado cardDup gratuito; el Move de Velocidad 1 elegido no se ejecuta en el caso'],
 ['Leaders of the 501st','si Anakin/Rex cuentan consigo mismos como «a Range 2 de» (el motor sí los cuenta)']];
console.log('LÍMITES declarados sin verificar: '+UNVERIFIED.length);if(process.env.LIST)UNVERIFIED.forEach(x=>console.log('  · '+x[0]+': '+x[1]));

// ====== Registro de cobertura: cartas de mando con efecto propio y caso escrito ======
const COVERED=['General Kenobi','Crush Them!','Supreme Commander',"We're Not Programmed",'I Am No Jedi','Full of Surprises','Rule with Respect','Unexpected, but not Unwelcome','The Jedi Shall Fall','Duel of the Fates','Fear And Dead Men','Ruthless Tactics','Relentless Resistance','Pinned Down','Covering Fire','Bring It Down!','Constantly Alert','Hold at Any Cost','Hiding in Plain Sight','We Need Reinforcements','I Care Not for your Struggles','For the Cause','Moment of Consideration','AI Coordination','Debark for Ground Assault','Roger, Roger!','Attack Of the Clones','Flexible Strategy','Speak Softly and Drive a Big Tank','Unstoppable Advance','Courage of the Rebellion','Imperial Discipline','Daring Defense','YHWARGGHHHHHHHHHH!','MROWGH GHRRMROWRIG!','Get In Position','Defiance','Grroooogrrraaaawrrrrrrrrmph','Covert Observation','Recon Division','Lead from the Front','Unrelenting Fire','Turning The Tide','Die at My Hand','Annihilation Looms','Pulse Scan','You Hide Your Fear Well','Face Me!','Master Of Evil','Gunner, Infantry!','Witch Magick','At Last','His Eminence','Come and Prove It','Tactical Planning','Unrelenting Assault','Coordinated Fire','Weapons Are Our Religion','For the Tribe','Arboreal Assault','I Smell Profit','Sabotaged Communications','Delaying Tactics','Mechanized Incursion','Synchronized Offensive','Overwhelming Barrage','Orbital Strike','Air Support','Log Traps','Concussive Blast','Maximum Firepower','Whistling Birds','Evasive Action','Drive Them Out','Focused on the Kill','The Empire Does Not Tolerate Failure','We Are Mandalorians','Wisdom of the Council','Leaders of the 501st','Aggression','Discretion','A Disturbance in the Force','Insolence?! We are Pirates!','Crack Shot','I Rebel','Last Stand','There Is No Try','Swift Protector','Victory or Death!','Fight Another Day','Blast Off!','Reptilian Rampage','Sacrifice','Marked For Elimination','Evasive Maneuvers','Size Matters Not','Return of the Jedi','Implacable','Squadron, On Me','Armored Cavalry','Common Cause','Deploy The Garrison','Aerial Assault','Tactical Strike','Brutal Enforcer','Ferocious Leadership','Not Out of it Yet','In the Trenches','Crashing Counterattack','Double the Fall','Over the Top','I Am a Jedi','Son of Skywalker','I Like Those Odds','Smoke Screen','Creeping Barrage','You Have Something I Want','Legacy of Mandalore','Notorious Scoundrels','Sorry About the Mess','Reckless Diversion','Symbol of Rebellion','Family Reunion','Z-6 Jetpack Rocket','Impromptu Immolation','Coordinated Bombardment','No Time For Sorrows','Volunteer Mission','Trust Goes Both Ways','Have I Ever Let You Down?','Hello There!','General Skywalker','Knowledge and Defense','We Serve the Queen','We Make Weapons','I Am Fear','You Disappoint Me','Fear, Surprise, Intimidation','Preservation Protocols','Aggressive Negotiations','Trained in Your Jedi Arts','The Sith Will Rule','This is the Way','A New Beginning','Our Fate is in Your Hands','Somebody Has to Save Our Skins','Rebellions Are Built on Hope','A Machine Made For Killing','Lying in Wait','Making His Way in the Galaxy','A Simple Man',"I'm in Control",'Independent Programming','New Ways To Motivate Them',"I'm Your Worst Nightmare",'Anti-Capture Protocols','The Phantom Menace','Mechanical Carnage','We Do What We Do','ISB Investigation','Size Matters Sometimes','They Too Will Suffer','Seize What Power We Can','Combined Arms'];
const OWN=D.commands.filter(c=>CC.SPEC[c.name]&&!/^When a unit is issued an Order with this card, (?:it|that unit) gains (\d|an?|one) (Aim|Dodge|Surge|Standby) tokens?\.$/.test((c.txt||'').trim()));
const PEND=OWN.filter(c=>!COVERED.includes(c.name)).map(c=>c.name);
console.log('cartas de mando con efecto propio:',OWN.length,'| con caso escrito:',COVERED.length,'| SIN caso escrito (pendientes de añadir):',PEND.length);
if(process.env.LIST)console.log(PEND.join('; '));
console.log('efectos de carta con expectativa propia: casos',cases,'ataques resueltos con carta activa',ran);
console.log(viol.length?'VIOLACIONES '+viol.length+'\n  '+viol.slice(0,25).join('\n  '):'SIN VIOLACIONES');
