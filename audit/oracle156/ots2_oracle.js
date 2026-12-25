// ORÁCULO 167: Out of the Shadows, DIVULGE: elegir hasta 2 unidades [Children of the Watch] aliadas; ganan Infiltrate esta partida
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CC=require(J+'cardcmd.js'),CF=require(J+'cardfx.js'),At=require(J+'attack.js');
let V=[],N=0;const so=D.commands.find(x=>x.name==='Standing Orders').i,c=D.commands.find(x=>x.name==='Out of the Shadows');
if(!/DIVULGE: Resolve Setup Effects step\. Choose up to 2 allied \[Children of the Watch\] units\. The chosen units have Infiltrate this Game/.test(c.txt))V.push('TXT cambió');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
function scene(withCotw){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(withCotw?'Din Djarin (CotW)':'Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[c.i,so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],4,{format:'standard'});for(const id of Object.keys(S.units))S.units[id].deployed=true;return S}
N++;if(!CC.DIV['Out of the Shadows']||CC.DIV['Out of the Shadows'].pend!=='ots')V.push('la carta no está en la tabla DIV');
{const S=scene(true);N++;const l=CC.divulgeList(D,S,0);if(!l.includes(c.i))V.push('Out of the Shadows no se ofrece para divulgar');
 S.pend=[];const pd={p:0,data:{card:c.i,name:'Out of the Shadows'}};CF.effects.divulge(D,S,{rnd:()=>0.5},pd,{choice:'divulge'},[]);
 const q=(S.pend||[]).find(x=>x.eff==='kwAll');if(!q)V.push('el Divulge no ofrece elegir unidades');else{const [dj,rt]=S.players[0].units;
  if(!q.cand.includes(dj))V.push('Din Djarin (CotW) no es candidato');if(q.cand.includes(rt))V.push('una unidad que no es [Children of the Watch] es candidata');
  if(q.max!==Math.min(2,q.cand.length))V.push('máximo incorrecto '+q.max);
  CF.effects.kwAll(D,S,{rnd:()=>0.5},q,{uids:[dj]},[]);let has=At.ukw(D,S.units[dj]).includes('Infiltrate');if(process.env.MUT==='i')has=false;if(!has)V.push('Din Djarin no gana Infiltrate')}}
{const S=scene(false);N++;S.pend=[];CF.effects.divulge(D,S,{rnd:()=>0.5},{p:0,data:{card:c.i,name:'Out of the Shadows'}},{choice:'divulge'},[]);if((S.pend||[]).some(x=>x.eff==='kwAll'))V.push('ofrece unidades sin ninguna [Children of the Watch]')}
console.log('ORÁCULO 167 (Out of the Shadows, Divulge): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: 1 (A Beautiful Friendship: Órdenes adicionales no implementadas)');
