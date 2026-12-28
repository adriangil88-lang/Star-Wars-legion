// ORÁCULO 554: rasgos de arco de Tours ligados a la prioridad y al Rally (js/tfx.js onReveal / actPhase / rallyAdj) contra D.tours.arc_effects: Behind Schedule («tras revelar las Cartas de Mando, si tu carta tiene MENOS pips que la del rival: 2 Supresión y 2 Observation»), Flat Footed («al inicio de la Fase de Activación, si el rival jugó una carta con MENOS pips que la tuya: 1 Supresión»), Scrambled («Trooper no Droid tira 1 dado menos al Rally»), Weight of Responsibility («con ficha de Orden boca arriba, otras aliadas a Range 1 tiran 1 dado adicional en el Rally»). Todas las parejas de pips 1–4 × ajuste de pips, ambos jugadores con los rasgos.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),TFX=require(J+'tfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||23)===0)ok=!ok;if(!ok)viol.push(m)};
const AE=D.tours.arc_effects;
for(const k of ['Behind Schedule','Flat Footed','Scrambled','Weight of Responsibility'])chk('texto '+k+' existe',!!AE[k]);
chk('Behind Schedule: fewer pips, 2 Suppression y 2 Observation',/fewer pips/.test(AE['Behind Schedule'])&&/2 Suppression/.test(AE['Behind Schedule'])&&/2 Observation/.test(AE['Behind Schedule']));
chk('Flat Footed: opponent fewer pips, 1 Suppression',/opponent played a Command Card with fewer pips/.test(AE['Flat Footed'])&&/1 Suppression/.test(AE['Flat Footed']));
chk('Scrambled: 1 less die non-Droid Trooper',/non-Droid Trooper[^.]*rolls 1 less die/.test(AE['Scrambled']));
chk('Weight: 1 additional die Range 1 faceup Order',/faceup Order token[^.]*Range 1[^.]*1 additional die/.test(AE['Weight of Responsibility']));
const storm=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of),reb=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const byPip={};D.commands.forEach((c,i)=>{(byPip[c.pip]=byPip[c.pip]||[]).push(i)});
const ids=S=>Object.keys(S.units);
function game(a,b){const S=E.newGame(D,[{faction:'Empire',units:a,hand:[]},{faction:'Rebel',units:b,hand:[]}],9);S.terrain=[];S.round=2;return S}
const place=(S,id,x,y)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,i)=>{m.x=x+(i%3)*1.1;m.y=y+Math.floor(i/3)*1.1;m.ang=0})};
const own=(S,p)=>ids(S).filter(k=>S.units[k].owner===p);
// 1) pips
for(const pa of [1,2,3,4])for(const pb of [1,2,3,4])for(const adj of [[0,0],[1,0],[0,1],[2,2]]){
 const S=game([{id:storm,tours:{sb:['Behind Schedule','Flat Footed'],comm:[]}}],[{id:reb,tours:{sb:['Behind Schedule','Flat Footed'],comm:[]}}]);
 own(S,0).concat(own(S,1)).forEach((id,i)=>place(S,id,10,10+i*14));S.players[0].played=byPip[pa][0];S.players[1].played=byPip[pb][0];S.pipAdj=adj;
 const ea=Math.max(0,pa-adj[0]),eb=Math.max(0,pb-adj[1]);const s0=ids(S).map(k=>S.units[k].tokens.suppression),o0=ids(S).map(k=>S.units[k].tokens.observation||0);
 TFX.onReveal(D,S,[]);const afterRev=ids(S).map(k=>S.units[k].tokens.suppression);TFX.actPhase(D,S,[]);
 ids(S).forEach((k,i)=>{const u=S.units[k],p=u.owner,mine=p===0?ea:eb,their=p===0?eb:ea;const sup=!/Vehicle$/.test(D.units[u.def].type||'');if(!sup)return;
  tick('P');chk('Behind Schedule p'+p+' pips '+mine+' vs '+their+': +'+(mine<their?2:0)+' Supresión y Observation (hay '+(afterRev[i]-s0[i])+'/'+((u.tokens.observation||0)-o0[i])+')',(afterRev[i]-s0[i])===(mine<their?2:0)&&((u.tokens.observation||0)-o0[i])===(mine<their?2:0));
  chk('Flat Footed p'+p+' pips '+mine+' vs '+their+': +'+(their<mine?1:0)+' Supresión (hay '+(u.tokens.suppression-afterRev[i])+')',(u.tokens.suppression-afterRev[i])===(their<mine?1:0))})}
// 2) Scrambled en todas las unidades (rallyAdj)
D.units.forEach((d,uid)=>{if(d.retired||d.old||d.dup_of!=null||!d.img||!/EMPIRE|REBEL|REPUBLIC|SEPARATIST|MERCENARY/.test(d.faction))return;
 const S=game([{id:uid,tours:{sb:['Scrambled'],comm:[]}}],[{id:reb}]);const id=ids(S).find(k=>S.units[k].def===uid);place(S,id,10,10);const t=(d.type||'').trim();
 const exp=/Trooper$/.test(t)&&!/Droid/.test(t)?-1:0;tick('S');chk(d.name+' ('+t+') Scrambled rallyAdj '+exp,TFX.rallyAdj(D,S,id,[])===exp);
 const S2=game([{id:uid}],[{id:reb}]);const i2=ids(S2).find(k=>S2.units[k].def===uid);place(S2,i2,10,10);chk(d.name+' sin Scrambled rallyAdj 0',TFX.rallyAdj(D,S2,i2,[])===0)});
// 3) Weight of Responsibility
for(const [dist,faceup,exp] of [[3,true,1],[5,true,1],[11,true,0],[14,true,0],[3,false,0]]){const S=game([{id:storm,tours:{sb:['Weight of Responsibility'],comm:[]}},{id:storm}],[{id:reb}]);const[a,b]=own(S,0);place(S,a,10,10);place(S,b,10+dist,10);place(S,own(S,1)[0],10,40);S.units[a].order={faceup};tick('W');
 chk('Weight: aliada a '+dist+'" con Orden '+(faceup?'boca arriba':'boca abajo')+' → '+exp,TFX.rallyAdj(D,S,b,[])===exp);chk('Weight: la propia unidad no se beneficia',TFX.rallyAdj(D,S,a,[])===0)}
{const S=game([{id:storm,tours:{sb:['Weight of Responsibility'],comm:[]}},{id:storm}],[{id:reb,tours:{sb:['Weight of Responsibility'],comm:[]}}]);const[a,b]=own(S,0);const e=own(S,1)[0];place(S,a,10,10);place(S,b,13,10);place(S,e,10,40);S.units[e].order={faceup:true};tick('W');chk('Weight: la unidad enemiga con el rasgo no ayuda',TFX.rallyAdj(D,S,b,[])===0)}
for(const k of ['P','S','W'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=(k==='S'?100:5));
console.log('ORÁCULO 554 (Tours en partida: Behind Schedule, Flat Footed por pips; Scrambled y Weight of Responsibility en el Rally): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Vehicle con Scrambled y marcador de daño (sin dado blanco al activar, 1 acción menos); Compromised (Backup/Guardian); Losing Faith (−1 ficha en Remove Token); Supresión de Vehicles/Droids sin Coraje (no suprimibles); Observation en Vehicles');
