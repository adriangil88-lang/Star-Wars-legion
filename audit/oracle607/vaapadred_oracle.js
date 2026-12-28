// ORÁCULO 607: «This Party's Over» (carta de mando Republicana de Mace Windu): «Esta Ronda, cuando Mace Windu use VAAPAD MASTERY mientras está Engaged, añade dados ROJOS de ataque o defensa en lugar de blancos». Vaapad Mastery (FAQ): 1 dado por ficha de Herida, máximo 3. Mace Windu (117, defensa roja; Windu's Lightsaber melee 3 rojos+1 blanco+2 negros; Force Crush 1-2). Rojos solo si la carta la jugó el dueño de Windu, la unidad ES Mace Windu y está Engaged (en contacto de base con un Trooper enemigo); (un Windu Engaged no puede ser blanco de ataques a distancia). Se lee el evento roll (ataque) y defense (defensa).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const MW=117,ST=103,TPO=D.commands.findIndex(c=>c.name==="This Party's Over"),OTH=D.commands.findIndex(c=>c.name==='Ploy');
const cnts=a=>{const o={};a.forEach(c=>o[c]=(o[c]||0)+1);return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]))};
// o: mode 'atk'|'def', rng: el ataque es a distancia, free: Windu NO está en contacto (a 3"), second: segunda unidad enemiga lejana atacante, w: heridas de Windu, play/playDef
function run(o){const S=E.newGame(D,[{faction:'Republic',units:[{id:MW}],hand:[]},{faction:'Empire',units:[{id:ST},{id:ST}],hand:[]}],777);
 const ids=Object.keys(S.units);const a=ids.find(k=>S.units[k].owner===0),e=ids.filter(k=>S.units[k].owner===1),b=e[0],c=e[1];ids.forEach(i=>S.units[i].deployed=true);S.terrain=[];
 S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach(m=>{m.x=30+x;m.y=30;m.ang=Math.PI});let lo=o.free?2.5:0.2,hi=o.free?60:10;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<(o.free?3:0.001))lo=x;else hi=x}f(lo);
 const am=S.units[a].minis[0];
 {const g=d=>{S.units[c].minis.forEach((m,i)=>{m.x=am.x+i*1.2;m.y=am.y-d;m.ang=0});return Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[c],0).shape)};let l=0,h=60;for(let it=0;it<60;it++){const d=(l+h)/2;if(g(d)<(o.second?3:40))l=d;else h=d}g((l+h)/2)}
 am.wounds=o.w===undefined?3:o.w;if(o.play!==undefined)S.players[0].played=o.play;if(o.playDef!==undefined)S.players[1].played=o.playDef;
 S.round=1;S.cur={uid:o.mode==='atk'?a:(o.second?c:b),actions:2,done:[]};
 const A=o.mode==='atk'?a:(o.second?c:b),B=o.mode==='atk'?b:a;
 const po=At.poolOptions(D,S,A,B);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[A]);const ch=[];po.eligible.forEach(x=>{const wi=x.weapons.find(i=>W[i].n===o.w2);if(wi!==undefined&&!ch.length)ch.push({mini:x.mini,weapon:wi})});if(!ch.length)return{err:'sin arma '+o.w2};
 S.units[B].cbonus=20;
 const r=At.resolve(D,S,()=>0.1,A,B,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};
 const rl=r.events.find(x=>x.t==='roll'),df=r.events.find(x=>x.t==='defense');
 return{atk:rl&&cnts(rl.col),def:df&&cnts(df.col),eng:At.isEngaged(D,S,S.units[a])}}
if([TPO,OTH].some(x=>x<0))chk('datos',false);else{
 const L="Windu's Lightsaber",FC='Force Crush',BL='Bludgeon',RF='E-11 Blaster Rifle';
 const base=(r,w,b)=>cnts([...Array(3).fill('red'),'white',...Array(2).fill('black')].concat(Array(r).fill('red'),Array(w).fill('white')));
 const dcols=(r,w)=>cnts([].concat(Array(r).fill('red'),Array(w).fill('white')));
 const A=[
  ['ATAQUE melee Engaged, carta del dueño, 3 Heridas: +3 ROJOS',{mode:'atk',w2:L,play:TPO},base(3,0)],
  ['sin carta: +3 blancos',{mode:'atk',w2:L},base(0,3)],
  ['otra carta (Ploy): +3 blancos',{mode:'atk',w2:L,play:OTH},base(0,3)],
  ['carta jugada por el RIVAL: +3 blancos',{mode:'atk',w2:L,playDef:TPO},base(0,3)],
  ['1 Herida con carta: +1 rojo',{mode:'atk',w2:L,play:TPO,w:1},base(1,0)],
  ['2 Heridas con carta: +2 rojos',{mode:'atk',w2:L,play:TPO,w:2},base(2,0)],
  ['5 Heridas con carta: máximo 3 rojos',{mode:'atk',w2:L,play:TPO,w:5},base(3,0)],
  ['0 Heridas con carta: no añade dados',{mode:'atk',w2:L,play:TPO,w:0},base(0,0)],
  ['ataque a distancia SIN estar Engaged (a 3"), carta jugada: +3 blancos (Windu no está Engaged)',{mode:'atk',w2:FC,free:true,play:TPO},cnts(Array(4).fill('black').concat(Array(3).fill('white')))]];
 for(const[nm,o,ex] of A){const x=run(o);tick('A');if(x.err){chk(nm+' '+x.err,false);continue}chk(nm+': '+ex+' (motor '+x.atk+')',x.atk===ex)}
 const Df=[
  ['DEFENSA melee Engaged, carta del dueño, 3 Heridas, 1 impacto: 1 dado base + 3 ROJOS = 4 rojos',{mode:'def',w2:BL,play:TPO},dcols(4,0)],
  ['sin carta: 1 rojo base + 3 blancos',{mode:'def',w2:BL},dcols(1,3)],
  ['carta del RIVAL: 1 rojo + 3 blancos',{mode:'def',w2:BL,playDef:TPO},dcols(1,3)],
  ['2 Heridas con carta: 1+2 rojos',{mode:'def',w2:BL,play:TPO,w:2},dcols(3,0)],
  ['6 Heridas con carta: máximo 3 → 4 rojos',{mode:'def',w2:BL,play:TPO,w:6},dcols(4,0)],
  ['NO Engaged (a 3" de todos), atacado a distancia, carta: 1 rojo base + 3 blancos',{mode:'def',free:true,w2:RF,play:TPO},dcols(1,3)]];
 for(const[nm,o,ex] of Df){const x=run(o);tick('D');if(x.err){chk(nm+' '+x.err,false);continue}chk(nm+': '+ex+' (motor '+x.def+')',x.def===ex)}}
chk('cobertura '+JSON.stringify(cnt),cnt.A===9&&cnt.D===6);
console.log('ORÁCULO 607 (This Party\'s Over / Vaapad rojo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: heridas voluntarias al recibir la Orden (1-3 Heridas, opcional), otra unidad con Vaapad Mastery (solo Windu), Windu Engaged con unidad no Trooper, rojos en ataque a distancia estando Engaged, orden de dados rojos/blancos en la reserva');
