/* ORÁCULO 1085: Treat X: Capacity Y (Rulebook p.66 «Treat X: Capacity Y» + RESTORE; texto íntegro de la Rules Reference: «choose an allied non-Droid Trooper unit within Range 1 and LOS, place 1 Wound token on the card, remove a total of up to X Wound and/or Poison tokens or restore up to X miniatures; cannot be used if the card has wound tokens ≥ Y»).
   FX-9 Medical Droid (Imperial Corps Trooper, Treat 1: Capacity 2). Comprueba: objetivo válido (Trooper no Droide, ≤ Range 1, LOS), ficha en la carta por uso, tope Y, quita hasta X fichas. */
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));const St=require(J+'/state.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);const UP=D.upgrades.findIndex(u=>u.name==='FX-9 Medical Droid'&&!u.retired);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
function setup(allyName,dist,wounded,poison){
 const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers'),upgrades:[UP]},{id:ui(allyName)}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[]}],3,{});
 const [a,b]=S.players[0].units,e=S.players[1].units[0];place(S,a,10,10);place(S,b,10+dist,10);place(S,e,10,60);
 const U=S.units[b];if(wounded)U.minis.forEach(m=>{if(m.wt>1||D.units[U.def].w>1)m.wounds=1});if(poison)U.tokens.poison=poison;
 S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:a,actions:2,done:[]};S.pend=[];S.lastPass=[false,false];S.units[a].order={rank:'Corps',faceup:true};return {S,a,b}}
const offered=(S,a)=>E.ucardActions(D,S,a).some(o=>/^Treat/.test(o.name));
const cases=[['Stormtroopers (Trooper) cerca y herido',ui('Stormtroopers'),3,true,0,true],['Stormtroopers lejos (> Range 1)',ui('Stormtroopers'),9,true,0,false],['Droides B1 (Droid Trooper) herido',ui('B1 Battle Droids'),3,true,0,false],['Stormtroopers sin nada que tratar',ui('Stormtroopers'),3,false,0,false]];
for(const [lab,uid,dist,w,p,exp] of cases){const {S,a,b}=setup(D.units[uid].name,dist,w,p);const U=S.units[b];const hasW=U.minis.some(m=>m.wounds>0);
 const expd=exp&&hasW;chk(lab+': Treat '+(expd?'se ofrece':'no se ofrece'),offered(S,a)===expd)}
/* uso: ficha en la carta y tope Y=2 */
{const {S,a,b}=setup('Stormtroopers',3,true,0);const U=S.units[b];U.minis.forEach(m=>m.wounds=1);const cap=S.units[a].caps.find(c=>c.kind==='Treat');chk('Treat 1: Capacity 2 registrado (X=1, Y=2)',!!cap&&cap.x===1&&cap.cap===2);
 const base=U.minis.reduce((s,m)=>s+m.wounds,0);
 const nm=E.ucardActions(D,S,a).find(o=>/^Treat/.test(o.name));chk('acción Treat disponible',!!nm);
 if(nm){const r=E.apply(D,S,{t:'ucard',p:0,uid:a,name:nm.name});chk('ucard Treat sin error '+(r.error||''),!r.error);
  if(!r.error){let st=r.state;const pd=st.pend[0];chk('pide objetivo (capTgt)',!!pd&&pd.eff==='capTgt');
   if(pd){const r2=E.apply(D,st,{t:'decide',p:0,uids:[b]});chk('elegir objetivo sin error '+(r2.error||''),!r2.error);
    if(!r2.error){let s2=r2.state;const q=s2.pend[0];if(q&&q.opts){const r3=E.apply(D,s2,{t:'decide',p:0,choice:'heal'});if(!r3.error)s2=r3.state}
     const after=s2.units[b].minis.reduce((s,m)=>s+m.wounds,0);chk('quita exactamente hasta X=1 ficha de Herida ('+base+'→'+after+')',base-after===1);
     chk('usos registrados en la carta = 1 (ficha en la carta)',s2.units[a].caps.find(c=>c.kind==='Treat').used===1);
     const cp=s2.units[a].caps.find(c=>c.kind==='Treat');cp.used=2;chk('con fichas en la carta = Y (2) ya no se ofrece',!offered(s2,a));cp.used=1;s2.cur.done=[];chk('con 1 ficha (< Y) se ofrece otra vez',offered(s2,a))}}}}}
console.log('ORÁCULO 1085 (Treat X: Capacity Y): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
