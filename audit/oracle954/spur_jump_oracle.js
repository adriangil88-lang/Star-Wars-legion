// ORÁCULO 954: Spur + Immobilize (FAQ Spur: «apply any effects that increase the unit's Speed before… reduce… a unit with Speed 1 and 1 Immobilize token can use Spur to make a Move with a total Speed of 1… with 2 Immobilize tokens cannot use Spur because its Speed would still be 0»), Reverse (mín. Velocidad 1) y Jump (Move action con reglas especiales; Immobilize se aplica). Moves reales.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const DEW=87,LUKE=22,FACT={87:'Empire',22:'Rebel'};
const mk=(atk,imm)=>{const S=E.newGame(D,[{faction:FACT[atk],units:[{id:atk}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*4;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=70;m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};if(imm)S.units[X].tokens.immobilize=imm;return {S,X}};
const mv=(c,speed,extra,dir)=>{const u=c.S.units[c.X],m0=u.minis[0];const L=Geo.templateLen(speed,true);const a0=Math.PI/2;const sgn=dir||1;const pos=CardFx.formation(D,u,m0.x,m0.y+sgn*L*0.9,a0);return E.apply(D,c.S,Object.assign({t:'move',p:0,uid:c.X,speed,pos},extra||{}))};
let c,r;
c=mk(DEW,0);r=mv(c,1,{});chk('Dewback (Velocidad 1) sin tokens: Move normal aceptado (err '+r.error+')',!r.error);tick('base');
c=mk(DEW,1);r=mv(c,1,{});chk('Velocidad 1 con 1 Immobilize: Move normal imposible (err '+r.error+')',!!r.error);tick('imm1_std');
c=mk(DEW,1);r=mv(c,1,{spur:true});chk('FAQ Spur: Velocidad 1 con 1 Immobilize + Spur → Velocidad total 1, aceptado (err '+r.error+')',!r.error);tick('spur_imm1');
c=mk(DEW,2);r=mv(c,1,{spur:true});chk('FAQ Spur: Velocidad 1 con 2 Immobilize + Spur → Velocidad 0, rechazado (err '+r.error+')',!!r.error);tick('spur_imm2');
c=mk(DEW,0);r=mv(c,2,{spur:true});chk('Spur sin Immobilize: Velocidad 2 aceptada (err '+r.error+')',!r.error);tick('spur_free');
c=mk(DEW,1);r=mv(c,2,{spur:true});chk('Spur con 1 Immobilize: la Velocidad total es 1, un Move de Velocidad 2 se rechaza (err '+r.error+')',!!r.error);tick('spur_imm1_s2');
/* Jump (Luke #22, Velocidad 2): Move action */
c=mk(LUKE,0);r=mv(c,2,{jump:true});chk('Jump sin Immobilize (Velocidad 2): aceptado (err '+r.error+')',!r.error);tick('jump_free');
c=mk(LUKE,1);r=mv(c,1,{jump:true});chk('Jump con 1 Immobilize (Velocidad 1): aceptado (err '+r.error+')',!r.error);tick('jump_imm1');
c=mk(LUKE,1);r=mv(c,2,{jump:true});chk('Jump con 1 Immobilize: Velocidad 2 rechazada (err '+r.error+')',!!r.error);tick('jump_imm1_s2');
c=mk(LUKE,2);r=mv(c,1,{jump:true});chk('Jump con 2 Immobilize (Velocidad 0): imposible (err '+r.error+')',!!r.error);tick('jump_imm2');
/* Reverse (Dewback Creature): −1 con mínimo 1 */
c=mk(LUKE,0);r=mv(c,1,{reverse:true},-1);chk('Reverse de Creature (Luke #22 es Trooper normal → no puede Reverse; Dewback sí): Luke rechazado (err '+r.error+')',!!r.error);tick('rev_luke');
c=mk(DEW,0);r=mv(c,1,{reverse:true},-1);chk('Reverse Creature Trooper (Dewback) sin tokens: aceptado (err '+r.error+')',!r.error);tick('rev_dew');
c=mk(DEW,1);r=mv(c,1,{reverse:true},-1);chk('Reverse con Velocidad 0 (por Immobilize): imposible (err '+r.error+')',!!r.error);tick('rev_imm');
console.log('ORÁCULO 954 (Spur, Jump y Reverse con Immobilize) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
