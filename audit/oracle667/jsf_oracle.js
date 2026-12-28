// ORÁCULO 667: The Jedi Shall Fall (Asajj Ventress): «gana hasta 4 fichas de Supresión antes de tirar; gana 1 Dodge por cada ficha de Supresión ganada de este modo». Esperado calculado fuera: Dodge = Supresión realmente ganada (0 si «no puede ser Suprimida»). Plantilla 666.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const JSF=D.commands.findIndex(c=>c.name==='The Jedi Shall Fall');
function run(o){const S=E.newGame(D,[{faction:'Separatist',units:[{id:200}],hand:[JSF]},{faction:'Rebel',units:[{id:47}],hand:[]}],5);
 const[a]=S.players[0].units,[t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=JSF;
 S.units[a].order={rank:'Commander',faceup:!!o.fu};if(o.cr)S.cmdRound=o.cr;
 CX.setD(D);const ev=[];let err=null,asked=0;try{CC.atkMods(D,S,a,t,{},ev,(k,opts)=>{if(k==='jsf'){asked++;return String(o.n)}return opts[0]})}catch(e){err=e.message}
 return{sup:S.units[a].tokens.suppression||0,dod:S.units[a].tokens.dodge||0,err,asked}}
const cases=[['Asajj gana 2 Supresión: 2 Dodge',{n:2},2,2],['Asajj gana 4: 4 Dodge',{n:4},4,4],['Asajj con noSupp (Orden boca arriba, Rebellions Are Built on Hope): no gana Supresión ni Dodge',{n:3,fu:1,cr:[{p:0,noSupp:true}]},0,0],['noSupp del otro jugador: sin efecto',{n:2,fu:1,cr:[{p:1,noSupp:true}]},2,2]];
for(const[nm,o,es,ed] of cases){tick('Q');const x=run(o);chk(nm+': esperado S'+es+'/D'+ed+' motor S'+x.sup+'/D'+x.dod+(x.err?' ERR '+x.err:''),!x.err&&x.sup===es&&x.dod===ed)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===4);
console.log('ORÁCULO 667 (Jedi Shall Fall): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Asajj con Coraje «-» (Tours), Vehículo, que se pregunte aunque no pueda ganar Supresión.');
