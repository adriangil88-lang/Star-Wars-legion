// ORÁCULO 410: llamadas con MENOS argumentos que parámetros (escáner argcount_scan.js). Caso real: CardFx.canBeIssued(D,S,uid,issuer) — «issuer» omitido = emisión por el Comandante en el paso Issue Orders.
//  Las Órdenes que emite una UNIDAD (Direct, Entourage, Coordinate; también Transport/HQ Uplink) deben pasar su emisor: si no, Irregulars (solo a Range 1 de un Operative o a sí mismo), Faulty Equipment, Insecure y
//  Fight Another Day (Gar Saxon) las evalúan como si las emitiera el Comandante (fallo #79).
//  (A) estático: en js/cardfx.js todo canBeIssued dentro de los bloques Direct/Entourage/Coordinate pasa 4 argumentos; (B) dinámico: con Irregulars, un emisor-unidad no puede dar Orden a un Comandante lejano de un Operative, y el Comandante emisor sí.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
const s=fs.readFileSync(R0+'js/cardfx.js','utf8');
for(const [nm,re] of [['Direct/Entourage',/issKwRound===S\.round\)continue;[\s\S]{0,900}?canBeIssued\(([^;]*?)\)\)continue/],['Coordinate',/\/\^Coordinate:\/i\.test\(k\)\)[\s\S]{0,400}?canBeIssued\(([^)]*)\)/]]){const m=re.exec(s);chk('A bloque «'+nm+'» no encontrado',!!m);if(m){const n=m[1].split(',').length;chk('A «'+nm+'»: canBeIssued debe pasar el emisor (4 argumentos, tiene '+n+')',n===4)}}
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');
const REB=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img),OP=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Operative'&&u.img),CO=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Corps'&&u.img);
if(REB<0||OP<0||CO<0)chk('B unidades de prueba no encontradas',false);else{
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:REB},{id:CO}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Commander'&&u.img)}],hand:[]}],3,{mission:true});
 const [cm,co]=S.players[0].units;S.players[0].commander=cm;S.players[0].bf='irreg';S.players.forEach(p=>p.units.forEach(i=>S.units[i].deployed=true));
 S.units[cm].minis.forEach((m,i)=>{m.x=20+i;m.y=20;m.ang=0});S.units[co].minis.forEach((m,i)=>{m.x=60+i;m.y=60;m.ang=0});
 chk('B Irregulars: el Comandante emisor (sin emisor) puede dar Orden a su Comandante lejano',CF.canBeIssued(D,S,cm)===true);
 chk('B Irregulars: una unidad emisora (Direct/Coordinate) NO puede dar Orden al Comandante lejano de un Operative',CF.canBeIssued(D,S,cm,co)===false);
 chk('B Irregulars: una unidad puede darse Orden a sí misma',CF.canBeIssued(D,S,co,co)===true)}
console.log('ORÁCULO 410 (argumento «issuer» de canBeIssued en Direct/Entourage/Coordinate) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (no se ejecuta una Orden Direct/Coordinate real de extremo a extremo; el resto de llamadas con menos argumentos que parámetros —poolOptions beam, freeRes only, near pred, moveToward opt…— se triaron a mano como opcionales intencionados (audit/oracle410/argcount_scan.js))');
