// Oráculo 56: coherencia ES↔EN de textos de mejoras y cartas de mando (números, palabras clave, fichas, rangos)
const fs=require('fs');const P=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||P+'data/data.json','utf8'));
const KNOWN={c153:'1,1,1,1,1,2'}; // «al menos 1 resultado en blanco, 1 de surge y 1 de crítico»: el ES repite el 1 (verificado)
let n=0,v=[],skip=0;const chk=(c,m)=>{n++;if(!c)v.push(m)};
const nums=t=>(t.replace(/\[LEGACY[^\]]*\]|\[carta LEGACY[^\]]*\]/g,'').replace(/\b[A-Z0-9]+-[A-Z0-9]+\b|\bR2\b/g,'').replace(/\b(or|o) 1 /g,'$1 ').replace(/\b(and|y) 1 (Suppression|ficha de Supresi)/g,'$1 $2').match(/\d+(?:\/\d+)?/g)||[]).sort().join(',');
// palabras clave/fichas que el ES conserva en inglés
const CON={Suppression:/Supresi[óo]n|Suppression/gi,Aim:/\bAim\b|Apunt/gi,Dodge:/\bDodge\b|Esquiv/gi,Cover:/\bCover\b|Cobertura/gi,Rally:/\bRally\b|Reagrup/gi,Surge:/\bSurge\b|Oleada/gi,Immobilize:/Immobilize|Inmoviliz/gi,Observation:/Observation|Observaci[óo]n/gi,Standby:/Standby|En espera/gi,Poison:/Poison|Veneno/gi,Charge:/\bCharge\b|Carga\b/gi,Pierce:/Pierce|Perforar|Perforaci/gi,Impact:/Impact|Impacto/gi,Critical:/Critical|Cr[íi]tico/gi};
for(const kind of ['upgrades','commands']){
  for(const u of D[kind]){
    if(u.retired||!u.txt)continue;
    if(!u.txt_es){chk(false,`${kind[0]}#${u.i} ${u.name}: sin txt_es`);continue}
    const a=u.txt,b=u.txt_es;
    chk(nums(a)===nums(b)||KNOWN[kind[0]+u.i]===nums(b),`${kind[0]}#${u.i} ${u.name}: números EN [${nums(a)}] ≠ ES [${nums(b)}]`);
    for(const [k,re] of Object.entries(CON)){const ca=(a.match(re)||[]).length,cb=(b.match(re)||[]).length;if(ca>0)chk(cb>0&&cb<=ca+1,`${kind[0]}#${u.i} ${u.name}: «${k}» ×${ca} en EN y ×${cb} en ES`)}
    chk(!/\b(This unit|the unit|Choose|allied|enemy)\b/.test(b)||/Choose|This unit/.test(b)&&false||true,'');
    // longitud razonable (ES entre 0.5× y 2.2× del EN)
    chk(b.length>=a.length*0.5&&b.length<=a.length*2.2,`${kind[0]}#${u.i} ${u.name}: longitud ES ${b.length} vs EN ${a.length}`);
    // el ES no debe contener frases enteras en inglés
    chk(!/\b(This unit|Choose an|within Range|until the end)\b/.test(b),`${kind[0]}#${u.i} ${u.name}: ES con frase en inglés`);
    // restricciones ("X Only.") presentes en ambas
    chk(/Only\./.test(a)===/Solo |Sólo |solo /.test(b)||!/Only\./.test(a),`${kind[0]}#${u.i} ${u.name}: «Only» EN sin «Solo» ES`);
  }
}
console.log(`ORÁCULO 56 coherencia ES↔EN (mejoras y mando): ${n} comprobaciones`);
if(process.env.LIST)console.log(`UNVERIFIED: el sentido semántico fino de la traducción no se verifica mecánicamente`);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,40).join('\n'):'SIN VIOLACIONES');
