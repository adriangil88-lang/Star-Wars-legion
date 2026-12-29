// ORÁCULO 958: Juyo Mastery (FAQ: «While a unit with the Juyo Mastery keyword has 1 or more Wound tokens, it can make 1 additional action during its Make Actions step. A unit with Juyo Mastery may only make 2 Move actions during its Activation, including free actions.»). Maul #180: Activación real con/sin Heridas, Suppressed, y Moves reales hasta el límite.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const MAUL=180,ST=103;
const mk=(wounds,sup)=>{const S=E.newGame(D,[{faction:'Separatist',units:[{id:MAUL}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});S.adv=[null,null];S.pend=[];S.objs=[];for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30;m.y=10;m.ang=Math.PI/2;m.dead=false;if(wounds)m.wounds=wounds});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=80;m.ang=-Math.PI/2;m.dead=false});
 if(sup)S.units[X].tokens.suppression=sup;S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};return {S,X,Z}};
const act=(w,s)=>{const c=mk(w,s);let r=E.apply(D,c.S,{t:'activate',p:0,uid:c.X});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}return {err:r.error,S:r.state,X:c.X}};
let a=act(0,0);chk('Maul sin Heridas: 2 acciones (acciones '+(a.S&&a.S.cur&&a.S.cur.actions)+', err '+a.err+')',!a.err&&a.S.cur.actions===2);tick('nowound');
a=act(1,0);chk('Maul con 1 ficha de Herida: 3 acciones (acciones '+(a.S&&a.S.cur&&a.S.cur.actions)+')',!a.err&&a.S.cur.actions===3);tick('wound');
a=act(3,0);chk('Maul con 3 Heridas: sigue siendo 1 acción adicional → 3 (acciones '+(a.S&&a.S.cur&&a.S.cur.actions)+')',!a.err&&a.S.cur.actions===3);tick('wound3');
/* Moves reales: máximo 2 Moves aunque tenga 3 acciones */
const mv=(S,X,y)=>{const u=S.units[X];const m0=u.minis[0];const pos=CardFx.formation(D,u,m0.x,m0.y+Geo.templateLen(1,true)*0.9,Math.PI/2);return E.apply(D,S,{t:'move',p:0,uid:X,speed:1,pos})};
a=act(1,0);let S=a.S,r1=mv(S,a.X);chk('Move 1 con Juyo: aceptado (err '+r1.error+')',!r1.error);tick('m1');
let r2=mv(r1.state,a.X);chk('Move 2 con Juyo: aceptado (err '+r2.error+')',!r2.error);tick('m2');
let r3=mv(r2.state,a.X);chk('Move 3 con Juyo (aún quedan acciones): rechazado por Juyo Mastery (err '+r3.error+')',!!r3.error&&/Juyo/.test(r3.error));tick('m3');
/* control: unidad sin Juyo no tiene ese límite → Move 3 con 3 acciones no aplica (solo 2 acciones); se comprueba que Maul sin Heridas tampoco puede 3 */
a=act(0,0);r1=mv(a.S,a.X);r2=mv(r1.state,a.X);r3=mv(r2.state,a.X);chk('Maul sin Heridas: tercer Move imposible (sin acciones) (err '+r3.error+')',!!r3.error);tick('nowound_m3');
console.log('ORÁCULO 958 (Juyo Mastery) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
