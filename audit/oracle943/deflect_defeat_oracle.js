// ORÁCULO 943: Deflect derrota al atacante (FAQ: «If the Deflect keyword causes the attacking unit to be defeated, the attack continues, and the defender can still suffer Wounds.»): «an allied Trooper unit within 1 and in LOS of a unit with Guardian X defends against a Ranged attack, it may cancel up to X hits in Modify Attack Dice. For each hit canceled, the Guardian unit rolls 1 defense die. After converting surges, gains 1 Suppression, then suffers 1 Wound for each Blank. A unit cannot use Guardian X if it has Suppression ≥ Courage... Deflect+Guardian: before converting Surge, the attacker suffers 1 Wound if at least 1 of the dice rolled with Guardian X rolled a Surge. Soresu: with Guardian X may spend 1 Dodge before converting surges and reroll all its defense dice (once).» Obi-Wan #158 (Guardian 3, Deflect, Soresu, valentía 3) protege a Phase I Clone Troopers #244; atacan Stormtroopers #103 (4 impactos a distancia). Dados de defensa por llamada: tirada del Guardian primero, luego la del defensor.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let GS=[],ci=0,POOLS=[];Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?'hit':'blank'});Dice.rollPool=(r,k,cs)=>{if(k==='atk'){ci=0;POOLS=[];return cs.map(c=>({color:c,face:'hit'}))}const f=GS[ci]||'blank';ci++;POOLS.push(cs.length);return cs.map((c,i)=>({color:c,face:Array.isArray(f)?(f[i]||'blank'):f}))};


const IV=64,SH=152;
const mk=(wAtk)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:IV}],hand:[]},{faction:'Republic',units:[{id:SH}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false;m.wounds=wAtk});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=14;m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Z}};
const run=(c)=>{let r=E.apply(D,c.S,{t:'attack',p:0,uid:c.X,target:c.Z,choices:[{mini:0,weapon:2}]});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<60){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)return {err:r.error};const s=r.state;const B=s.units[c.Z],A=s.units[c.X];return {err:null,defA:!!A.defeated,wb:B.minis.filter(m=>m.dead).length+B.minis.filter(m=>!m.dead).reduce((t,m)=>t+(m.wounds||0),0)}};
const W=D.units[IV].w;
GS=[['surge','blank','blank','blank','blank']];let c=mk(W-1),r=run(c);
chk('Deflect derrota a Iden (1 Herida restante): queda derrotado (err '+r.err+', derrotado '+r.defA+')',!r.err&&r.defA===true);tick('defeated');
chk('el ataque continúa y el defensor aún sufre Heridas: 5 impactos − 1 Surge→Block = 4 (wb '+r.wb+')',!r.err&&r.wb===4);tick('continues');
c=mk(0);r=run(c);chk('control: Iden con toda su vida no es derrotado por Deflect y el defensor sufre lo mismo (derrotado '+r.defA+', wb '+r.wb+')',!r.err&&r.defA===false&&r.wb===4);tick('ctl');
GS=[['blank','blank','blank','blank','blank']];c=mk(W-1);r=run(c);chk('sin Surge no hay Deflect: Iden con 1 Herida restante sigue vivo y el defensor sufre 5 (derrotado '+r.defA+', wb '+r.wb+')',!r.err&&r.defA===false&&r.wb===5);tick('noSurge');
console.log('ORÁCULO 943 (Deflect derrota al atacante) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
