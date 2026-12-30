// ORÁCULO 1025: cartas de mejora con cara B («flip this card» / Reconfigure). La tabla FLIP del motor (state.js) debe contener a TODA carta no retirada cuyo texto diga «flip this card» o «Reconfigure», sin duplicados, simétrica, con ambas caras existentes en data y activas, y con la cara B sin entrada propia en otra pareja.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const src=fs.readFileSync(J+'/state.js','utf8');const m=/const FLIP=(\[\[.*?\]\]);/.exec(src);const FLIP=eval(m[1]);
const act=n=>D.upgrades.find(u=>u.name===n&&!u.retired);
const names=FLIP.flat();chk('FLIP sin nombres repetidos',new Set(names).size===names.length);
for(const [a,b] of FLIP){chk('FLIP «'+a+'» existe y activa',!!act(a));chk('FLIP «'+b+'» existe y activa',!!act(b));
 const ua=act(a),ub=act(b);if(ua&&ub){chk('«'+a+'»/«'+b+'» mismo tipo de carta ('+ua.type+'/'+ub.type+')',ua.type===ub.type);chk('«'+a+'»/«'+b+'» mismos puntos ('+ua.points+'/'+ub.points+')',ua.points===ub.points||ub.points===0||ub.points===null||ua.points===0)}}
const flipTxt=D.upgrades.filter(u=>!u.retired&&/flip this card|Reconfigure/i.test(u.txt||'')&&!/LEGACY/.test(u.txt||''));
for(const u of flipTxt)chk('carta con texto de volteo «'+u.name+'» está en FLIP',names.includes(u.name));
console.log('ORÁCULO 1025 (cartas con cara B): '+nchk+' comprobaciones ('+FLIP.length+' parejas, '+flipTxt.length+' cartas con texto de volteo)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
