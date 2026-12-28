// ORÁCULO 501: «THIS MINIATURE HAS TOUGH» (miniaturas añadidas por mejora) — FAQ: «A miniature with the Tough keyword can be assigned Wounds even if it is the unit leader or is not the miniature with the most Wound tokens in the unit.»
//  W1 la miniatura con Tough es candidata a recibir una Herida aunque sea el líder;
//  W2 y aunque otra miniatura de la unidad tenga más Heridas;
//  W3 control: sin Tough (unidad estándar de ≥3 miniaturas) el líder NO es candidata y solo lo son las de más Heridas;
//  W4 la extracción del texto («This miniature has <Keyword>») es independiente: toda keyword de miniatura distinta de Tough se lista como UNVERIFIED.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const FAQ=require(R0+'data/faq.json');
const faqTough=JSON.stringify(FAQ).match(/A miniature with the (?:Though|Tough) keyword can be assigned Wounds even if it is the unit leader or is not the miniature with the most Wound tokens/);
chk('la FAQ contiene la regla Tough',!!faqTough);
const ups=D.upgrades.map((u,i)=>[u,i]).filter(([u])=>!u.retired&&/This miniature has ([A-Z][A-Za-z ]+?)\./.test(u.txt||''));
const kws=new Set();ups.forEach(([u])=>{for(const m of (u.txt||'').matchAll(/This miniature has ([A-Z][A-Za-z ]+?)\./g))kws.add(m[1])});
const hc=D.units.findIndex(u=>u.name==='Han & Chewie'&&u.img&&!u.dup_of);const gi=n=>D.upgrades.findIndex(u=>u.name===n);
const mk=ups_=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:hc,upgrades:ups_}],hand:[]},{faction:'Empire',units:[{id:0}],hand:[]}],5);return S.units[S.players[0].units[0]]};
let tested=0;
for(const [u,ui] of ups){if(!/Tough/.test(u.txt))continue;const other=ups.map(x=>x[1]).filter(j=>j!==ui)[0];const U=mk([ui,other]);tested++;
 const idx=U.minis.map((m,i)=>m.up===ui?i:-1).filter(i=>i>=0)[0];chk(u.name+': el motor crea la miniatura propia (m.up)',idx!==undefined);
 const lead=0;const o1=At.woundOptions(D,U);chk(u.name+': W1 candidata a Herida (índice '+idx+', líder=0) opciones '+JSON.stringify(o1),o1.includes(idx));
 const oth=U.minis.map((m,i)=>i).find(i=>i!==idx);U.minis[oth].wounds=1;const o2=At.woundOptions(D,U);chk(u.name+': W2 candidata aunque otra miniatura tenga más Heridas '+JSON.stringify(o2),o2.includes(idx));U.minis[oth].wounds=0}
// control W3: unidad de ≥3 miniaturas sin Tough
{const ri=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of);const S=E.newGame(D,[{faction:'Empire',units:[{id:ri}],hand:[]},{faction:'Rebel',units:[{id:0}],hand:[]}],5);const U=S.units[S.players[0].units[0]];
 const o=At.woundOptions(D,U);chk('W3 control: el líder no es candidato sin Tough '+JSON.stringify(o),!o.includes(0)&&o.length>=2);U.minis[2].wounds=1;const o2=At.woundOptions(D,U);chk('W3 control: solo la de más Heridas '+JSON.stringify(o2),o2.length===1&&o2[0]===2)}
chk('cobertura ('+tested+' mejoras con Tough)',tested>=2);
console.log('ORÁCULO 501 (miniatura con Tough) : '+N+' comprobaciones, '+tested+' mejoras');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: keywords de miniatura («This miniature has X») detectadas: '+[...kws].join(', ')+'; solo Tough tiene regla de asignación de Heridas implementada y probada; Tough a nivel de unidad (kw) no existe en los datos.');
