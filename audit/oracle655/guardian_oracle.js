// ORÁCULO 655: Guardian X (Attack.guardians): una unidad Suppressed (fichas >= Coraje propio+Tours+cbonus) no puede usar Guardian; a Range 1 (6") y LOS del defensor; solo Trooper aliado; propia Guardian del defensor lo impide.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const GU=242,DEF=103;
function run(o){const e={id:GU};if(o.cour)e.tours={cour:o.cour,kw:[],comm:[],res:0,wt:0};
 const S=E.newGame(D,[{faction:'Empire',units:[e,{id:o.def||DEF}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],9);
 const[g,d]=S.players[0].units,[at]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[g].minis.forEach((x,k)=>{x.x=10+(o.gd||0);x.y=10+k*2;x.ang=0});S.units[d].minis.forEach((x,k)=>{x.x=14;x.y=10+k*1.4;x.ang=0});S.units[at].minis.forEach((x,k)=>{x.x=30;x.y=10+k*1.4;x.ang=0});
 S.units[g].tokens.suppression=o.t||0;if(o.cb)S.units[g].cbonus=o.cb;
 const po={W:At.worldOf(D,S),melee:false};return At.guardians(D,S,d,po,false).some(x=>x.id===g)}
const cases=[
 ['Royal Guard (Coraje 2) sin fichas a Range 1: puede Guardian',{},true],
 ['1 ficha (< Coraje 2): puede',{t:1},true],
 ['2 fichas = Coraje: Suppressed → NO',{t:2},false],
 ['2 fichas y Tours Coraje +1 (Coraje 3): no Suppressed → puede',{t:2,cour:1},true],
 ['3 fichas y Tours +1: Suppressed → NO',{t:3,cour:1},false],
 ['2 fichas y cbonus +1: no Suppressed → puede',{t:2,cb:1},true],
 ['3 fichas y cbonus +1: Suppressed → NO',{t:3,cb:1},false],
 ['Guardian a ~9" (entre Range 1 y 2): NO',{gd:-8},false],
 ['Guardian a ~20" (> Range 1): NO',{gd:-20},false]];
for(const[nm,o,ex] of cases){tick('Q');let x;try{x=run(o)}catch(er){x='ERR '+er.message}chk(nm+': esperado '+ex+' motor '+x,x===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===9);
console.log('ORÁCULO 655 (Guardian: Suppressed real): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: cancelación de impactos/dados de Guardian, Guardian con calificador, Divine Influence, Heridas por blanco.');
