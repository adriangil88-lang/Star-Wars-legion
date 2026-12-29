// ORÁCULO 825 (cartas de mando: fichas incondicionales «is issued an Order with this card, it gains N X token» vs tabla SPEC.issued de cardcmd.js)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const CC=require(J+'cardcmd.js');const SPEC=CC.SPEC;
const TK={aim:'aim',dodge:'dodge',surge:'surge',standby:'standby',observation:'observation',suppression:'suppression',immobilize:'immobilize'};
const NUM={a:1,an:1,one:1,two:2,three:3,'1':1,'2':2,'3':3};
const merge=(o,k,n)=>{o[k]=(o[k]||0)+n};
let parsed=0,skipped=0;const TF=require('fs').readFileSync(J+'tfx.js','utf8').split('\n').join(' ');TF.includes=n=>TF.indexOf("'"+n+"'")>=0;
for(const c of D.commands){if(!c||c.retired)continue;const t=String(c.txt||'');
 // cláusula «When/Each time (an allied X) unit is issued an Order with this card, (it|that unit) gains …»
 const m=/(?:When|Each time) (?:an? |each )?(?:allied |friendly )?([A-Za-z\- ]*?)unit(?:s)? (?:is|are) issued an Order with this card,? (?:it|that unit|they) (gains?|may gain)([^.]*)\./i.exec(t);
 if(!m)continue;if(/may gain/i.test(m[2])||/\bor\b/i.test(m[3])||/for each|per |unless|if |while |until|within/i.test(m[3])){skipped++;continue}
 const exp={};for(const g of m[3].matchAll(/(a|an|one|two|three|\d)\s+(Aim|Dodge|Surge|Standby|Observation|Suppression|Immobilize)\s+tokens?/gi))merge(exp,TK[g[2].toLowerCase()],NUM[g[1].toLowerCase()]);
 if(!Object.keys(exp).length){skipped++;continue}
 parsed++;tick('cmd');const spec=SPEC[c.name];
 if((!spec||!spec.issued)&&TF.includes(c.name)){tick('tfx');continue}
 if(!spec||!spec.issued){chk(c.i+' '+c.name+': tabla SPEC.issued existe para «'+Object.keys(exp).join('+')+'»',false);continue}
 // suma de fichas de la/s cláusula/s sin filtro de tipo contrapuesto (el filtro «only» limita a quien aplica)
 const got={};for(const cl of spec.issued)if(cl.tok)for(const k in cl.tok)got[k]=Math.max(got[k]||0,cl.tok[k]);
 chk(c.i+' '+c.name+': fichas '+JSON.stringify(exp)+' (tabla '+JSON.stringify(got)+')',JSON.stringify(Object.entries(exp).sort())===JSON.stringify(Object.entries(got).sort()));
 const only=m[1].trim().toLowerCase();if(/vehicle|trooper/.test(only)){const cl=spec.issued.find(x=>x.tok);chk(c.i+' '+c.name+': filtro de tipo «'+only+'»',!!cl&&(cl.only||'').toLowerCase()===only.split(' ').pop())}}
chk('cobertura cartas con fichas incondicionales ('+cnt.cmd+')',(cnt.cmd||0)>=5);
console.log('ORÁCULO 825 (fichas de cartas de mando):',nchk,'comprobaciones',JSON.stringify(cnt),'analizadas',parsed,'omitidas',skipped);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,30).forEach(v=>console.log(v))
