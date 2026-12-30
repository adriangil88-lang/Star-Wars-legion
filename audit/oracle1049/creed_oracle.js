// ORÁCULO 1049: opciones Creedless de la Hoja de Battle Forces (Guns for Hire, Feats of Valor, Rapid Deployment) frente al texto: Feats = Valor +1 al derrotar; ≥1 Dauntless; ≥2 al inicio de activación 1 Aim/Dodge/Surge (elige jugador); ≥3 Exemplar; acumulativo; solo con afiliación Creedless y la opción. Guns for Hire: 3 vehículos → afiliación Creedless, Coordinate: Mandalorian Warriors, Independent: Surge 1; solo 1 de ellos. Rapid Deployment: pregunta de apartar hasta 2 unidades (ficha Advantage).
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));const AR=require(J+'/army.js'),A=require(J+'/attack.js'),CF=require(J+'/cardfx.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=(nm,t)=>D.units.findIndex(u=>u.name===nm&&(t===undefined||u.title===t)&&!u.dup_of);
const BK=D.units.findIndex(u=>/^Bo-Katan/.test(u.name)&&u.faction==='MERCENARY'&&!u.dup_of);
const mk=(creed,names)=>E.newGame(D,[{faction:'Mercenary',bf:'mando',creed,units:names.map(x=>({id:ui(x)})),hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
const has=(S,id,k)=>A.ukw(D,S.units[id]).includes(k);
// Feats of Valor
{const S=mk(['Feats of Valor','Guns for Hire'],['Mandalorian Leader','Mandalorian Warriors']);const w=S.players[0].units[1];
 chk('Feats: sin Valor no hay Dauntless',!has(S,w,'Dauntless'));
 for(let i=1;i<=4;i++){S.pend=[];CF.bfKill(D,S,w,[]);const u=S.units[w];
  chk('Feats: Valor='+i,u.valor===i);chk('Feats: Dauntless con '+i,has(S,w,'Dauntless'));
  {S.pend=[];CF.bfValorStart(D,S,w);chk('Feats: ficha al inicio solo con ≥2 Valor (i='+i+')',(S.pend.length>0)===(i>=2))}
  chk('Feats: Exemplar solo con ≥3 (i='+i+')',has(S,w,'Exemplar')===(i>=3))}
 S.pend=[];chk('Feats: inicio de activación con ≥2 Valor ofrece Aim/Dodge/Surge',(()=>{CF.bfValorStart(D,S,w);const p=S.pend[S.pend.length-1];return !!p&&p.eff==='valorTok'&&['aim','dodge','surge'].every(o=>p.opts.includes(o))&&p.opts.length===3})());
 const l=S.players[0].units[0];S.pend=[];CF.bfValorStart(D,S,l);chk('Feats: unidad sin Valor no ofrece ficha',S.pend.length===0)}
// Feats sin la opción: no hay Valor
{const S=mk(['Veterans','Guns for Hire'],['Mandalorian Leader','Mandalorian Warriors']);const w=S.players[0].units[1];S.pend=[];CF.bfKill(D,S,w,[]);chk('Sin Feats: no gana Valor',!S.units[w].valor&&!has(S,w,'Dauntless'))}
// Guns for Hire
for(const nm of ['A-A5 Speeder Truck','TX-225 GAVw Occupier Tank','WLO-5 Speeder Tank']){
 const S=mk(['Guns for Hire','Feats of Valor'],['Mandalorian Leader',nm]);const v=S.players[0].units[1];
 chk(nm+': Coordinate: Mandalorian Warriors',has(S,v,'Coordinate: Mandalorian Warriors'));chk(nm+': Independent: Surge 1',has(S,v,'Independent: Surge 1'));
 const S2=mk(['Veterans','Feats of Valor'],['Mandalorian Leader',nm]);const v2=S2.players[0].units[1];
 chk(nm+': sin la opción no gana Independent',!has(S2,v2,'Independent: Surge 1'))}
{const mkv=(c,names)=>AR.validate(D,{format:'standard',battleForce:'mando',creedless:c,units:[{id:BK},...names.map(x=>({id:ui(x)}))]});
 chk('Guns for Hire: 2 vehículos rechazados',mkv(['Guns for Hire'],['A-A5 Speeder Truck','WLO-5 Speeder Tank']).errors.some(e=>/Guns for Hire/.test(e)));
 chk('Guns for Hire: 1 vehículo permitido',!mkv(['Guns for Hire'],['WLO-5 Speeder Tank']).errors.some(e=>/Guns for Hire/.test(e)));
 chk('Creedless: 3 opciones rechazadas',mkv(['Guns for Hire','Feats of Valor','Veterans'],[]).errors.some(e=>/2 opciones/.test(e)));
 chk('Creedless: 2 opciones válidas',!mkv(['Guns for Hire','Feats of Valor'],[]).errors.some(e=>/Creedless/.test(e)))}
// Rapid Deployment: se ofrece al inicio y apartar da ficha Advantage
{const S=mk(['Rapid Deployment','Feats of Valor'],['Mandalorian Leader','Mandalorian Warriors','Mandalorian Warriors']);S.pend=[];S.phase='setup';S.setupStage=1;S.creedAsked=false;
 const f=()=>{try{CF.afterPend(D,S,null)}catch(e){console.log('ERR',e.message)}};f();const p=(S.pend||[]).find(x=>x.eff==='tempestSet');
 chk('Rapid Deployment: se ofrece apartar',!!p);chk('Rapid Deployment: hasta 2 unidades',!!p&&p.max===2&&p.min===0)}
{const S=mk(['Veterans','Feats of Valor'],['Mandalorian Leader','Mandalorian Warriors']);S.pend=[];S.phase='setup';S.setupStage=1;S.creedAsked=false;CF.afterPend(D,S,null);
 chk('Sin Rapid Deployment no se ofrece apartar',!(S.pend||[]).some(x=>x.eff==='tempestSet'));chk('Veterans se ofrece (2 unidades)',(S.pend||[]).some(x=>x.eff==='creedDaunt'))}
console.log('ORÁCULO 1049 (opciones Creedless Guns for Hire / Feats of Valor / Rapid Deployment): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
