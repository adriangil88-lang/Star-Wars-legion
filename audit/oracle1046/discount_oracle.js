// ORÁCULO 1046: descuentos de puntos de mejoras (Hoja de Battle Forces + texto de carta): Wookiee War Grove: Tenacity 0 pts en Wookiee Warriors (Treetop Defenders), no en otras; Mandalorian Clans (todos los p/o Creedless): Veterans → GALAAR-15 −5 en Mandalorian Warriors; Tools of the Trade → 1ª copia de Flame Projector/Jetpack Rockets/Whipcord Launcher 0 pts; Initiates con mejora Personnel única (bullet) −5 con afiliación Children of the Watch; Jyn's SE-14 Blaster −5 si el ejército incluye a Jyn Erso (texto de la carta). Se comprueba por DIFERENCIA de puntos con/sin la condición.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const U=(n,t)=>D.units.findIndex(x=>x.name===n&&!x.dup_of&&x.img&&!x.old&&(!t||x.title===t));const Up=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
const P=(army)=>A.validate(D,Object.assign({format:'standard',limit:3000},army)).points;
// Jyn / K-2SO
{const k=U('K-2SO'),j=U('Jyn Erso'),s=Up("Jyn's SE-14 Blaster");const base=D.upgrades[s].points;
 const a=P({faction:'Rebel',units:[{id:k,upgrades:[s]}]}),b=P({faction:'Rebel',units:[{id:k,upgrades:[s]},{id:j,upgrades:[]}]});
 chk('SE-14 sin Jyn: '+base+' pts',a===D.units[k].points+base);chk('SE-14 con Jyn: −5',b===D.units[k].points+Math.max(0,base-5)+D.units[j].points)}
// Tenacity
{const w=U('Wookiee Warriors','Treetop Defenders'),w2=U('Wookiee Warriors','Fearsome Guardians'),t=Up('Tenacity');
 const pa=P({faction:'Republic',battleForce:'wookiee',units:[{id:w,upgrades:[t]}]}),pb=P({faction:'Republic',battleForce:'wookiee',units:[{id:w,upgrades:[]}]});
 chk('Tenacity en Treetop Defenders (wookiee): 0 pts',pa===pb);
 if(w2>=0){const pc=P({faction:'Republic',battleForce:'wookiee',units:[{id:w2,upgrades:[t]}]}),pd=P({faction:'Republic',battleForce:'wookiee',units:[{id:w2,upgrades:[]}]});chk('Tenacity en otra Wookiee Warriors: '+D.upgrades[t].points+' pts',pc-pd===D.upgrades[t].points)}
 const pe=P({faction:'Republic',units:[{id:w,upgrades:[t]}]})-P({faction:'Republic',units:[{id:w,upgrades:[]}]});chk('Tenacity sin Battle Force: '+D.upgrades[t].points+' pts',pe===D.upgrades[t].points)}
// Mandalorian Clans
{const bo=D.units.findIndex(x=>/^Bo-Katan/.test(x.name)&&x.faction==='MERCENARY'&&!x.dup_of&&x.img&&!x.old);const war=U('Mandalorian Warriors'),ini=U('Mandalorian Initiates');const g=Up('GALAAR-15 Carbines');
 const base=(creed,ups)=>P({faction:null,battleForce:'mando',creedless:creed,units:[{id:bo,upgrades:[]},{id:war,upgrades:ups}]});
 chk('Veterans: GALAAR-15 −5 en Warriors',base([],[g])-base([],[])-(base(['Veterans'],[g])-base(['Veterans'],[]))===5);
 chk('Sin Veterans: GALAAR-15 a coste completo',base([],[g])-base([],[])===D.upgrades[g].points||base([],[g])-base([],[])===D.upgrades[g].points)}
{const bo=D.units.findIndex(x=>/^Bo-Katan/.test(x.name)&&x.faction==='MERCENARY'&&!x.dup_of&&x.img&&!x.old);const war=U('Mandalorian Warriors');
 ['Flame Projector','Jetpack Rockets','Whipcord Launcher'].forEach(nm=>{const t=Up(nm),pt=D.upgrades[t].points;if(t<0)return;
  const q=(creed,units)=>P({faction:null,battleForce:'mando',creedless:creed,units});
  const dd=q(['Tools of the Trade'],[{id:bo,upgrades:[]},{id:war,upgrades:[t]}])-q(['Tools of the Trade'],[{id:bo,upgrades:[]},{id:war,upgrades:[]}]);
  chk(nm+': 1ª copia 0 pts con Tools of the Trade',dd===0);
  const d0=q([],[{id:bo,upgrades:[]},{id:war,upgrades:[t]}])-q([],[{id:bo,upgrades:[]},{id:war,upgrades:[]}]);chk(nm+': sin Tools of the Trade '+pt+' pts',d0===pt);
  const d2=q(['Tools of the Trade'],[{id:bo,upgrades:[]},{id:war,upgrades:[t]},{id:war,upgrades:[t]}])-q(['Tools of the Trade'],[{id:bo,upgrades:[]},{id:war,upgrades:[]},{id:war,upgrades:[]}]);chk(nm+': la 2ª copia cuesta '+pt,d2===pt)})}
// Children of the Watch: Initiates con mejora Personnel única −5 (Paz Vizsla 40, etc.)
{const din=D.units.findIndex(x=>x.name==='Din Djarin (CotW)'&&!x.dup_of&&x.img&&!x.old),ini=U('Mandalorian Initiates'),paz=Up('Paz Vizsla'),bo=D.units.findIndex(x=>/^Bo-Katan/.test(x.name)&&x.faction==='MERCENARY'&&!x.dup_of&&x.img&&!x.old);
 const q=(cmd)=>P({faction:null,battleForce:'mando',creedless:[],units:[{id:cmd,upgrades:[]},{id:ini,upgrades:[paz]}]})-P({faction:null,battleForce:'mando',creedless:[],units:[{id:cmd,upgrades:[]},{id:ini,upgrades:[]}]});
 chk('Initiates con Paz Vizsla y p/o todos Children of the Watch: −5',q(din)===Math.max(0,D.upgrades[paz].points-5));chk('Initiates con Paz Vizsla sin esa afiliación: coste completo',q(bo)===D.upgrades[paz].points);
 const sq=Up('Mandalorian Initiate Squad');const q2=P({faction:null,battleForce:'mando',creedless:[],units:[{id:din,upgrades:[]},{id:ini,upgrades:[sq]}]})-P({faction:null,battleForce:'mando',creedless:[],units:[{id:din,upgrades:[]},{id:ini,upgrades:[]}]});chk('Personnel sin bullet (Initiate Squad): sin descuento',q2===D.upgrades[sq].points)}
console.log('ORÁCULO 1046 (descuentos de puntos por Battle Force): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
