// ORÁCULO 156: cartas de mando que no tenían entrada SPEC (Close Formation, Courageous Counterattack): mide el efecto en el motor
const path=require('path');const J=path.join(__dirname,'../../js/');const D=JSON.parse(require('fs').readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js'),CC=require(J+'cardcmd.js');
let V=[],N=0,unv=[];const viol=m=>V.push(m);
const cmd=n=>D.commands.find(c=>c.name===n),so=cmd('Standing Orders').i;
const uid=(n,aff)=>D.units.findIndex(u=>u.name===n&&(!aff||u.aff===aff)&&!u.dup_of);
// ---- Courageous Counterattack: texto
const cc=cmd('Courageous Counterattack');
if(!/for each Wound token and miniature from that unit that was previously defeated, add 1 white attack die/.test(cc.txt)||!/treat their Courage as "-"/.test(cc.txt))viol('TXT cambió Courageous Counterattack');
const sk=uid('Ewok Skirmishers'),wk=uid('Wicket'),lk=uid('Luke Skywalker');
function scene(card,{wounds=0,dead=0,faceup=true}={}){
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:wk},{id:sk}],hand:[card,so]},{faction:'Empire',units:[{id:uid('Stormtroopers')}],hand:[so]}],5,{});
 const ids=S.players[0].units,A=S.units[ids[1]],B=S.units[S.players[1].units[0]];
 [A,B].forEach(u=>u.deployed=true);S.players[0].played=card;
 A.minis.forEach((m,i)=>{m.x=20;m.y=20+i*0.2});B.minis.forEach((m,i)=>{m.x=20.9;m.y=20+i*0.2});A.minis.forEach(m=>{m.x=20});
 A.order=faceup?{faceup:true,type:'aim'}:{faceup:false};
 A.minis[0].wounds=wounds;for(let i=0;i<dead;i++)A.minis[A.minis.length-1-i].dead=true;
 CC.onReveal(D,S,{rnd:()=>0.5},[]);
 return {S,id:ids[1],did:S.players[1].units[0],A};}
function whites(sc,card){try{if(CC.refreshDyn)CC.refreshDyn(D,sc.S);const r=At.resolve(D,sc.S,()=>0.5,sc.id,sc.did,[{mini:0,weapon:0}],{});const ev=r.events||r.ev||[];const e=ev.find(x=>x.t==='cmdfx'&&x.card==='Courageous Counterattack');return e?+((/añade (\d+)/.exec(e.txt)||[])[1]):0}catch(e){return 'ERR '+e.message.slice(0,80)}}
for(const [w,d] of [[0,0],[2,0],[1,1],[0,2],[3,2]]){
 const a=whites(scene(cc.i,{wounds:w,dead:d}));N++;
 if(String(a).startsWith('ERR')){unv.push('Courageous Counterattack: escena no montable '+a);continue}
 let exp=w+d;if(process.env.MUT==='cc')exp+=1;
 if(a!==exp)viol('CC: '+w+' heridas + '+d+' minis derrotadas → esperado '+exp+' dados blancos, motor '+a);
 const n=whites(scene(so,{wounds:w,dead:d}));N++;if(n!==0&&!String(n).startsWith('ERR'))viol('CC: dados blancos sin la carta ('+n+')');
 const f=whites(scene(cc.i,{wounds:w,dead:d,faceup:false}));N++;if(f!==0&&!String(f).startsWith('ERR'))viol('CC: dados blancos sin ficha de Orden boca arriba ('+f+')');
}
// Coraje "-": unidad Bright Tree con Orden boca arriba
{const sc=scene(cc.i,{});if(CC.refreshDyn)CC.refreshDyn(D,sc.S);N++;if(!sc.A.courDash)viol('CC: Coraje no pasa a «-» con Orden boca arriba');
 const sc2=scene(cc.i,{faceup:false});if(CC.refreshDyn)CC.refreshDyn(D,sc2.S);N++;if(sc2.A.courDash)viol('CC: Coraje «-» sin Orden boca arriba');}
// ---- Close Formation
const cf=cmd('Close Formation');
if(!/within Range 1 of another allied \[Clan Kryze\] unit, those units gain Precise 1 and Outmaneuver/.test(cf.txt))viol('TXT cambió Close Formation');
const bo=uid('Bo-Katan Kryze',undefined),kv=uid('Clan Kryze Veterans');
{const mk=(card,dx)=>{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:kv},{id:kv}],hand:[card,so],battleForce:'mando'},{faction:'Empire',units:[{id:uid('Stormtroopers')}],hand:[so]}],5,{});
  const ids=S.players[0].units;const [a,b]=ids.map(i=>S.units[i]);[a,b].forEach(u=>u.deployed=true);S.players[0].played=card;CC.onReveal(D,S,{rnd:()=>0.5},[]);
  a.minis.forEach(m=>{m.x=20;m.y=20});b.minis.forEach(m=>{m.x=20+dx;m.y=20});if(CC.refreshDyn)CC.refreshDyn(D,S);return {S,a,b}};
 const has=(u,k)=>(At.ukw(D,u)||[]).some(x=>String(x).toLowerCase().startsWith(k.toLowerCase()));
 for(const [dx,want] of [[3,true],[5.9,true],[7.6,false],[12,false]]){
  const s=mk(cf.i,dx);N++;const w=process.env.MUT==='cf'?!want:want;
  for(const u of [s.a,s.b]){const g=has(u,'Precise')&&has(u,'Outmaneuver');
   if(g!==w)viol('CF: distancia '+dx+'″ → esperado '+(w?'gana':'no gana')+' Precise 1 y Outmaneuver, motor '+(g?'gana':'no gana'))}
  const s0=mk(so,dx);N++;if(has(s0.a,'Outmaneuver')&&!s0.a.kwAdd)viol('CF: Outmaneuver sin la carta')}
 // sin Orden: igualmente (no exige ficha)
 const s=mk(cf.i,3);s.a.order=null;if(CC.refreshDyn)CC.refreshDyn(D,s.S);N++;if(!((At.ukw(D,s.a)||[]).some(x=>/Outmaneuver/i.test(x))))viol('CF: exige ficha de Orden y el texto no la pide');
}
console.log('ORÁCULO 156 (cartas de mando antes sin SPEC: Close Formation, Courageous Counterattack): '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,12).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');
console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
