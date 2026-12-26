// ORÁCULO 180: Custom Clone Battalion (3 rasgos obligatorios y válidos) y Mandalorian Clans (Creedless: «CHOISIR 2 OPTIONS», 5 opciones del texto de la BF), y su exclusividad por Battle Force
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const chk=(label,got,exp)=>{N++;if(process.env.MUT==='a'&&N%5===0)exp=!exp;if(got!==exp)V.push(label+': motor '+(got?'da':'no da')+' error, esperado '+(exp?'sí':'no'))};
const U=n=>D.units.findIndex(u=>!u.dup_of&&!u.retired&&u.name===n);
const rep=D.units.findIndex(u=>!u.dup_of&&!u.retired&&String(u.faction).toUpperCase()==='REPUBLIC'&&u.rank==='Corps');
const lead=D.units.findIndex(u=>!u.dup_of&&!u.retired&&u.name==='Mandalorian Leader'); // la afiliación Creedless exige Comandante/Operativo Creedless
const mand=D.units.findIndex(u=>!u.dup_of&&!u.retired&&/Mandalorian Warriors|Mandalorian Initiates/.test(u.name));
// ---- Custom Clone Battalion
const cc=(t,units)=>(Army.validate(D,{faction:'Republic',battleForce:'custclone',format:'standard',units:(units||[rep]).map(id=>({id,upgrades:[]})),traits:t}).errors||[]);
const T=Army.CLONE_TRAITS;const lab={bat:'Battalion',jedi:'Jedi Knight',vet:'Veteran'};
const full={bat:T.bat[0],jedi:T.jedi[0],vet:T.vet[0]};
chk('CCB con 3 rasgos válidos',cc(full).some(e=>/^Custom Clone Battalion: /.test(e)),false);
for(const k of ['bat','jedi','vet']){const t={...full};delete t[k];chk('CCB sin rasgo '+lab[k],cc(t).some(e=>e.includes('elige 1 Rasgo '+lab[k])),true);
 for(const v of T[k]){const t2={...full,[k]:v};chk('CCB '+lab[k]+' = '+v,cc(t2).some(e=>/^Custom Clone Battalion: /.test(e)),false)}
 chk('CCB '+lab[k]+' inventado',cc({...full,[k]:'Inventado'}).some(e=>/desconocido/.test(e)),true)}
chk('Rasgos fuera de CCB',(Army.validate(D,{faction:'Republic',format:'standard',units:[{id:rep,upgrades:[]}],traits:full}).errors||[]).some(e=>/Rasgos: solo en la Battle Force Custom Clone/.test(e)),true);
unv.push('CCB: los nombres de los 3×(3,3,6) rasgos no tienen fuente en data.json (extraídos de legion.takras.net); no verificables contra una carta/PDF desde aquí');
// ---- Mandalorian Clans (Creedless)
if(mand<0)unv.push('Mando: sin unidad mandaloriana de prueba');else{
 const cr=(o,bf)=>(Army.validate(D,{faction:'Mercenary',battleForce:bf===undefined?'mando':bf,format:'standard',units:[{id:lead,upgrades:[]},{id:mand,upgrades:[]}],traits:{},creedless:o}).errors||[]).filter(e=>/^Creedless/.test(e));
 const five=['Veterans','Tools of the Trade','Rapid Deployment','Guns for Hire','Feats of Valor']; // las 5 del texto «CHOISIR 2 OPTIONS»
 for(const a of five)for(const b of five)if(a<b)chk('Creedless '+a+' + '+b,cr([a,b]).length>0,false);
 chk('Creedless 1 opción',cr(['Veterans']).length>0,false);
 chk('Creedless 3 opciones',cr(five.slice(0,3)).some(e=>/2 opciones como máximo/.test(e)),true);
 chk('Creedless repetida',cr(['Veterans','Veterans']).some(e=>/repetidas/.test(e)),true);
 chk('Creedless inventada',cr(['Inventada']).some(e=>/desconocida/.test(e)),true);
 chk('Creedless fuera de Mando',(Army.validate(D,{faction:'Mercenary',battleForce:'ohnaka',format:'standard',units:[{id:mand,upgrades:[]}],traits:{},creedless:['Veterans']}).errors||[]).some(e=>/Creedless: solo en la Battle Force Mandalorian/.test(e)),true);
 unv.push('Creedless «Rule the Skies»: el motor la acepta (la BF incluye Fang Fighter en fliers_en) pero no aparece en las 5 opciones del texto de la BF en data.json (fliers_en la menciona solo como Fang Fighter); se mantiene hasta confirmar con la hoja de reglas')}
console.log('ORÁCULO 180 (rasgos Custom Clone y Creedless): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
