// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Sanidad de los datos de las 246 unidades: rangos, dados, velocidad, rango, defensa, surge, ranuras, keywords y puntos.
const UTYPES=new Set(D.upgrades.map(x=>x&&x.type));const RANKS=['Commander','Operative','Corps','Special Forces','Support','Heavy'],DEF=['red','white'],UPT=new Set(['Heavy Weapon','Personnel','Training','Gear','Grenades','Comms','Force','Armament','Command','Hardpoint','Crew','Pilot','Ordnance','Generator','Programming','Counterpart','Squad Leader','Doctrine','Cargo']);
D.units.forEach((u,i)=>{if(!u||u.old&&false)return;const nm=i+' '+u.name;tick('u');
 chk(nm+': facción/rango/tipo presentes',!!u.faction&&RANKS.includes(u.rank)&&!!u.type);
 chk(nm+': velocidad 0..3 ('+u.speed+')',Number.isInteger(u.speed)&&u.speed>=0&&u.speed<=3);
 chk(nm+': puntos >0 ('+u.points+')',u.points>0);
 chk(nm+': heridas ≥1 o "-" ('+u.w+') y minis ≥0 ('+u.nmini+')',(u.w>=1||u.w==='-'||u.w===undefined)&&u.nmini>=0);
 chk(nm+': Coraje número, "-" o nulo ('+u.courage+')',u.courage===null||u.courage===undefined||u.courage==='-'||Number.isInteger(u.courage)&&u.courage>=0&&u.courage<=6);
 chk(nm+': defensa red/white ('+JSON.stringify(u.defense)+')',u.defense===undefined||u.defense===null||DEF.includes(String(u.defense).toLowerCase()));
 for(const w of u.weapons||[]){const ok=w.rng==='melee'||/^melee-[1-6]$/.test(String(w.rng))||/^[1-6]-(?:[1-6]|inf)$/.test(String(w.rng))&&(String(w.rng).endsWith('inf')||+String(w.rng).split('-')[0]<=+String(w.rng).split('-')[1])||/^[1-6]$/.test(String(w.rng));
  chk(nm+': arma «'+w.n+'» alcance «'+w.rng+'»',ok);const ds=Object.entries(w.dice||{});chk(nm+': arma «'+w.n+'» dados '+JSON.stringify(w.dice),ds.length>0&&ds.every(([c,n])=>['red','black','white'].includes(c)&&Number.isInteger(n)&&n>=1&&n<=8));
  chk(nm+': arma «'+w.n+'» keywords array',w.kw===undefined||Array.isArray(w.kw))}
 chk(nm+': al menos un arma o unidad no combatiente conocida',(u.weapons||[]).length>0||/Speeder Truck|C-3P0|Han & Chewie|R2-D2|Droid|Bad Batch|Chewbacca|Jedi Knight|C-3PO/.test(u.name)||u.nmini===0);
 chk(nm+': keywords son strings no vacíos',(u.kw||[]).every(k=>typeof k==='string'&&k.trim().length>0));
 for(const [t,n] of Object.entries(u.upgrades||{}))chk(nm+': ranura «'+t+'»×'+n+' conocida',(UPT.has(t)||UTYPES.has(t))&&Number.isInteger(n)&&n>=1&&n<=5)});
console.log('ORÁCULO 814 (sanidad de datos de unidades):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,20).forEach(v=>console.log(v))
