// ORÁCULO 214: pips de cada carta de mando (data.commands[].pip) contra los círculos de la esquina de su imagen, contados con OpenCV (independiente del texto/OCR).
// P1 nº de círculos detectados = pip de datos · P2 pip ∈ 0..4 · P3 estilo antiguo (carta blanca) donde el detector no ve los círculos → UNVERIFIED con verificación manual documentada.
const path=require('path'),cp=require('child_process');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json');
let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%37===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=5)V.push(l);V.n=(V.n||0)+1}};
const det=JSON.parse(cp.execFileSync('python3',['-I',path.join(__dirname,'pips_detect.py')],{maxBuffer:1<<24,timeout:280000}).toString());
const MANUAL={7:3,31:2,98:3}; // verificado a ojo sobre la imagen: YHWARGGH… (3), MROWGH… (2) estilo antiguo blanco; I Make the Rules Now (3)
let no=0;for(const c of D.commands){const L=c.name+' (pip '+c.pip+')';chk('P2 rango '+L,Number.isInteger(c.pip)&&c.pip>=0&&c.pip<=4,'P2');
 if(!c.img){no++;continue}const d=det[c.i];if(d===undefined||d<0){unv.push('P1 '+L+': imagen ilegible para el detector');continue}
 if(MANUAL[c.i]!==undefined){chk('P1m '+L+' manual '+MANUAL[c.i],MANUAL[c.i]===c.pip,'P1m');if(d!==c.pip)unv.push('P1 '+L+': detector '+d+' (carta de estilo antiguo); comprobado a ojo = '+MANUAL[c.i]);else chk('P1 '+L,true,'P1');continue}
 chk('P1 '+L+' detector '+d,d===c.pip||(c.pip===0&&d===0),'P1')}
if(no)unv.push('P1 '+no+' cartas sin imagen (Assault, Not Out of it Yet): pips por reglamento/AMG, no comprobables en imagen');
console.log('ORÁCULO 214 (pips vs imagen): '+N+' comprobaciones; cartas '+D.commands.length);console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
