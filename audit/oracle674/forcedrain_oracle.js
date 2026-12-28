// ORÁCULO 674: Force Drain — «tira 3 dados de ataque negros; por cada impacto (hit) el enemigo gana 1 Supresión. Después: si está en Pánico gana 1 Veneno y esta unidad quita 1 Herida; si está Suprimido pero no en Pánico gana 1 Inmovilización». Dado negro: 3 hit, 1 crit, 1 surge, 3 blank (los crit no cuentan como hit). Efecto ejecutado con CardFx.effects.upAct y rnd controlado. Esperado calculado a mano. Plantilla 673.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FD=D.upgrades.findIndex(u=>u.name==='Force Drain');
// caras por tirada: r=floor(rnd*8): 0-2 hit, 3 crit, 4 surge, 5-7 blank
function run(o){const S=E.newGame(D,[{faction:'Empire',units:[{id:74,upgrades:[FD]}],hand:[]},{faction:'Rebel',units:[{id:o.tid||47}],hand:[]}],5);
 const[h]=S.players[0].units,[t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 const vm=S.units[h].minis.find(m=>!m.dead);vm.wounds=o.vw===undefined?2:o.vw;S.units[t].tokens.suppression=o.pre||0;
 const seq=o.r.slice();CX.setD(D);const ev=[];let err=null;
 try{CX.effects.upAct(D,S,{rnd:()=>seq.length?seq.shift():0.99},{data:{name:'Force Drain',ef:'drain',uid:h}},{uids:[t]},ev)}catch(e){err=e.message}
 const T=S.units[t].tokens;return{sup:T.suppression||0,poi:T.poison||0,imm:T.immobilize||0,vw:vm.wounds,err}}
const C=[
 ['3 hits (Rebel Troopers Coraje 1): 3 Supresión → Pánico: +1 Veneno y Vader quita 1 Herida',{r:[0.1,0.1,0.1]},x=>x.sup===3&&x.poi===1&&x.vw===1&&x.imm===0],
 ['1 hit + 2 blancos: 1 Supresión → Suprimido sin Pánico: +1 Inmovilización',{r:[0.1,0.9,0.9]},x=>x.sup===1&&x.imm===1&&x.poi===0&&x.vw===2],
 ['0 hits (crit, surge, blank): sin Supresión ni efectos',{r:[0.4,0.55,0.9]},x=>x.sup===0&&x.imm===0&&x.poi===0&&x.vw===2],
 ['2 hits: 2 Supresión ≥ 2×Coraje → Pánico: Veneno y cura',{r:[0.1,0.2,0.9]},x=>x.sup===2&&x.poi===1&&x.vw===1],
 ['Pánico sin Heridas en Vader: Veneno sí, nada que quitar',{r:[0.1,0.1,0.1],vw:0},x=>x.sup===3&&x.poi===1&&x.vw===0],
 ['Objetivo Vehículo (Empire 67→ AT-RT Rebel 26): sin Supresión posible',{r:[0.1,0.1,0.1],tid:26},x=>x.sup===0]];
for(const[nm,o,f] of C){tick('Q');const x=run(o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===C.length);
console.log('ORÁCULO 674 (Force Drain): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: objetivo Engaged real, Pánico del Vehículo (no aplica), Veneno vs inmunidad.');
