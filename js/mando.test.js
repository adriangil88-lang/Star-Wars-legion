const D=require('../data/data.json'),E=require('./state.js'),AR=require('./army.js'),A=require('./attack.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const BK=()=>D.units.findIndex(u=>/^Bo-Katan/.test(u.name)&&u.faction==='MERCENARY'&&!u.dup_of); /* Commander Creedless: sin p/o Creedless el ejército no gana las reglas de Afiliación (Hoja de Battle Forces) */
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||u.title===t)&&!u.dup_of);
const has=(S,id,k)=>A.ukw(D,S.units[id]).includes(k);
const mk=(creed,names)=>E.newGame(D,[{faction:'Mercenary',bf:'mando',creed,units:names.map(n=>({id:ui(n)})),hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
// validación Creedless
ok(AR.validate(D,{format:'standard',battleForce:'mando',units:[{id:ui('Mandalorian Leader')}],creedless:['Veterans','Rule the Skies','Feats of Valor']}).errors.some(e=>/2 opciones/.test(e)),'Creedless máx 2');
ok(!AR.validate(D,{format:'standard',battleForce:'mando',units:[{id:ui('Mandalorian Leader')}],creedless:['Veterans','Feats of Valor']}).errors.some(e=>/Creedless/.test(e)),'Creedless 2 válidas');
// Veterans: GALAAR-15 Carbines -5
{const up=D.upgrades.findIndex(x=>x.name==='GALAAR-15 Carbines');const pts=cr=>AR.validate(D,{format:'standard',battleForce:'mando',units:[{id:BK()},{id:ui('Mandalorian Warriors',null)<0?ui('Mandalorian Warriors'):ui('Mandalorian Warriors'),upgrades:[up]}],creedless:cr}).points;ok(pts(['Veterans'])===pts([])-5,'Veterans -5 puntos: '+pts(['Veterans'])+' vs '+pts([]))}
// Guns for Hire: aff Creedless, Independent: Surge 1
{const S=mk(['Guns for Hire','Feats of Valor'],['Mandalorian Leader','Mandalorian Warriors','WLO-5 Speeder Tank']);const w=S.players[0].units[2];ok(has(S,w,'Independent: Surge 1')&&has(S,w,'Coordinate: Mandalorian Warriors'),'Guns for Hire: keywords')}
// Feats of Valor: Dauntless con 1, Exemplar con 3
{const S=mk(['Feats of Valor','Guns for Hire'],['Mandalorian Leader','Mandalorian Warriors']);const w=S.players[0].units[1],CF=require('./cardfx.js');for(let i=0;i<3;i++){CF.bfKill(D,S,w,[]);if(i===0)ok(has(S,w,'Dauntless'),'Valor 1: Dauntless')}ok(has(S,w,'Exemplar')&&S.units[w].valor===3,'Valor 3: Exemplar')}
// Saxon: pregunta Recover/Move tras derrotar
{const S=E.newGame(D,[{faction:'Mercenary',bf:'mando',units:[{id:ui('Gar Saxon','Head of Clan Saxon')},{id:ui('Super Commandos')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});const CF=require('./cardfx.js');S.pend=[];CF.bfKill(D,S,S.players[0].units[1],[]);ok(S.players[0].armyAff==='Clan Saxon'&&S.pend.some(p=>p.eff==='saxonAct'),'Saxon: pregunta tras derrotar ('+S.players[0].armyAff+')')}
// Tools of the Trade: copia gratis y Whipcord en cualquier Mandalorian Trooper
{const id=n=>D.upgrades.findIndex(x=>x.name===n);const v=cr=>AR.validate(D,{format:'standard',battleForce:'mando',creedless:cr,units:[{id:BK()},{id:ui('Mandalorian Warriors'),upgrades:[id('Whipcord Launcher')]}]});
 ok(v(['Tools of the Trade']).points===v([]).points-5,'Tools: primera copia gratis');ok(!v(['Tools of the Trade']).errors.some(e=>/Whipcord/.test(e))&&v([]).errors.some(e=>/Whipcord/.test(e)),'Tools: Whipcord permitida solo con la opción')}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
