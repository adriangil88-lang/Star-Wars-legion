// ORÁCULO 953: Immobilize en Moves gratuitos/de carta (FAQ: «When a unit makes a Move, its Speed is reduced by 1 for each Immobilize token it has. After modifiers, if a unit's Speed is 0 it cannot make Moves of any kind»). Se usan Engine.testFree/freePos (los mismos que validan los Moves de carta: Standby, Reinforcements, órdenes, mejoras) sobre Stormtroopers con 0/1/2/3 fichas.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ST=103;
const mk=(imm)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:ST}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=60;m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};S.units[X].tokens.immobilize=imm;return {S,X}};
/* destino a 0.9 de la plantilla de Velocidad s hacia delante (+y) */
const ok=(imm,spd,tplSpeed)=>{const c=mk(imm);const L=Geo.templateLen(tplSpeed,true);return E.testFree(D,c.S,c.X,{x:30,y:10+L*0.9},spd)};
for(const [imm,spd,exp] of [[0,2,true],[1,2,true],[2,2,false],[3,2,false],[0,1,true],[1,1,false]]){
 chk('Move de carta de Velocidad '+spd+' con '+imm+' Immobilize: '+(exp?'permitido':'imposible (Velocidad 0)'),ok(imm,spd,Math.max(1,spd-imm))===exp);tick('s'+spd+'_i'+imm)}
/* con Immobilize 1, un Move de Velocidad 2 no puede llegar tan lejos como la plantilla 2 */
chk('Immobilize 1: Move de Velocidad 2 no alcanza el destino de la plantilla 2 (se reduce a 1)',ok(1,2,2)===false);tick('reach');
console.log('ORÁCULO 953 (Immobilize en Moves gratuitos) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
