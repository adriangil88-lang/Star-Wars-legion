// ORÁCULO 165: No One Threatens Our Family (Guardian 1: Clan Wren + Aim tras usarlo) y A Beautiful Friendship (Teamwork: Leia Organa permanente)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js'),CC=require(J+'cardcmd.js');
let V=[],N=0;const so=D.commands.find(x=>x.name==='Standing Orders').i,nf=D.commands.find(x=>x.name==='No One Threatens Our Family'),bf=D.commands.find(x=>x.name==='A Beautiful Friendship');
if(!/Guardian 1: \[Clan Wren\]/.test(nf.txt)||!/gains 1 Aim token/.test(nf.txt)||!/TEAMWORK: LEIA ORGANA/.test(bf.txt))V.push('TXT cambió');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
function prng(seed){let s=seed;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function run(card,def,seed){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Ursa Wren')},{id:def}],hand:[card,so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],4,{format:'standard'});
 const [ur,df]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[ur].minis.forEach(x=>{x.x=20;x.y=20});S.units[df].minis.forEach((x,k)=>{x.x=23;x.y=20+k*1.2});S.units[st].minis.forEach((x,k)=>{x.x=23;x.y=30+k*1.2});
 S.players[0].armyAff='Clan Wren';S.players[0].played=card;S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.refreshDyn(D,S);
 const kwU=At.ukw(D,S.units[ur]).includes('Guardian 1: Clan Wren');
 let used=false,aim=0;for(let t=0;t<4&&!used;t++){const S2=JSON.parse(JSON.stringify(S));const a0=S2.units[df].tokens.aim||0;let r;try{r=At.resolve(D,S2,()=>0.1+(t%4)*0.25,st,df,[{mini:0,weapon:1}],{noAsk:true})}catch(e){continue}if(!r||r.error)continue;
  if((r.events||[]).some(e=>e.t==='guardian'&&e.unit===ur)){used=true;aim=(S2.units[df].tokens.aim||0)-a0}}
 return {kwU,used,aim}}
const wv=ui('Clan Wren Veterans'),rt=ui('Rebel Troopers');
{N++;const r=run(nf.i,wv,11);if(!r.kwU)V.push('Ursa no gana Guardian 1: Clan Wren');if(!r.used)V.push('Ursa no usa Guardian por un Clan Wren');let a=r.aim;if(process.env.MUT==='n')a=0;if(r.used&&a!==1)V.push('Aim tras Guardian: '+a+' (esperado 1 en la otra unidad Clan Wren)')}
{N++;const r=run(nf.i,rt,11);if(r.used)V.push('Guardian protege a una unidad que no es [Clan Wren]')}
{N++;const r=run(so,wv,11);if(r.kwU||r.used)V.push('Guardian sin la carta')}
// A Beautiful Friendship
{N++;const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Wicket')},{id:ui('Leia Organa')}],hand:[bf.i,so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],4,{format:'standard'});
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=bf.i;S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);
 const w=S.units[S.players[0].units[0]];let has=At.ukw(D,w).some(k=>/^Teamwork: Leia Organa$/i.test(k));if(process.env.MUT==='b')has=false;if(!has)V.push('Wicket no gana Teamwork: Leia Organa');
 const S0=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Wicket')},{id:ui('Leia Organa')}],hand:[so,so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],4,{format:'standard'});if(At.ukw(D,S0.units[S0.players[0].units[0]]).some(k=>/Teamwork: Leia/i.test(k)))V.push('Teamwork sin la carta')}
console.log('ORÁCULO 165 (No One Threatens Our Family, A Beautiful Friendship): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: 1 (A Beautiful Friendship: Órdenes adicionales de Comandantes Ewok/Rebel a unidades a Range 1; no implementado: requiere ampliar el diálogo de emisión de Órdenes)');
