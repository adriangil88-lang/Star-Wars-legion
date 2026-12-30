// ORÁCULO 1053: Field Commander (rulebook): al inicio de cada Fase de Mando, si el jugador no tiene unidades p (Commander) sin derrotar y ninguna unidad aliada tiene Commander token, esta unidad gana un Commander token (si hay varias con la keyword, el jugador elige); con token, las unidades aliadas a Range 3 de su misma Facción o Afiliación la tratan como un p con Coraje 2 al comprobar Pánico.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),Mi=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=(nm,r)=>D.units.findIndex(u=>u.name===nm&&!u.dup_of&&(!r||u.rank===r));
const FC={'Cassian Andor':['Rebel',ui('Rebel Troopers')],'Major Marquand':['Empire',ui('Stormtroopers')]};
const CMD={Rebel:ui('Leia Organa'),Empire:ui('Darth Vader')};
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y;m.ang=0;m.dead=false})};
const ST=ui('Stormtroopers');

for(const [nm,[fac,trp]] of Object.entries(FC)){const fi=D.units.findIndex(u=>u.name===nm&&!u.dup_of&&(u.kw||[]).some(k=>/^Field Commander/.test(k)));
 const cmd=CMD[fac];
 const run=(ids,fn)=>{const S=E.newGame(D,[{faction:fac,units:ids.map(id=>({id})),hand:[]},{faction:fac==='Empire'?'Rebel':'Empire',units:[{id:fac==='Empire'?ui('Rebel Troopers'):ST}],hand:[]}],3,{});S.units&&Object.values(S.units).forEach(u=>delete u.cmdTok);const ev=[];S.pend=[];if(fn)fn(S);E.startCommand(S,D,ev);return S};
 // 1) sin Commander ni token: gana token
 {const S=run([trp,fi]);const f=S.players[0].units[1];chk(nm+': sin Commander gana Commander token',!!S.units[f].cmdTok);
  const t=S.players[0].units[0];place(S,t,0,0);place(S,f,5,0);
  for(const s of [1,2,3,4,5]){S.units[t].tokens.suppression=s;chk(nm+': aliado a Range 3 usa Coraje 2, sup '+s,Mi.panicked(D,S.units[t],S)===(s>=2*Math.max(D.units[trp].courage,2)))}
  place(S,f,40,0);S.units[t].tokens.suppression=2;chk(nm+': fuera de Range 3 no ayuda (sup 2)',Mi.panicked(D,S.units[t],S)===(2>=2*D.units[trp].courage))}
 // 2) con Commander vivo: no gana token
 {const S=run([trp,fi,cmd]);chk(nm+': con Commander vivo no gana token',!S.units[S.players[0].units[1]].cmdTok)}
 // 3) Commander derrotado: sí gana
 {const S=run([trp,fi,cmd],S=>{S.units[S.players[0].units[2]].defeated=true});chk(nm+': Commander derrotado ⇒ gana token',!!S.units[S.players[0].units[1]].cmdTok)}
 // 4) otra unidad ya tiene token: no gana
 {const S=run([trp,fi],S=>{S.units[S.players[0].units[0]].cmdTok=1});chk(nm+': aliado con token ⇒ no gana',!S.units[S.players[0].units[1]].cmdTok)}
 // 5) kwLost
 {const S=run([trp,fi],S=>{S.units[S.players[0].units[1]].kwLost=['Field Commander']});chk(nm+': sin la keyword (perdida) no gana',!S.units[S.players[0].units[1]].cmdTok)}
 // 6) sin token no ayuda
 {const S=run([trp,fi,cmd]);const t=S.players[0].units[0],f=S.players[0].units[1];place(S,t,0,0);place(S,f,5,0);S.units[t].tokens.suppression=2;chk(nm+': sin token no comparte Coraje',Mi.panicked(D,S.units[t],S)===true)}}
// dos unidades con la keyword: elección del jugador
{const a=D.units.findIndex(u=>u.name==='Cassian Andor'&&!u.dup_of&&(u.kw||[]).some(k=>/^Field Commander/.test(k)));
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:a},{id:a}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});Object.values(S.units).forEach(u=>delete u.cmdTok);S.pend=[];E.startCommand(S,D,[]);
 chk('Dos Field Commander: se pregunta cuál gana el token',(S.pend||[]).some(p=>p.eff==='fcTok'&&p.opts.length===2)&&!Object.values(S.units).some(u=>u.cmdTok&&u.owner===0))}
console.log('ORÁCULO 1053 (Field Commander): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
