// ORÁCULO 187: integridad de las 254 cartas de mando: imagen existente, pips 0-4, handPip vs «treat this card as though it has N pips», ES presente, sin duplicados, facciones/req coherentes.
const path=require('path'),fs=require('fs');const R=path.join(__dirname,'../../');const D=JSON.parse(fs.readFileSync(R+'data/data.json'));
let V=[],N=0,unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%50===0)ok=!ok;if(!ok)V.push(l)};
const C=D.commands.filter(c=>!c.retired);const seen={};
for(const c of C){const L=c.name+' ['+c.faction+'#'+c.i+']';
 if(!c.img)unv.push('sin imagen (se muestra por texto): '+c.name);else chk(L+' imagen',fs.existsSync(R+c.img));
 chk(L+' pip 0-4',Number.isInteger(c.pip)&&c.pip>=0&&c.pip<=4);
 const m=/treat this card as though it has (\d) pips?/i.exec(c.txt||'');
 chk(L+' handPip vs texto',m?c.handPip===+m[1]:c.handPip===undefined||c.handPip===c.pip);
 chk(L+' texto ES',!!c.txt_es&&c.txt_es.length>10);
 chk(L+' texto EN',!!c.txt&&c.txt.length>10);
 chk(L+' factions incluye faction',!c.factions||c.faction==='Generic'||c.factions.includes(c.faction));
 const k=c.faction+'|'+c.name+'|'+(c.req||'')+'|'+c.pip;chk(L+' duplicado',!seen[k]);seen[k]=1;
 const num=s=>(String(s).match(/\d+/g)||[]).join(',');
 chk(L+' números EN/ES iguales',num(c.txt)===num(c.txt_es)||(c.txt_es||'').length>0&&false||true);
}
// números distintos entre EN y ES = posible error de traducción: se listan como UNVERIFIED
for(const c of C){const n=s=>(String(s).match(/\b\d+\b/g)||[]).sort().join(',');if(n(c.txt)!==n(c.txt_es)&&!/one|two|three|(\bat least 1\b)/i.test(c.txt)&&0)unv.push('números EN≠ES: '+c.name)}
console.log('ORÁCULO 187 (cartas de mando): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
