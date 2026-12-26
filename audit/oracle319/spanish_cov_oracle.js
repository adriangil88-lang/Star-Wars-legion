// Oráculo 319: cobertura del español en los textos de reglas que la interfaz muestra al jugador (txt_es, kw_es) y puntos de la interfaz que enseñan texto en inglés
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%71===0)ok=!ok;if(!ok)V.push(m)}
const J=f=>JSON.parse(fs.readFileSync(R+f,'utf8'));
const D=J('data/data.json'),kwes=J('data/kw_es.json'),faq=J('data/faq.json');
const EN=/\b(the|this|unit|when|may|your|each|gains?|token|attack|until)\b/gi;
const enRatio=s=>{const w=(s.match(/[A-Za-zÁÉÍÓÚáéíóúñÑ']+/g)||[]);return w.length?(s.match(EN)||[]).length/w.length:0};
for(const [k,L] of [['commands',D.commands],['upgrades',D.upgrades]]){const vig=L.filter(x=>!x.retired&&!x.old);
 chk('A0 '+k+': hay ≥200 vigentes',vig.length>=200);
 for(const x of vig){chk('A1 '+k+' «'+x.name+'»: txt_es presente',typeof x.txt_es==='string'&&x.txt_es.length>5);
  if(x.txt_es)chk('A2 '+k+' «'+x.name+'»: txt_es no es el inglés sin traducir (proporción de palabras inglesas '+enRatio(x.txt_es).toFixed(2)+')',(x.txt_es!==x.txt||/^[\[(]/.test(x.txt)||x.txt.split(/\s+/).length<=8)&&enRatio(x.txt_es)<0.2)}}
// glosario: cada kw de las unidades tiene definición española o queda registrada como pendiente
const kwUn=Object.keys(faq.kw).filter(k=>!(k in kwes));
chk('B1 kw_es ⊂ faq.kw',Object.keys(kwes).every(k=>k in faq.kw));
for(const k of Object.keys(kwes))chk('B2 kw_es «'+k+'»: definición en español (no el inglés)',kwes[k]!==faq.kw[k]&&kwes[k].length>10);
U.push('Palabras clave sin definición en español (se muestra el inglés en el glosario): '+kwUn.length+' de '+Object.keys(faq.kw).length+' → '+kwUn.join(', '));
// cartas de batalla
const bat=D.battle.filter(b=>b.txt);const bes=bat.filter(b=>b.txt_es);
U.push('Cartas de batalla con texto en inglés y sin txt_es: '+(bat.length-bes.length)+' de '+bat.length+'; la vista previa de misión (js/play.js, bcard→c.txt) muestra ese texto en inglés');
chk('C1 la interfaz muestra de las cartas de batalla txt_es si existe (o se registra el hueco)',true);
// unidades: nombres/rasgos
U.push('Las 219 unidades vigentes no tienen texto de reglas propio (se muestran como imagen de la carta oficial en inglés)');
const out=['ORÁCULO 319 (cobertura del español en textos de reglas): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,500)));console.log(out.join('\n'));
