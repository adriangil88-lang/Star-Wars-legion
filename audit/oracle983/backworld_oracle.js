// Oráculo de mejoras (upgrades) con efecto propio: expectativas escritas a mano desde el TEXTO de la carta (D.upgrades[].txt), nunca desde el código del motor.
// Cada caso se prueba por mutación. Los límites sin verificar van en UNVERIFIED (dentro del oráculo). LIST=1 muestra los pendientes.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),At=require(J+'/attack.js');
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||u.title===t)&&!u.dup_of&&u.img);const upi=n=>{let i=D.upgrades.findIndex(x=>x.name===n&&!x.retired);if(i<0){i=D.upgrades.findIndex(x=>x.name===n);if(i>=0)D.upgrades[i].retired=false} /* cartas retiradas por la Errata 12.2026 (oráculo 27): se prueba su efecto histórico */return i};
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
// Partida: unidad 0 del jugador 0 con la mejora; objetivos del jugador 1 colocados a la distancia pedida (centro a centro en pulgadas, y=10)
function mk(fac,holder,up,foes,opts){opts=opts||{};const S=E.newGame(D,[{faction:fac,units:[{id:ui(holder),upgrades:[upi(up)]}].concat((opts.allies||[]).map(f=>({id:ui(f[0])}))),hand:[so]},{faction:'Rebel',units:foes.map(f=>({id:ui(f[0])})),hand:[so]}],3,{});
 for(const i of Object.keys(S.units))S.units[i].deployed=true;const h=S.players[0].units[0];S.units[h].minis.forEach((m,k)=>{m.x=10+k*1.3;m.y=10;m.ang=0});
 const fo=S.players[1].units;foes.forEach((f,i)=>S.units[fo[i]].minis.forEach((m,k)=>{const a=(f[2]||0)*Math.PI/180;m.x=10+f[1]*Math.cos(a)+k*1.3;m.y=10+f[1]*Math.sin(a);m.ang=0}));
 (opts.allies||[]).forEach((f,i)=>S.units[S.players[0].units[i+1]].minis.forEach((m,k)=>{const a=(f[2]||0)*Math.PI/180;m.x=10+f[1]*Math.cos(a)+k*1.3;m.y=10+f[1]*Math.sin(a);m.ang=0}));
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:h,actions:2,done:[],moved:false,nMoves:0};S.pend=[];S.players[0].played=null;S.players[1].played=null;return [S,h,fo]}
const tok=(S,i,k)=>(S.units[i].tokens[k]||0);
const act=(S,h,up)=>E.apply(D,S,{t:'ucard',p:0,uid:h,name:up});
const pick=(R,ids)=>{const pd=R.state.pend&&R.state.pend[0];if(!pd)return R;return E.apply(D,R.state,{t:'decide',p:pd.p,uids:ids})};
// ORÁCULO 983: Backworld Medic con dados reales (frecuencias del dado blanco de defensa, Supresión al aliado elegido y no al portador, gratuita, agotada)
const MUT=process.env.MUT,MOD=+process.env.MOD||3;let nchk=0;const chk=(m,ok)=>{nchk++;if(MUT==='a'&&nchk%MOD===0)ok=!ok;if(!ok)V('983',m)};
const cnt={block:0,surge:0,blank:0};let tot=0,ex=0;
for(let sd=1;sd<=240;sd++){const [S,h]=mk('Rebel','A-A5 Speeder Truck','Backworld Medic',[['Stormtroopers',60,0]],{allies:[['Rebel Commandos',6,0]]});S.rng=sd*7919+13;const al=S.players[0].units.slice(1);
 const U=S.units[al[0]];U.minis[0].wounds=1;U.tokens.poison=0;const a0=S.cur.actions,sh0=tok(S,h,'suppression');const R=act(S,h,'Backworld Medic');if(R.error){V('983','uso: '+R.error);break}
 let T=pick(R,[al[0]]);let evs=(T.events||[]).slice();let q=T.state.pend&&T.state.pend[0];while(q&&q.opts){T=E.apply(D,T.state,{t:'decide',p:q.p,choice:q.opts.includes('heal')?'heal':q.opts[0]});evs.push(...(T.events||[]));q=T.state.pend&&T.state.pend[0]}
 const ev=evs.find(e=>e.up==='Backworld Medic'&&/dados/.test(e.txt||''));if(!ev){V('983','sin informe de dados');break}
 const f=(ev.txt.match(/dados ([^:]*):/)||[,''])[1].split(',').map(x=>x.trim());f.forEach(x=>{if(cnt[x]!==undefined)cnt[x]++});tot+=f.length;
 const n=f.filter(x=>x!=='blank').length;const St=T.state;
 if(sd===1){chk('acción gratuita',St.cur.actions===a0);const R2=act(St,h,'Backworld Medic');chk('agotada: no se repite',!!R2.error)}
 chk('Supresión al aliado elegido = block+surge ('+f+')',tok(St,al[0],'suppression')===n);
 chk('el portador no gana Supresión',tok(St,h,'suppression')===sh0);
 if(St.units[al[0]].minis[0].wounds===0)ex++}
chk('siempre se quita la Herida ('+ex+'/240)',ex===240);
chk('dado blanco: block ≈1/6 ('+cnt.block+'/'+tot+')',Math.abs(cnt.block/tot-1/6)<0.05);
chk('dado blanco: surge ≈1/6 ('+cnt.surge+'/'+tot+')',Math.abs(cnt.surge/tot-1/6)<0.05);
chk('dado blanco: blank ≈4/6 ('+cnt.blank+'/'+tot+')',Math.abs(cnt.blank/tot-4/6)<0.06);
console.log('ORÁCULO 983 (Backworld Medic con dados): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,8).join('\n'):'SIN VIOLACIONES');
