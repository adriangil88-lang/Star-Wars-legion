// ORÁCULO 654: You Serve Your Master Well (143): candidatos enemigos = Trooper no Commander/Operative a Range 1 que esté SUPPRESSED (fichas >= Coraje propio+Tours+cbonus), no solo "con alguna ficha".
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&/Trooper$/.test(u.type||'')),LUKE=8;
function run(o){const e={id:o.en||103};if(o.cour)e.tours={cour:o.cour,kw:[],comm:[],res:0,wt:0};
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:LUKE},{id:47}],hand:[]},{faction:'Empire',units:[e],hand:[]}],5);
 const[lu,rt]=S.players[0].units,[en]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[lu].minis.forEach(x=>{x.x=10;x.y=10;x.ang=0});S.units[rt].minis.forEach((x,k)=>{x.x=12;x.y=30+k*2;x.ang=0});S.units[en].minis.forEach((x,k)=>{x.x=14+(o.d||0);x.y=10+k*1.4;x.ang=0});
 S.units[en].tokens.suppression=o.t||0;if(o.cb)S.units[en].cbonus=o.cb;if(o.ally){S.units[rt].tokens.suppression=0}
 const ci=D.commands.findIndex(c=>c.name==='You Serve Your Master Well');S.players[0].played=ci;S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:lu,actions:2,done:[]};return E.ucardActions(D,S,lu).some(x=>x.name==='You Serve Your Master Well')}
const cases=[
 ['Stormtroopers (Coraje 1) con 1 ficha = Suppressed a Range 1: SÍ',{t:1},true],
 ['Stormtroopers con 0 fichas: NO',{t:0},false],
 ['Stormtroopers con 1 ficha y Tours Coraje +1 (Coraje 2): no Suppressed → NO',{t:1,cour:1},false],
 ['Stormtroopers con 2 fichas y Tours Coraje +1: Suppressed → SÍ',{t:2,cour:1},true],
 ['Stormtroopers con 1 ficha y cbonus +1 (Coraje 2): NO',{t:1,cb:1},false],
 ['Stormtroopers con 2 fichas y cbonus +1: SÍ',{t:2,cb:1},true],
 ['Suppressed a ~9 (hueco entre Range 1 y 2): NO',{t:1,d:5},false],
 ['Commander Trooper (Lando) muy Suppressed: NO',{t:9,en:3},false],
 ['Operative Trooper (Axe Woves) muy Suppressed: NO',{t:9,en:5},false],
 ['Suppressed pero a >Range 1 (d=30): NO',{t:1,d:30},false]];
for(const[nm,o,ex] of cases){tick('Q');let x;try{x=run(o)}catch(er){x='ERR '+er.message}chk(nm+': esperado '+ex+' motor '+x,x===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===10);
console.log('ORÁCULO 654 (You Serve Your Master Well: candidatos enemigos Suppressed): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: efecto 3 Supresión y Move/Attack gratuito aliado, objetivo aliado, We Must Wait and Watch: lectura literal «non-Suppressed or non-Panicked» (solo se excluye la unidad Panicked; oráculo 855).');
