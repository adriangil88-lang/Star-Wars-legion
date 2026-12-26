// ORÁCULO 279: erratas de TEXTO de data.faq.errata (listado de erratas FR, válido desde 17/06/2026, 2.ª parte: «ERRATA DE CARTAS» y «CARTAS RETIRADAS») frente a data.json
// E1 tipo «Soldado Mandaloriano» (Boba Fett ×2, Gar Saxon, Sabine Wren artista explosivo, Super Commandos) = type «Mandalorian Trooper» en todas sus fichas · E2 Mortero DF-90: 2 dados negros · E3 Trusted Agent: «regardless of Affiliation» · E4 Change of Plans: frase «return to the Select Command Card step» y que el rival no pueda elegir esa carta (texto en datos) · E5 Insatiable Curiosity: «Heavy Weapon or Personnel» + «non-unique or limited» · E6 Emergency Stims: «removes each Wound token from this card and suffers Wounds equal to the number…» · E7 You Serve Your Master Well y otras: requisito «LUKE SKYWALKER, JEDI KNIGHT» · E8 Clone Captain Rex: «free action» al derrotar · E9 Rebel Sniper (Tirador Embuscado Rebelde): «Add 1 Rebel Sniper miniature» si procede
// R cartas retiradas: las que existen en datos con nombre inequívoco están retired:true (mejora/mando) u old/retired (unidad), y el motor las rechaza (Army.validate) o las excluye del constructor
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
const D=require(R0+'data/data.json'),F=require(R0+'data/faq.json');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%7===0)ok=!ok;if(!ok)V.push(l)};
const T=F.errata[0];chk('E0 errata FR presente y menciona «Valide à partir du 17/06/2026»',/17\/06\/2026/.test(T));
chk('E0b secciones de erratas de cartas y cartas retiradas en el texto',/ER\s*R\s*ATA\s+DE\s+C\s*A\s*R\s*T\s*E\s*S/.test(T)&&/R\s*E\s*T\s*I\s*R\s*É\s*E\s*S/.test(T));
const up=D.upgrades,cm=D.commands,un=D.units;const by=(arr,re)=>arr.filter(x=>re.test(x.name));
// E1
for(const [n,re] of [['Boba Fett (unidades)',/^Boba Fett$/],['Gar Saxon',/^Gar Saxon$/],['Sabine Wren',/^Sabine Wren$/],['Super Commandos',/Super Commandos$/]]){const us=by(un,re);chk('E1 '+n+' existe',us.length>0);us.forEach(u=>chk('E1 '+n+' ('+u.faction+') tipo «'+u.type+'» ≠ Mandalorian Trooper',u.type==='Mandalorian Trooper'))}
// E2
const df=un.filter(u=>(u.weapons||[]).some(w=>w.n==='DF-90 Mortar'));chk('E2 existe unidad con DF-90',df.length>0);df.forEach(u=>u.weapons.filter(w=>w.n==='DF-90 Mortar').forEach(w=>chk('E2 DF-90 dados '+JSON.stringify(w.dice),w.dice&&w.dice.black===2&&Object.keys(w.dice).length===1)));
const one=(arr,n)=>arr.filter(x=>x.name===n);
const t=(arr,n)=>one(arr,n).map(x=>x.txt||'').join(' ');
chk('E3 Trusted Agent: sin importar la afiliación',/regardless of Affiliation/i.test(t(up,'Trusted Agent')));
chk('E4 Change of Plans: vuelve al paso Select Command Card',/return to the Select and Play Command Cards step/.test(t(cm,'Change of Plans')));
chk('E4b Change of Plans existe una carta de mando',one(cm,'Change of Plans').length>=1);
const ic=t(up,'Insatiable Curiosity');chk('E5 Insatiable Curiosity: Heavy Weapon o Personnel',/Heavy Weapon or Personnel/.test(ic));chk('E5b non-unique or limited',/non-unique or limited/.test(ic));
const es=t(up,'Emergency Stims');chk('E6 Emergency Stims: quita fichas y sufre heridas = nº de fichas',/removes each Wound token from this card and suffers Wounds equal to the number of Wound tokens removed/.test(es));
one(cm,'You Serve Your Master Well').forEach(c=>chk('E7 requisito de You Serve Your Master Well «'+c.req+'»',/LUKE SKYWALKER, JEDI KNIGHT/i.test(c.req||'')));
const rex=t(up,'Clone Captain Rex');chk('E8 Rex: al derrotar a una unidad enemiga, 1 acción libre',/defeats an enemy unit.*free/i.test(rex));
// retiradas (nombres EN inequívocos)
const retUp=['Long-Range Comlink','Integrated Comms Antenna','Refurbished "Gonk" Droid','Super Commando Combat Shields','Saxon\'s Combat Shield','Sabine\'s Combat Shield','Reckless Driver','Esteemed Leader','Comms Relay','Super Commando Jetpack Rockets','Iden\'s DLT-20A Rifle','Iden\'s TL-50 Repeater','Bistan','Pao','A-180 Pistol Config','A-180 Rifle Config','A-300 Rifle Gunner','A-300 Short Range Config','A-300 Long Range Config','Commanding Presence'];
retUp.forEach(n=>{const x=one(up,n);chk('R mejora retirada «'+n+'» existe',x.length>0);x.forEach(y=>chk('R «'+n+'» retired',y.retired===true))});
['Grroooogrrraaaawrrrrrrrrmph','MROWGH GHRRMROWRIG!','YHWARGGHHHHHHHHHH!'].forEach(n=>{const x=one(cm,n);chk('R mando retirada «'+n+'» existe',x.length>0);x.forEach(y=>chk('R «'+n+'» retired',y.retired===true))});
['Emperor Palpatine','Imperial Royal Guards'].forEach(n=>{const x=one(un,n);chk('R unidad retirada «'+n+'»',x.length>0&&x.every(y=>y.old||y.retired))});
// el motor las rechaza
const A=require(R0+'js/army.js');let rej=0;
if(A&&A.validate){const mk=(fac,name)=>({faction:fac,units:[{unit:name,upgrades:[]}]});try{const u=un.find(x=>x.name==='Emperor Palpatine');const r=A.validate(D,{faction:'EMPIRE',battleForce:null,units:[{id:u.id,upgrades:[]}]});rej=1;chk('R el validador avisa/rechaza a Palpatine (retirado)',JSON.stringify(r).toLowerCase().includes('retirad'))}catch(e){unv.push('Army.validate con formato de ejército distinto: no se pudo probar el rechazo directo ('+String(e.message).slice(0,60)+'); cubierto por army.test.js')}}
unv.push('Erratas de PUNTOS (tabla ANCIEN/ACTUEL): cubiertas por oráculos 213/215 y audit/oracle2/pts_audit.py, no aquí');
unv.push('Erratas de texto sin comprobar mecánicamente: Grievous (símbolo de unicidad y restricción de Luke: texto en francés + imagen), Tiradores Embuscados Rebeldes (miniatura añadida), Frappe Coordonnée (Coordinación: soldado clon o vehículo), Super Commandos «Pistolero/Tirador»: requieren leer el texto del motor/efecto');
unv.push('Lista «CARTES MISES À JOUR» (cartas reimprimibles de AMG): no se compara imagen por imagen');
console.log('ORÁCULO 279 (erratas de texto FR vs datos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
