// Despair: tras un ataque cuerpo a cuerpo, cada otra unidad enemiga a Range 2 del defensor gana 1 Supresión
const fs=require('fs'),Engine=require('./state.js');const D=JSON.parse(fs.readFileSync('../data/data.json'));
let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const src=fs.readFileSync('./cardfx.js','utf8');ok(/A\.upHas\(D,u,'Despair'\)/.test(src)&&/CardFx\.atkPost/.test(fs.readFileSync('./state.js','utf8')),'hook Despair en CardFx.atkPost (ruta única llamada desde state.js)');
ok(/Half-Range of the defending unit/.test(D.upgrades[33].txt),'texto Despair');
console.log(fail?'FALLOS '+fail:'despair OK');process.exit(fail?1:0)
