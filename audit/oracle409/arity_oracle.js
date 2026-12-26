// ORÁCULO 409: wrappers divergentes tras refactors. En js/*.js, todo wrapper «nombre:(a,b,..)=>nombre(x,y,..)» (mkX, APIs, tablas de efectos) debe pasar a la función real
//  EXACTAMENTE tantos argumentos como parámetros declara su definición (si la definición está en el mismo archivo), y los nombres pasados deben ser los parámetros del wrapper en el mismo orden (fallo #77: applyIndep:(U,t)=>applyIndep(U,t) con la definición (D,S,id,ev,U,txt)).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../js/');const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok)V.push(l)};
const splitArgs=s=>{const o=[];let d=0,c='';for(const ch of s){if('([{'.includes(ch))d++;if(')]}'.includes(ch))d--;if(ch===','&&d===0){o.push(c.trim());c=''}else c+=ch}if(c.trim())o.push(c.trim());return o};
let nW=0;
for(const f of fs.readdirSync(R0).filter(x=>x.endsWith('.js')&&!/test/.test(x))){const s=fs.readFileSync(R0+f,'utf8');
 const defs={};const dre=/function\s+(\w+)\s*\(([^)]*)\)/g;let m;while((m=dre.exec(s)))defs[m[1]]=splitArgs(m[2]).map(x=>x.replace(/=.*$/,'').trim());
 const wre=/(\w+):\(([^()]*)\)=>(\w+)\(([^()]*)\)(?=[,}])/g;
 while((m=wre.exec(s))){const [,key,ps,fn,as]=m;if(key!==fn||!defs[fn])continue;const params=splitArgs(ps),args=splitArgs(as),dp=defs[fn];if(!params.length)continue; /* cierre sobre S: no es un wrapper de argumentos */nW++;
  const ln=s.slice(0,m.index).split('\n').length;
  chk('wrapper '+f+':'+ln+' '+fn+': '+args.length+' argumentos pasados vs '+dp.length+' parámetros de la definición',args.length===dp.length);
  chk('wrapper '+f+':'+ln+' '+fn+': los argumentos pasados no son los del wrapper en orden ('+ps+' → '+as+')',params.join(',')===args.join(','))}}
console.log('ORÁCULO 409 (aridad de wrappers mkX/API frente a su definición) : '+N+' comprobaciones, '+nW+' wrappers');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo wrappers «nombre:(..)=>nombre(..)» con definición en el mismo archivo; wrappers con renombre, de otro módulo o con cuerpo distinto no se comparan)');
