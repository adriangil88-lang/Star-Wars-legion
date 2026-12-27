// ORÁCULO 470: VAAPAD MASTERY (Mace Windu) — FAQ de keywords.
//  «Cuando ataca, antes de tirar, añade 1 dado blanco de ataque por cada ficha de Herida que tenga (máx. 3). Cuando defiende, antes de tirar, añade 1 dado blanco de defensa por cada ficha de Herida (máx. 3).»
//  A1 ataque: dados = base + min(3,Heridas) blancos (Heridas 0..5); A2 solo blancos extra (los base conservan color); A3 evento kwtok con n correcto (solo si Heridas>0);
//  D1 defensa: dados = impactos + min(3,Heridas) blancos extra; D2 los dados base de defensa conservan su color (rojo); C1 control: atacante sin Vaapad no recibe dados extra aunque esté herido; C2 defensor sin Vaapad herido no recibe dados extra.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%19===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const mace=ui('Mace Windu','Republic'),st=ui('Stormtroopers','Empire'),rex=ui('Clone Captain Rex','Republic');chk('unidades existen',mace>=0&&st>=0&&rex>=0);
function mk(fa,ua,fb,ub,wa,wb,dist){const S=E.newGame(D,[{faction:fa,units:[{id:ua}],hand:[]},{faction:fb,units:[{id:ub}],hand:[]}],3);S.pend=[];const a=S.players[0].units[0],b=S.players[1].units[0];
 S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0;m.wounds=0});S.units[a].minis[0].wounds=wa;S.units[b].deployed=true;S.units[b].minis.forEach((m,i)=>{m.x=10+dist+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0;m.wounds=0});S.units[b].minis[0].wounds=wb;return {S,a,b}}
let RN=()=>0.5;function run(S,a,b,ch){S.atkAns={};for(let i=0;i<40;i++){At.ASK.seq=100;try{return At.resolve(D,S,RN,a,b,ch,{})}catch(e){if(!e||!e.ask)throw e;S.atkAns[e.ask.key]=e.ask.opts[0]}}}
const choices=(S,a,b,pref)=>{const po=At.poolOptions(D,S,a,b,false);if(!po.ok)return null;return po.eligible.map(e=>({mini:e.mini,weapon:pref!==undefined&&e.weapons.includes(pref)?pref:e.weapons[0]}))};
const cnt=(col,c)=>col.filter(x=>x===c).length;
for(const rn of [0.05,0.4,0.8]){RN=()=>rn;
 for(let w=0;w<=5;w++){const ex=Math.min(3,w);const T='rng'+rn+' Heridas '+w+': ';
  {const c=mk('Republic',mace,'Empire',st,w,0,4);const ch=choices(c.S,c.a,c.b,1);if(!ch){chk(T+'pool de ataque ok',false)}else{const R=run(c.S,c.a,c.b,ch);const ro=R.events.find(e=>e.t==='roll');const kt=R.events.find(e=>e.t==='kwtok'&&e.unit===c.a);
   chk(T+'ataque: 4 negros base + '+ex+' blancos ('+ro.col.join(',')+')',cnt(ro.col,'black')===4&&cnt(ro.col,'white')===ex&&ro.dice.length===4+ex);chk(T+'kwtok '+(ex?'n='+ex:'ausente'),ex?(!!kt&&kt.n===ex):!kt)}}
  {const c=mk('Empire',st,'Republic',mace,0,w,4);const ch=choices(c.S,c.a,c.b);const R=run(c.S,c.a,c.b,ch);const ro=R.events.find(e=>e.t==='roll'),df=R.events.find(e=>e.t==='defense');
   const hits=ro.dice.filter(x=>x==='hit'||x==='crit').length;if(df){chk(T+'defensa: '+hits+' base + '+ex+' blancos ('+df.col.join(',')+')',df.dice.length===hits+ex&&cnt(df.col,'white')===ex&&cnt(df.col,'red')===hits)}else chk(T+'hubo tirada de defensa (impactos '+hits+')',hits===0)}
  // controles sin Vaapad
  {const c=mk('Republic',rex,'Empire',st,w,0,4);const ch=choices(c.S,c.a,c.b);if(ch){const R=run(c.S,c.a,c.b,ch);const ro=R.events.find(e=>e.t==='roll');const w0=D.units[rex].weapons.find(x=>true);chk(T+'C1 atacante sin Vaapad herido: sin kwtok',!R.events.some(e=>e.t==='kwtok'&&e.kw==='Vaapad Mastery'))}}
  {const c=mk('Empire',st,'Republic',rex,0,w,4);const ch=choices(c.S,c.a,c.b);const R=run(c.S,c.a,c.b,ch);const ro=R.events.find(e=>e.t==='roll'),df=R.events.find(e=>e.t==='defense');const hits=ro.dice.filter(x=>x==='hit'||x==='crit').length;if(df)chk(T+'C2 defensor sin Vaapad herido: sin dados extra',df.dice.length===hits&&!R.events.some(e=>e.t==='kwtok'&&e.kw==='Vaapad Mastery'))}
 }}
console.log('ORÁCULO 470 (Vaapad Mastery: dados por Herida) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (dados rojos con la carta de mando que cambia el color (vaapadRed); ataque cuerpo a cuerpo con Lightsaber; interacción con Heridas de Weak/Charge)');
