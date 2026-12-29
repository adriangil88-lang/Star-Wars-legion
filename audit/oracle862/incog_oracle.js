// ORÁCULO 862 (FAQ Incognito: «al inicio de la Activación puede elegir perder Incognito»; no atacable fuera de Range 1; pierde al atacar/defender)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&(n!=='Rebel Commandos'||(u.kw||[]).includes('Incognito')));
const place=(S,uid,x,y)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false});
const mkG=(a,ex)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:nm(a)},{id:nm('Rebel Troopers')}],hand:[]},{faction:'Empire',units:[{id:nm('Stormtroopers')}],hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const id of Object.keys(S.units))S.units[id].deployed=true;const [X,Y]=S.players[0].units,Z=S.players[1].units[0];place(S,X,20,20);place(S,Y,40,20);place(S,Z,20,20+(ex||14));S.units[Z].order={rank:'Corps',faceup:true};return {S,X,Y,Z}};
const act=(S,uid)=>{S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[uid].order={rank:'Corps',faceup:true};let r=E.apply(D,S,{t:'activate',p:0,uid});let g=0;while(r&&r.state&&r.state.pend&&r.state.pend.length&&g++<6){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[0]})}return r};
const elig=(S,Z,X)=>{const po=AT.poolOptions(D,S,Z,X,true);return !!(po&&po.ok!==false&&!po.reason)};
{const {S,X,Z}=mkG('Rebel Commandos',14);
 chk('enemigo a 14" NO puede atacar a la unidad con Incognito',!elig(S,Z,X));tick('pre');
 const r=act(S,X);const S1=r.state||S;chk('activación ok',!r.error);
 const r2=E.apply(D,S1,{t:'loseIncog',p:0,uid:X});chk('loseIncog al inicio: aceptado',!r2.error);tick('lose');
 const S2=r2.state||S1;chk('incogLost=true',S2.units[X].incogLost===true);
 chk('tras perderlo el enemigo a 14" puede atacarla',elig(S2,Z,X));tick('post');
 const r3=E.apply(D,S2,{t:'loseIncog',p:0,uid:X});chk('no se puede perder dos veces',!!r3.error);tick('twice')}
{const {S,X}=mkG('Rebel Commandos',14);const r=act(S,X);const S1=r.state||S;
 const m=E.apply(D,S1,{t:'aim',p:0,uid:X});chk('aim ok',!m.error);
 const r2=E.apply(D,m.state||S1,{t:'loseIncog',p:0,uid:X});chk('tras una acción ya no puede perderlo voluntariamente',!!r2.error);tick('late')}
{const {S,Y}=mkG('Rebel Commandos',14);const r=act(S,Y);const S1=r.state||S;
 const r2=E.apply(D,S1,{t:'loseIncog',p:0,uid:Y});chk('unidad sin Incognito: rechazado',!!r2.error);tick('noinc')}
{const {S,X,Y}=mkG('Rebel Commandos',14);const r=act(S,Y);const S1=r.state||S;
 const r2=E.apply(D,S1,{t:'loseIncog',p:0,uid:X});chk('no es su activación: rechazado',!!r2.error);tick('other')}
{const {S,X,Z}=mkG('Rebel Commandos',14);S.units[X].incogLost=false;const r=act(S,X);const S1=r.state||S;
 const a=E.apply(D,S1,{t:'loseIncog',p:1,uid:X});chk('otro jugador no puede',!!a.error);tick('owner')}
console.log('ORÁCULO 862 (Incognito voluntario) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
