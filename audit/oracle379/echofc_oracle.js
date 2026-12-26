// ORÁCULO 379: Field Commander no usable en Echo Base Defenders / Blizzard Force / Sepinv (DOC61 p.9, imagen: «The Field Commander keyword cannot be used in an Echo Base Defenders army»), incluido cuando lo concede una mejora (Wedge Antilles en Echo). En otros ejércitos sí se usa.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const St=require(J+'state.js');const E=require(J+'testprio.js')(St);const Attack=require(J+'attack.js');
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%5===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const idx=(nm,rk)=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&(!rk||u.rank===rk)&&u.dup_of==null&&!u.retired&&u.img).map(([,i])=>i)[0];
const up=nm=>D.upgrades.findIndex(x=>x.name===nm&&!x.retired);
const T47=idx('T-47 Airspeeder'),WED=up('Wedge Antilles'),CASS=idx('Cassian Andor'),LUKE=idx('Luke Skywalker','Commander'),RV=idx('Rebel Veterans');
for(const bf of ['echo','blizzard','sepinv',undefined]){
 const S=E.newGame(D,[{faction:'Rebel',bf,units:[{id:T47,upgrades:[WED]},{id:CASS},{id:RV}],hand:[SO]},{faction:'Empire',units:[{id:idx('Stormtroopers')}],hand:[SO]}],5,{format:'standard'});
 const ids=S.players[0].units;for(const id of ids){S.units[id].deployed=true}
 const banned=!!bf&&bf!=='none';
 for(const id of ids){const u=S.units[id];const nm=D.units[u.def].name;const base=(D.units[u.def].kw||[]).some(x=>/^Field Commander/.test(x));
  const has=Attack.hasK(D,u,/^Field Commander/);
  ok(has===(!banned&&(base||nm==='T-47 Airspeeder')),`Field Commander ${nm} bf ${bf} esp ${!banned&&(base||nm==='T-47 Airspeeder')} got ${has}`)}
 // Fase de Mando: sin Commander con vida, un Field Commander gana el token solo si se puede usar
 const cmdUnits=ids.filter(id=>D.units[S.units[id].def].rank==='Commander');
 S.units[ids[0]].cmdTok=0;S.units[ids[1]].cmdTok=0;S.pend=[];const ev=[];
 try{St.startCommand(S,D,ev)}catch(e){ok(false,'startCommand '+e.message)}
 const got=ids.some(id=>S.units[id].cmdTok)||S.pend.some(p=>p.eff==='fcTok');
 ok(got===!banned,`Commander token por Field Commander bf ${bf} esp ${!banned} got ${got}`)
}
console.log(`ORÁCULO 379 (Field Commander prohibido) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 2');
