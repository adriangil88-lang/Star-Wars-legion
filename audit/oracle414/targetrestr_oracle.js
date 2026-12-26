// ORÁCULO 414: restricciones de OBJETIVO de un ataque que dicen «cuando una unidad hace UN ATAQUE debe atacar a …, si puede» (FAQ Distract, FAQ Inconspicuous, carta Reckless Diversion) y no «Attack action».
//  Solo las comprobaba la Acción de ataque básica (state.js: mustTarget / S.distract / Inconspicuous); los ataques gratuitos de carta ofrecían cualquier objetivo (fallo #83).
//  (A) estático: CardFx.atkBlocked/atkOptFilter existen, cards.push llama al filtro y apply fija D; (B) dinámico: una decisión «atk:X» empujada por un ataque gratuito se filtra: Distract obliga a incluir solo a la unidad que usó Distract;
//  Inconspicuous con Supresión no es ofrecido si hay otro objetivo; sin restricción no se filtra nada; si la restricción dejaría sin ninguna opción de ataque se conserva la lista.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
const rd=f=>fs.readFileSync(R0+'js/'+f,'utf8');const st=rd('state.js'),cf=rd('cardfx.js'),cd=rd('cards.js');
chk('A CardFx.atkBlocked y atkOptFilter existen',/function atkBlocked\(/.test(cf)&&/function atkOptFilter\(/.test(cf));
chk('A cards.push aplica el filtro de decisiones (PF)',/function push\(S,d\)\{[^\n]*PF\(S,d\)/.test(cd));
chk('A CardFx instala el filtro con setPushFilter',/setPushFilter&&C\.setPushFilter\(atkOptFilter\)/.test(cf));
chk('A state.apply fija D para el filtro (CardFx.setD)',/function apply\(D,S0,a\)\{CardFx\.setD\(D\)/.test(st));
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js'),AT=require(R0+'js/attack.js');
const REB=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img),EMPc=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Commander'&&u.img),EMPo=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Corps'&&u.img);
const mk=()=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:REB}],hand:[]},{faction:'Empire',units:[{id:EMPc},{id:EMPo}],hand:[]}],3,{mission:true});S.players.forEach(p=>p.units.forEach(i=>S.units[i].deployed=true));
 const [a]=S.players[0].units,[b,c]=S.players[1].units;const pl=(u,x,y)=>S.units[u].minis.forEach((m,i)=>{m.x=x+i*0.8;m.y=y;m.ang=0});pl(a,20,20);pl(b,24,20);pl(c,24,26);S.pend=[];CF.setD(D);return {S,a,b,c}};
const ok2=(S,a,b,c)=>!!AT.autoChoices(D,S,a,b)&&!!AT.autoChoices(D,S,a,c);
{const {S,a,b,c}=mk();if(!ok2(S,a,b,c))unv.push('los dos objetivos de prueba no son atacables');else{
 const opts=()=>['skip','atk:'+b,'atk:'+c];
 let d=CF.push?require(R0+'js/cards.js').push(S,{k:'choice',p:0,eff:'freeatk',opts:opts(),data:{uid:a}}):null;chk('B sin restricción: ambos objetivos ofrecidos',d.opts.includes('atk:'+b)&&d.opts.includes('atk:'+c));
 S.distract=[{src:c,tgt:a}];d=require(R0+'js/cards.js').push(S,{k:'choice',p:0,eff:'freeatk',opts:opts(),data:{uid:a}});chk('B Distract: solo se ofrece la unidad que usó Distract ('+d.opts.join(',')+')',d.opts.includes('atk:'+c)&&!d.opts.includes('atk:'+b));
 S.distract=[{src:c,tgt:'otro'}];d=require(R0+'js/cards.js').push(S,{k:'choice',p:0,eff:'freeatk',opts:opts(),data:{uid:a}});chk('B Distract dirigido a otra unidad: sin efecto',d.opts.includes('atk:'+b)&&d.opts.includes('atk:'+c));
 S.distract=[];S.units[b].kwAdd=['Inconspicuous'];S.units[b].tokens.suppression=1;
 if(!AT.hasK(D,S.units[b],/^Inconspicuous$/i))unv.push('kwAdd no concede Inconspicuous en la prueba');else{d=require(R0+'js/cards.js').push(S,{k:'choice',p:0,eff:'freeatk',opts:opts(),data:{uid:a}});chk('B Inconspicuous con Supresión: no se ofrece si hay otro objetivo ('+d.opts.join(',')+')',!d.opts.includes('atk:'+b)&&d.opts.includes('atk:'+c));
  d=require(R0+'js/cards.js').push(S,{k:'choice',p:0,eff:'freeatk',opts:['skip','atk:'+b],data:{uid:a}});chk('B si solo queda ese objetivo en la lista se conserva',d.opts.includes('atk:'+b))}}}
console.log('ORÁCULO 414 (restricciones de objetivo del ataque: Distract/Inconspicuous/Reckless Diversion en ataques gratuitos) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+(unv.length+2)+' (Reckless Diversion solo por la misma función atkBlocked, sin prueba dinámica; el Standby/Charge/Overrun con defensor fijo no se filtran; una restricción que dejaría sin objetivos se ignora'+(unv.length?'; '+unv.join('; '):'')+')');
