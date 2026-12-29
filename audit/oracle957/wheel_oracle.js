// ORÁCULO 957: Wheel Mode (FAQ: «At the start of its Activation, a unit with the Wheel Mode keyword may change its Speed to 3 until the end of that Activation. If it does, until the end of the Round, it loses the Unconcerned keyword, gains the AI: Move and Cover 2 keywords, and cannot make attacks or flip its active Shield tokens»). Droidekas #181 (Shielded 4, Unconcerned): Activación real + ataques reales contra ella.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),A=require(J+'attack.js'),Dice=require(J+'dice.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?'hit':'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?'hit':'blank'});
const DK=181,ST=103;
const mk=()=>{const S=E.newGame(D,[{faction:'Separatist',units:[{id:DK}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});S.adv=[null,null];S.pend=[];S.objs=[];for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*4;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=60;m.ang=-Math.PI/2;m.dead=false});return {S,X,Z}};
/* 1) activación real: la opción Wheel Mode aparece y, al usarla, Velocidad 3 */
const act=(use)=>{const c=mk();const S=c.S;S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[c.X].order={rank:'Corps',faceup:true};let r=E.apply(D,S,{t:'activate',p:0,uid:c.X});let g=0,asked=false;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];let ch=pd.opts[0];if(pd.data&&pd.data.kind==='wheel'){asked=true;ch=use?'use':'skip'}r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:ch})}
 return {err:r.error,asked,S:r.state,X:c.X,Z:c.Z}};
let a=act(true);chk('Al empezar la Activación se ofrece Wheel Mode (asked '+a.asked+', err '+a.err+')',!a.err&&a.asked===true);tick('asked');
chk('Al usarlo: Wheel Mode activo, pierde Unconcerned, gana AI: Move y Cover 2',!a.err&&a.S.units[a.X].wheel===true&&!A.hasK(D,a.S.units[a.X],/^Unconcerned$/)&&A.hasK(D,a.S.units[a.X],/^AI: Move$/)&&A.hasK(D,a.S.units[a.X],/^Cover 2$/));tick('kw');
{const u=a.S.units[a.X];const spd=u.speedAdd!==undefined?D.units[DK].speed+(u.speedAdd||0):null;chk('Velocidad 3 hasta el final de la Activación (velocidad '+spd+')',spd===3);tick('speed3')}
{a.S.units[a.Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=16});const r=E.apply(D,a.S,{t:'attack',p:0,uid:a.X,target:a.Z,choices:[{mini:0,weapon:0}]});chk('Wheel Mode: no puede hacer ataques (err '+r.error+')',!!r.error&&/Wheel/.test(r.error));tick('noattack')}
{const b=act(false);b.S.units[b.Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=16});const r=E.apply(D,b.S,{t:'attack',p:0,uid:b.X,target:b.Z,choices:[{mini:0,weapon:0}]});chk('Control sin Wheel Mode: el ataque sí es posible (err '+r.error+')',!r.error);tick('ctlatk')}
a=act(false);chk('Sin usar Wheel Mode: conserva Unconcerned y Velocidad normal (wheel '+a.S.units[a.X].wheel+')',!a.err&&!a.S.units[a.X].wheel&&A.hasK(D,a.S.units[a.X],/^Unconcerned$/));tick('skip');
/* 2) defendiendo: sin Wheel el Escudo cancela impactos; con Wheel no */
const def=(wheel)=>{const c=mk();const S=c.S;const X=c.X,Z=c.Z;/* atacante Stormtroopers (jugador 1) contra Droidekas */const ST_U=S.players[1].units[0];S.units[ST_U].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=14;m.ang=-Math.PI/2});S.units[X].minis.forEach((m,i)=>{m.x=30+i*4;m.y=10;m.ang=Math.PI/2});if(wheel)S.units[X].wheel=true;
 S.phase='activation';S.sub='acting';S.turn=1;S.units[ST_U].order={rank:'Corps',faceup:true};S.cur={uid:ST_U,actions:2,done:[],suppressed:false,needRally:false};
 let r=E.apply(D,S,{t:'attack',p:1,uid:ST_U,target:X,choices:[{mini:0,weapon:1},{mini:1,weapon:1}]});let g=0,AE=(r.events||[]).slice();while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<30){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]});AE=AE.concat(r.events||[])}
 if(r.error)return {err:r.error};const B=r.state.units[X];const cv=AE.filter(e=>e&&e.t==='cover');return {err:null,w:B.minis.reduce((s,m)=>s+(m.dead?D.units[DK].w:(m.wounds||0)),0),sh:B.sh,cv:cv.length?cv[cv.length-1].cover:'(sin evento)'}};
let d=def(false);chk('Droidekas sin Wheel Mode: 2 Hits cancelados por Escudo (heridas '+d.w+', fichas '+d.sh+', err '+d.err+')',!d.err&&d.w===0&&d.sh===2);tick('shield');
chk('Droidekas sin Wheel (Unconcerned): sin Cobertura (obtenido '+d.cv+')',d.cv==='(sin evento)');tick('unc');
d=def(true);chk('Wheel Mode activo: no voltea Escudos → 2 heridas y fichas intactas (heridas '+d.w+', fichas '+d.sh+', err '+d.err+')',!d.err&&d.w===2&&(d.sh===undefined||d.sh===4));tick('noshield');
chk('Wheel Mode: pierde Unconcerned y gana Cover 2 → Cobertura pesada (obtenido '+d.cv+')',d.cv==='heavy');tick('cover2');
console.log('ORÁCULO 957 (Wheel Mode) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
