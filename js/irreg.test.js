const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),AR=require('./army.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=(n,r)=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&(!r||u.rank===r)&&['REBEL','EMPIRE','REPUBLIC'].includes(u.faction));
const reb=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.faction==='REBEL');
// ejército
let army={format:'standard',battleForce:'irreg',faction:'Rebel',units:[reb('Cassian Andor'),reb('Rebel Sleeper Cell'),reb('Rebel Troopers'),reb('A-A5 Speeder Truck')].map(i=>({id:i}))};
let r=AR.validate(D,army);ok(!r.errors.some(e=>/no está permitida|facci/.test(e)),'unidades Irregulars permitidas '+r.errors.join('|'));
army.units.push({id:D.units.findIndex(u=>u.name==='TX-225 GAVw Occupier Tank'&&!u.dup_of)});r=AR.validate(D,army);ok(!r.errors.some(e=>/TX-225/.test(e)),'TX-225 cambia a facción Rebel '+r.errors.join('|'));
army.units.push({id:D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of)});r=AR.validate(D,army);ok(r.errors.some(e=>/Stormtroopers/.test(e)),'Stormtroopers no');
const unseen=D.upgrades.findIndex(u=>u.name==='Unseen Saboteur'&&!u.retired);
if(unseen>=0){const a2={format:'standard',battleForce:'irreg',faction:'Rebel',units:[reb('Cassian Andor'),reb('Rebel Agent')].map(i=>({id:i,upgrades:[unseen]}))};r=AR.validate(D,a2);ok(!r.errors.some(e=>/Unseen Saboteur/.test(e)&&/veces|única/.test(e)),'cualquier número de Unseen Saboteur '+r.errors.join('|'))}
{const tx=D.units.findIndex(u=>u.name==='TX-225 GAVw Occupier Tank'&&!u.dup_of);const S9=E.newGame(D,[{faction:'Rebel',bf:'irreg',units:[{id:tx},{id:reb('Rebel Troopers')}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of)}],hand:[]}],3,{});
 const CFx=require('./cardfx.js');CFx.irrSetup(D,S9);const ut=Object.values(S9.units).find(u=>u.def===tx);ok(ut&&ut.facOv==='REBEL','TX-225 en Irregulars: facción REBEL en el motor');}
// motor: Undisciplined + Field Commander + órdenes
let seen=0,fc=0;
for(let seed=1;seed<=3;seed++){let s=seed*7919;const rn=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
 const sp=[{faction:'Rebel',bf:'irreg',units:['Cassian Andor','Rebel Sleeper Cell','Rebel Troopers','Rebel Troopers','Rebel Troopers','A-A5 Speeder Truck'].map(n=>({id:reb(n)})),hand:AI.buildHand(D,'Rebel',rn)},{faction:'Empire',units:['Stormtroopers','Stormtroopers','Stormtroopers'].map(n=>({id:D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.faction==='EMPIRE')})),hand:AI.buildHand(D,'Empire',rn)}];
 let S=E.newGame(D,sp,seed,{mission:true});
 let n=0,errs=0,chk=false;while(S.phase!=='over'&&n++<6000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',rn);if(a)break}
  if(!a){console.log('FALLO atascado',seed,S.phase,S.sub);f++;break}
  const res=E.apply(D,S,a);if(res.error){if(++errs>80){console.log('FALLO errores',res.error);f++;break}const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error){console.log('ERR',res.error,'|',r2.error,JSON.stringify(a).slice(0,150),S.pend&&S.pend[0]&&S.pend[0].eff);break}S=r2.state;continue}
  for(const e of res.events||[])if(e.up==='Undisciplined')seen++;S=res.state;
  if(!chk&&S.phase==='activation'){chk=true;const c=S.units[S.players[0].units[0]];fc+=require('./attack.js').ukw(D,c).includes('Field Commander')?1:0}}
 if(S.phase!=='over'&&!f){console.log('FALLO no terminó',seed,S.phase,S.sub,S.round,n);f++}}
ok(fc===3,'Operative gana Field Commander');ok(seen>0,'Undisciplined resuelve efectos ('+seen+')');
console.log(f?'FALLOS '+f:'irreg OK','eventos',seen);process.exit(f?1:0)
