// ORÁCULO 411: efectos «tras el ataque» de cartas de mando y Tours (CardCmd.afterAttack: Exterminate, Out of the Shadows, I'm Sorry Master, Enemy Down fight back…; TFX.afterAttack: Enemy Down!, Fighting Retreat) dicen «cuando una unidad
//  hace un ATAQUE / derrota a una unidad enemiga» (no «Attack action»), así que deben aplicarse también en los ataques gratuitos de carta (Guidance, Standby, Dodge cards…). Antes solo los llamaba el ataque básico (state.js) (fallo #80).
//  (A) estático: toda llamada a CardFx.killHooks (ataques gratuitos) pasa X (6.º argumento) y killHooks llama a afterAttack de CardCmd y TFX; (B) dinámico: killHooks con un evento 'defeated' enemigo concede los 2 Experience de Enemy Down! (TFX).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
for(const f of ['cardfx.js','cardcmd.js','state.js']){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=/killHooks\(([^;]*?)\);/g;let m;while((m=re.exec(s))){if(s.slice(m.index-9,m.index)==='function ')continue;const a=m[1];if(/^D,S,uid,r,ev,X/.test(a)&&f==='cardfx.js'&&/^D,S,uid,r,ev,X\)/.test(a)&&s.slice(m.index-9,m.index).includes('function'))continue;
  chk('A '+f+':'+s.slice(0,m.index).split('\n').length+' killHooks sin X ('+a.slice(0,40)+')',a.split(',').length>=6)}}
{const s=fs.readFileSync(R0+'js/cardfx.js','utf8');const m=/function killHooks\([^)]*\)\{[^\n]*\n[^\n]*\n[^\n]*/.exec(s);chk('A killHooks llama a CardCmd.afterAttack y TFX.afterAttack',!!m&&/afterAttack/.test(m[0])&&/tfx\.js/.test(m[0]))}
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');
const REB=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img),EMP=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Commander'&&u.img);
const S=E.newGame(D,[{faction:'Rebel',units:[{id:REB}],hand:[]},{faction:'Empire',units:[{id:EMP}],hand:[]}],3,{mission:true});
const [a]=S.players[0].units,[b]=S.players[1].units;S.players.forEach(p=>p.units.forEach(i=>S.units[i].deployed=true));S.units[a].edRound=S.round;S.units[a].xpBonus=0;
const X={rnd:()=>0.5,moveFree(){},testFree(){return true}};
CF.killHooks(D,S,a,{events:[{t:'atkSum',atk:a,def:b,ranged:true},{t:'defeated',unit:b}]},[],X);chk('B ataque gratuito derrota a un enemigo: Enemy Down! da 2 Experience (xpBonus='+S.units[a].xpBonus+')',S.units[a].xpBonus===2);
S.units[a].xpBonus=0;CF.killHooks(D,S,a,{events:[{t:'atkSum',atk:a,def:b,ranged:true}]},[],X);chk('B sin derrota enemiga: Enemy Down! no da Experience',S.units[a].xpBonus===0);
console.log('ORÁCULO 411 (CardCmd/TFX.afterAttack en ataques gratuitos) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (Exterminate, Out of the Shadows, I\'m Sorry Master y Fighting Retreat no se ejecutan de extremo a extremo en ataques gratuitos; solo Enemy Down! dinámico)');
