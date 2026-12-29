// ORÁCULO 927: armas con el mismo nombre en una unidad (Rebel Sleeper Cell #38: «Blaster Pistols» cuerpo a cuerpo con Suppressive y «Blaster Pistols» a distancia 1-2). El motor las distingue por índice: en contacto solo las melee (Det Packs, Pistols melee), a distancia solo la de alcance; los datos barridos: único caso en unidades y mejoras.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const dupU=[];D.units.forEach((u,i)=>{if(u.dup_of)return;const n={};(u.weapons||[]).forEach(w=>n[w.n]=(n[w.n]||0)+1);if(Object.values(n).some(v=>v>1))dupU.push(i)});
const dupP=[];D.upgrades.forEach((u,i)=>{const n={};(u.weapons||[]).forEach(w=>n[w[0]]=(n[w[0]]||0)+1);if(Object.values(n).some(v=>v>1))dupP.push(i)});
chk('único caso de armas repetidas en unidades: #38 ('+dupU+')',dupU.length===1&&dupU[0]===38);chk('ninguna mejora con armas repetidas ('+dupP+')',dupP.length===0);tick('sweep');
const SC=38,RT=47;
const el=(dy)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:SC}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+dy;m.dead=false});
 let f=x=>S.units[Z].minis.forEach((m,i)=>{m.y=20+x});let lo=0.5,hi=40;for(let it=0;it<50;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(AT.miniShape(D,S.units[X],0).shape,AT.miniShape(D,S.units[Z],0).shape);if(gp<=0.001)lo=x;else hi=x}
 if(dy===0)f(lo);else f(dy);const po=AT.poolOptions(D,S,X,Z,true);return {el:(po.eligible||[]).find(q=>q.mini===0),melee:po.melee}};
const m=el(0),r=el(9);
chk('contacto: elegibles Det Packs (0) y Pistols melee (1), no la de distancia (2): '+JSON.stringify(m.el&&m.el.weapons),m.el&&m.el.weapons.includes(0)&&m.el.weapons.includes(1)&&!m.el.weapons.includes(2));tick('melee');
chk('a distancia 9: solo Pistols 1-2 si alcance, nunca las melee: '+JSON.stringify(r.el&&r.el.weapons),!r.el||(!r.el.weapons.includes(0)&&!r.el.weapons.includes(1)));tick('ranged');
const r2=el(6);chk('a distancia ~Range 1: Blaster Pistols (índice 2) elegible: '+JSON.stringify(r2.el&&r2.el.weapons),r2.el&&r2.el.weapons.includes(2)&&!r2.el.weapons.includes(1));tick('r1');
console.log('ORÁCULO 927 (armas con mismo nombre) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
