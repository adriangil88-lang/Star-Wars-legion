// ORÁCULO 1063: quién puede/no puede usar el Coraje de otra unidad para el Pánico: Self-Preservation (solo misma Afiliación), Self-Serving, Faltering Loyalty (ni usa ni es usada), Feared Not Respected (su Coraje no lo usan aliadas), Battle Force Irregulars (ninguna aliada usa Coraje ajeno).
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),Mi=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const TR=ui('Rebel Troopers'),LEIA=ui('Leia Organa');
// [etiqueta, aplicar(S,t,h), ¿comparte?]
const cases=[
 ['sin efectos',()=>{},true],
 ['Self-Preservation, misma Afiliación (ambas ninguna)',(S,t)=>{S.units[t].kwAdd=['Self-Preservation']},true],
 ['Self-Preservation, distinta Afiliación (Pyke vs ninguna)',(S,t)=>{S.units[t].kwAdd=['Self-Preservation'];S.units[t].aff='Pyke Syndicate'},false],
 ['Self-Preservation, misma Afiliación Pyke',(S,t,h)=>{S.units[t].kwAdd=['Self-Preservation'];S.units[t].aff='Pyke Syndicate';S.units[h].aff='Pyke Syndicate'},true],
 ['Self-Preservation en el Commander (no afecta a la tropa)',(S,t,h)=>{S.units[h].kwAdd=['Self-Preservation'];S.units[t].aff='Pyke Syndicate'},true],
 ['Self-Serving en la tropa',(S,t)=>{S.units[t].tours={trait:'Self-Serving'}},false],
 ['Faltering Loyalty en la tropa',(S,t)=>{S.units[t].tours={trait:'Faltering Loyalty'}},false],
 ['Faltering Loyalty en el Commander (su Coraje no se usa)',(S,t,h)=>{S.units[h].tours={trait:'Faltering Loyalty'}},false],
 ['Feared Not Respected en el Commander',(S,t,h)=>{S.units[h].tours={trait:'Feared Not Respected'}},false],
 ['Feared Not Respected en la tropa (solo afecta a su Coraje como fuente)',(S,t)=>{S.units[t].tours={trait:'Feared Not Respected'}},true],
 ['Self-Serving en el Commander (solo usa el suyo; las demás sí lo usan)',(S,t,h)=>{S.units[h].tours={trait:'Self-Serving'}},true],
 ['Battle Force Irregulars',(S,t)=>{S.players[0].bf='irreg'},false],
 ['Battle Force Irregulars del rival (no afecta)',(S,t)=>{S.players[1].bf='irreg'},true]];
for(const [lab,fn,sh] of cases){
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:TR},{id:LEIA}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
 const [t,h]=S.players[0].units;place(S,t,0,0);place(S,h,6,0);fn(S,t,h);
 for(const s of [1,2,3,4,5]){S.units[t].tokens.suppression=s;const c=sh?Math.max(1,2):1;
  chk(lab+', sup '+s+': Pánico '+(s>=2*c)+' (Coraje efectivo '+c+')',Mi.panicked(D,S.units[t],S)===(s>=2*c))}}
console.log('ORÁCULO 1063 (uso de Coraje ajeno: Self-Preservation, Self-Serving, Faltering Loyalty, Feared Not Respected, Irregulars): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
