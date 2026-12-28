// ORÁCULO 668: Insolence?! We are Pirates! — «si Hondo Ohnaka no está Suprimido ni en Pánico, puede ganar 1 Supresión durante Roll Attack Dice; si lo hace, la unidad Pirata gana SURGE: HIT». Suprimido = fichas >= Coraje propio (carta + Tours + bono). Esperado calculado fuera del motor. Plantilla 667.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const INS=D.commands.findIndex(c=>/^Insolence/.test(c.name));
function run(o){const h0={id:21};if(o.cour)h0.tours={cour:o.cour,kw:[],comm:[],res:0,wt:0};
 const S=E.newGame(D,[{faction:'Rebel',units:[h0,{id:6}],hand:[INS]},{faction:'Empire',units:[{id:103}],hand:[]}],5);
 const[h,a]=S.players[0].units,[t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=INS;
 S.units[h].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[a].minis.forEach((m,i)=>{m.x=33;m.y=36+i*1.5;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=45;m.y=34+i*1.5;m.ang=Math.PI});
 S.units[h].tokens.suppression=o.sup||0;if(o.cb)S.units[h].cbonus=o.cb;
 CX.setD(D);const ev=[];let err=null,asked=0,res;try{res=CC.atkMods(D,S,a,t,{},ev,(k,opts)=>{if(k==='insolence'){asked++;return 'use'}return opts[0]})}catch(e){err=e.message}
 return{sup:S.units[h].tokens.suppression||0,sur:res&&res.aSur||res&&res.surge||null,asked,err,res}}
if(process.env.DBG)console.log(JSON.stringify(run({})));
const cases=[['Hondo sin Supresión: gana 1 y la unidad gana Surge: Hit',{},1,true],['Hondo con 1 Supresión y Coraje 1: está Suprimido → no puede',{sup:1},1,false],['Hondo con Coraje 1+1 (Tours) y 1 Supresión: NO está Suprimido → puede (gana 2.ª)',{sup:1,cour:1},2,true],['Hondo con bono de Coraje +1 y 1 Supresión: no Suprimido → puede',{sup:1,cb:1},2,true],['Hondo con Coraje 1+1 (Tours) y 2 Supresión: Suprimido → no puede',{sup:2,cour:1},2,false]];
for(const[nm,o,es,esur] of cases){tick('Q');const x=run(o);chk(nm+': esperado S'+es+' surge '+esur+' motor S'+x.sup+' surge '+x.sur+(x.err?' ERR '+x.err:''),!x.err&&x.sup===es&&(!!x.sur)===esur)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===5);
console.log('ORÁCULO 668 (Insolence): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Pánico de Hondo (implica Suprimido), Hondo como atacante, alcance medido entre peanas (12"), LOS.');
