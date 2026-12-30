// ORÁCULO 1011: mejoras sin cobertura previa por nombre: Saboteur (Assault 1 a las otras armas a distancia), The Darksaber (Bo-Katan), Snowtrooper Squad, Champion of the Watch.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js'),Dice=require(J+'/dice.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired).i;
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
function g(fac,list,opp){return E.newGame(D,[{faction:fac,units:list.map(([n,u])=>({id:ui(n),upgrades:u?[up(u)]:[]})),hand:[]},{faction:'Rebel',units:(opp||['Rebel Troopers']).map(n=>({id:ui(n)})),hand:[]}],3,{})}
const kw=(S,i)=>At.ukw(D,S.units[i]);
/* Snowtrooper Squad: Indomitable */
{const S=g('Empire',[['Snowtroopers','Snowtrooper Squad']]);const u=Object.keys(S.units)[0];chk('Snowtrooper Squad: Indomitable ('+kw(S,u).join('|')+')',kw(S,u).includes('Indomitable'));chk('Snowtrooper Squad: 9 miniaturas ('+S.units[u].minis.length+')',S.units[u].minis.length===9)}
/* Champion of the Watch: This Is the Way y afiliación */
{const S=g('Mercenary',[['Mandalorian Hunter','Champion of the Watch']]);const u=Object.keys(S.units)[0];chk('Champion of the Watch: gana This Is the Way: Aim 1 or Dodge 1',kw(S,u).some(k=>/^This Is the Way/.test(k)));chk('Champion of the Watch: cambia la afiliación a Children of the Watch ('+S.units[u].aff+')',/Watch/.test(S.units[u].aff||''))}
/* The Darksaber (Bo-Katan): Allies of Convenience, Immune: Pierce y aura MASTW a Mandalorian Troopers aliados */
{const S=g('Mercenary',[['Bo-Katan Kryze','The Darksaber (Bo-Katan)'],['Mandalorian Initiates'],['Mandalorian Warriors']],['Stormtroopers']);const [b,i1,w]=Object.keys(S.units);const foe=Object.keys(S.units).find(x=>S.units[x].owner===1);
 chk('Darksaber (Bo-Katan): Bo-Katan gana Allies of Convenience e Immune: Pierce',kw(S,b).includes('Allies of Convenience')&&kw(S,b).includes('Immune: Pierce'));
 place(S,b,10,10);place(S,i1,10,14);place(S,w,10,18);place(S,foe,40,40);CC.refreshDyn(D,S);
 chk('Darksaber (Bo-Katan): aliado Mandalorian Trooper gana Mandalorians Are Stronger Together ('+kw(S,i1).join('|')+')',kw(S,i1).includes('Mandalorians Are Stronger Together'));
 chk('Darksaber (Bo-Katan): el rival no la gana',!kw(S,foe).includes('Mandalorians Are Stronger Together'));
 S.units[b].defeated=true;CC.refreshDyn(D,S);chk('Darksaber (Bo-Katan): si la unidad con la mejora es derrotada el aura desaparece ('+kw(S,i1).join('|')+')',!kw(S,i1).includes('Mandalorians Are Stronger Together'))}
/* Saboteur: «When this weapon is added to an Attack Pool, other Ranged weapons in that Attack Pool gain Assault 1» (se comprueba por kws de la reserva con un ataque) */
for(const [fac,unit,upg,wn] of [['Mercenary','BX-Series Droid Commandos','Dioxis Mine Saboteur','Dioxis Mine']]){
 const run=(useSab)=>{const S=g(fac,[[unit,upg]],['Rebel Troopers']);const a=Object.keys(S.units)[0],d=Object.keys(S.units).find(x=>S.units[x].owner===1);place(S,a,10,10);place(S,d,10,11.4);S.format='standard';S.phase='activation';S.sub='acting';S.turn=0;S.units[a].order={rank:'Special Forces',faceup:true};S.cur={uid:a,actions:2,done:[],suppressed:false,needRally:false};
  const po=At.poolOptions(D,S,a,d);const W=At.weaponsOf(D,S.units[a]);const ch=[];for(const el of po.eligible)for(const wi of el.weapons){const w=W[wi];const isS=/Saboteur$/.test(w.upName||'');if(isS===useSab&&!ch.some(c=>c.mini===el.mini))ch.push({mini:el.mini,weapon:wi})}
  const mixed=[];for(const el of po.eligible){const sw=el.weapons.find(wi=>/Saboteur$/.test(W[wi].upName||''));const rw=el.weapons.find(wi=>!/melee/.test(W[wi].rng)&&!/Saboteur$/.test(W[wi].upName||''));if(useSab&&sw!==undefined)mixed.push({mini:el.mini,weapon:sw});if(rw!==undefined&&!mixed.some(c=>c.mini===el.mini))mixed.push({mini:el.mini,weapon:rw})}
  const orig=Dice.rollPool;let seen=null;Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:'blank'}));let R;try{R=E.apply(D,S,{t:'attack',p:0,uid:a,target:d,choices:useSab?mixed:mixed.filter(c=>!/Saboteur$/.test(W[c.weapon].upName||''))})}finally{Dice.rollPool=orig}
  return {R,S,ev:(R.events||[]),err:R.error,n:mixed.length}};
 const r1=run(true),r0=run(false);
 const txt=JSON.stringify((r1.R&&r1.R.events||[])).includes('Assault');
 chk('Saboteur ('+upg+'): con el arma Saboteur en la reserva, el ataque se resuelve sin error ('+(r1.err||'ok')+', armas '+r1.n+')',!r1.err);
 chk('Saboteur ('+upg+'): la reserva con el arma Saboteur mejora dados por Assault 1 en las otras armas a distancia',(()=>{const e=(r1.R.events||[]).find(x=>x.t==='roll'||x.t==='atkSum');return (r1.R.events||[]).some(x=>x.t==='upfx'&&/Saboteur/.test(x.up||'')&&/Assault 1/.test(x.txt||''))})());
 chk('Saboteur ('+upg+'): sin arma Saboteur no hay efecto Assault',!(r0.R.events||[]).some(x=>x.t==='upfx'&&/Saboteur/.test(x.up||'')))}
console.log('ORÁCULO 1011 (mejoras sin cobertura previa): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
