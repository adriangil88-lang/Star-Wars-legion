// ORÁCULO 1051: «Commanders and Checking for Panic» (rulebook p.15): al comprobar Pánico, si hay ≥1 Commander aliado con Coraje mayor a Range 3, se usa el más alto; Coraje nulo «-» de un Commander aliado a Range 3 ⇒ nunca Pánico; un Commander fuera de Range 3, enemigo, derrotado, sin desplegar o un no-Commander NO ayuda. Colocación sintética con márgenes amplios (5 dentro, 40 fuera).
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),Mi=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const TR=ui('Rebel Troopers'),ST=ui('Stormtroopers');
const cmds=D.units.map((u,i)=>[u,i]).filter(([u,i])=>!u.dup_of&&u.rank==='Commander'&&u.faction==='REBEL'&&!/Field Commander|Command Vehicle|Self-|Faltering|Feared/.test((u.kw||[]).join()));
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y;m.ang=0;m.dead=false})};
for(const [cu,ci] of cmds){
 const cc=cu.courage;
 for(const [lab,dist,mod] of [['a 5 (Range 1)',5,null],['a 40 (fuera de Range 3)',40,null],['derrotado',5,'def'],['sin desplegar',5,'und']]){
  const S=E.newGame(D,[{faction:'Rebel',units:[{id:TR},{id:ci}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});
  const [t,c]=S.players[0].units;place(S,t,0,0);place(S,c,dist,0);if(mod==='def')S.units[c].defeated=true;if(mod==='und')S.units[c].deployed=false;
  const helps=!mod&&dist<=18;
  for(const s of [1,2,3,4,5,6]){S.units[t].tokens.suppression=s;
   const base=2*(D.units[TR].courage);let exp;
   if(!helps)exp=s>=base;else if(typeof cc!=='number')exp=false;else exp=s>=2*Math.max(D.units[TR].courage,cc);
   chk(cu.name+' (Coraje '+cc+') '+lab+' sup '+s+': Pánico '+exp,Mi.panicked(D,S.units[t],S)===exp)}}
 // un Commander enemigo no ayuda
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:TR}],hand:[]},{faction:'Rebel',units:[{id:ci}],hand:[]}],3,{});
 const t=S.players[0].units[0],c=S.players[1].units[0];place(S,t,0,0);place(S,c,5,0);S.units[t].tokens.suppression=2;
 chk(cu.name+' enemigo no comparte Coraje (sup 2, Coraje 1 ⇒ Pánico)',Mi.panicked(D,S.units[t],S)===true)}
// un no-Commander aliado con Coraje alto no ayuda
{const hi=D.units.map((u,i)=>[u,i]).find(([u,i])=>!u.dup_of&&u.faction==='REBEL'&&u.rank!=='Commander'&&typeof u.courage==='number'&&u.courage>=2);
 if(hi){const S=E.newGame(D,[{faction:'Rebel',units:[{id:TR},{id:hi[1]}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});const [t,c]=S.players[0].units;place(S,t,0,0);place(S,c,5,0);S.units[t].tokens.suppression=2;
  chk(hi[0].name+' (no Commander) no comparte Coraje',Mi.panicked(D,S.units[t],S)===true)}}
// Coraje propio mayor que el del Commander: se mantiene el propio (usa «el más alto»)
{const hiI=D.units.findIndex(u=>u.name==='Luke Skywalker'&&u.courage===3&&!u.dup_of),loI=D.units.findIndex(u=>u.name==='Leia Organa'&&!u.dup_of);
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:hiI},{id:loI}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});const [t,c]=S.players[0].units;place(S,t,0,0);place(S,c,5,0);
 chk('panicCourage = el más alto (3)',Mi.panicCourage(D,S.units[t],S)===3);for(const sp of [3,4,5,6]){S.units[t].tokens.suppression=sp;chk('Coraje propio 3 > Commander 2, sup '+sp+': Pánico '+(sp>=6),Mi.panicked(D,S.units[t],S)===(sp>=6))}}
// Commander con Coraje nulo (Darth Vader) a Range 3: nunca Pánico
{const vd=D.units.findIndex(u=>u.name==='Darth Vader'&&!u.dup_of);const S=E.newGame(D,[{faction:'Empire',units:[{id:ST},{id:vd}],hand:[]},{faction:'Rebel',units:[{id:TR}],hand:[]}],3,{});const [t,c]=S.players[0].units;place(S,t,0,0);place(S,c,5,0);
 for(const sp of [2,4,8]){S.units[t].tokens.suppression=sp;chk('Darth Vader (Coraje -) cerca, sup '+sp+': nunca Pánico',Mi.panicked(D,S.units[t],S)===false)}
 place(S,c,40,0);S.units[t].tokens.suppression=2;chk('Darth Vader lejos: Pánico con sup 2',Mi.panicked(D,S.units[t],S)===true)}
console.log('ORÁCULO 1051 (Coraje compartido de Commanders a Range 3): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
