// ORÁCULO 280: erratas de texto restantes (listado FR) comprobadas contra datos Y motor
// G1 General Grievous (mejora y las 2 fichas de unidad): símbolo de unicidad (bul) · G2 su texto de mejora: «upgrade up to 3 of its attack dice … 1 Suppression token» y el motor lo implementa (attack.js 'upGriev', pregunta al jugador) · G3 restricción «B1 Battle Droids or IG-100 MagnaGuard» en datos = restr.include
// M1 Tirador Embuscado Rebelde (= Rebel Marksman en datos): texto «Add 1 Rebel Marksman miniature» y restricción Rebel Sleeper Cell · M2 el constructor lo trata como mejora normal (existe imagen)
// P1 las unidades «old» (1.x) no entran en el constructor ni en la IA (builder.pool filtra old/retired) y Army.validate las avisa
// X1 eventos atkSum y activationStart: se emiten en el motor; que no tengan texto en evText se deja como UNVERIFIED (no se prueba que sean puramente informativos)
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
const D=require(R0+'data/data.json');const src=n=>fs.readFileSync(R0+'js/'+n,'utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%5===0)ok=!ok;if(!ok)V.push(l)};
const g=D.upgrades.filter(x=>x.name==='General Grievous');chk('G0 existe mejora General Grievous',g.length===1);
g.forEach(x=>{chk('G1 mejora Grievous con símbolo de unicidad (bul)',!!x.bul);chk('G2 texto: mejorar hasta 3 dados y 1 Supresión',/upgrade up to 3 of its attack dice/.test(x.txt)&&/1 Suppression token/.test(x.txt));chk('G3 restricción',JSON.stringify(x.restr)==='{"include":{"unit":["B1 Battle Droids","IG-100 MagnaGuard"]}}');chk('G3b mejora no retirada',!x.retired)});
D.units.filter(u=>u.name==='General Grievous').forEach(u=>chk('G1u ficha «'+u.title+'» con símbolo de unicidad',!!u.bul));
const at=src('attack.js');chk('G2b motor: Grievous pregunta al jugador (askDef upGriev)',/upHas\(D,A,'General Grievous'\)&&askDef\('upGriev'/.test(at));
chk('G2c motor: añade 1 Supresión',/upGriev/.test(at)&&/suppression/.test(at.slice(at.indexOf('upGriev')-200,at.indexOf('upGriev')+700)));
const mk=D.upgrades.filter(x=>x.name==='Rebel Marksman');chk('M0 existe Rebel Marksman',mk.length>=1);
mk.forEach(x=>{chk('M1 texto «Add 1 Rebel Marksman miniature»',/Add 1 Rebel Marksman miniature/.test(x.txt));chk('M1b restricción Rebel Sleeper Cell',JSON.stringify(x.restr).includes('Rebel Sleeper Cell'));chk('M2 imagen existente '+x.img,fs.existsSync(R0+x.img))});
const bs=src('builder.js');chk('P1 el constructor excluye unidades old/retired',/!u\.retired&&!u\.old/.test(bs));
const ar=src('army.js');chk('P1b Army.validate avisa de versión retirada de unidades old',/versión retirada, ya no existe en Legion 2\.0/.test(ar));
const olds=D.units.filter(u=>u.old);chk('P1c existen unidades old ('+olds.length+')',olds.length>0);
// ninguna unidad old aparece en listas de IA por defecto
const AIsrc=src('ai.js')+src('ai2.js');chk('P1d la IA no referencia unidades old por nombre exacto «Emperor Palpatine»',!/Emperor Palpatine/.test(AIsrc));
const st=src('state.js');const pl=src('play.js');
for(const ev of ['atkSum','activationStart']){const emit=new RegExp("t:'"+ev+"'").test(st)||new RegExp("t:'"+ev+"'").test(src('attack.js'));const txt=new RegExp("e\\.t===?'"+ev+"'|case\\s*'"+ev+"'|"+ev+":").test(pl);if(!emit)unv.push('evento «'+ev+'» no se emite en state/attack (quizá en otro módulo)');chk('X1 «'+ev+'» emitido: '+emit,emit);if(!txt)unv.push('evento «'+ev+'» sin texto en evText: informativo (se muestra por otras vías: tabla de ataque/HUD)')}
unv.push('Erratas de texto «Frappe Coordonnée» (Coordinación: soldado clon o vehículo) y la frase «Changez IA: Déplacement par IA: Esquive»: la carta con ese nombre francés no se localiza con certeza por nombre en datos (sin carta «Coordinated Strike»); no verificada');
unv.push('Imágenes de mejoras frente a su texto (muestra de 30): no automatizable aquí; hecho a mano para cartas sueltas (cc_Empire_04_7, c-120)');
console.log('ORÁCULO 280 (erratas vs datos y motor): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
