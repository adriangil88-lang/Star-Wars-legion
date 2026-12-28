// ORÁCULO 682: Wookiee Life Debt (PERMANENT): si hay una miniatura Chewbacca aliada en el campo, Han & Chewie o un Leia Organa / Luke Skywalker aliado a Range 1 de Han & Chewie PUEDEN ganar 1 Supresión cada vez que son objetivo de un ataque (Declare Defender); si lo hacen, tienen ARMOR 1 y Han & Chewie GUARDIAN 2 hasta resolver el ataque. CC.wldAsk(D,S,atk,def,ev,ask).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CC=require(J+'cardcmd.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const CI=n=>D.commands.findIndex(c=>c.name===n);
function setup(o){const mine=o.units||[54,33,22,42,47];const S=E.newGame(D,[{faction:'Rebel',units:mine.map(id=>({id})),hand:[CI('Wookiee Life Debt')]},{faction:'Empire',units:[{id:103}],hand:[]}],5);
 for(const id of Object.keys(S.units))S.units[id].deployed=true;if(o.noPlay!==true)S.players[0].played=CI('Wookiee Life Debt');S.round=1;
 const[h,ch,lk,le,tr]=S.players[0].units;const at=S.players[1].units[0];
 const pos={h:[30,30],ch:[34,30],lk:[30+(o.dl||4),30],le:[30+(o.dle||4),33],tr:[30,45]};
 [['h',h],['ch',ch],['lk',lk],['le',le],['tr',tr]].forEach(([k,id])=>{if(!id)return;S.units[id].minis.forEach((m,i)=>{m.x=pos[k][0];m.y=pos[k][1]+i*1.5;m.ang=0})});
 S.units[at].minis.forEach((m,i)=>{m.x=30;m.y=60+i*1.5;m.ang=0});return{S,h,ch,lk,le,tr,at}}
function run(S,at,def,ans){CX.setD(D);const ev=[];let asked=0,err=null;try{CC.wldAsk(D,S,at,def,ev,(k,o)=>{asked++;return ans})}catch(e){err=e.message}return{asked,err}}
const sp=(S,id)=>S.units[id].tokens.suppression||0,kw=(S,id)=>(S.units[id].kwTmp||[]).join();
{tick('Q');const{S,h,at}=setup({});const r=run(S,at,h,'use');chk('Han&Chewie objetivo: pregunta, +1 Supresión, Armor 1, sin Guardian propio: '+JSON.stringify(r)+' '+sp(S,h)+' '+kw(S,h),!r.err&&r.asked===1&&sp(S,h)===1&&kw(S,h)==='Armor 1')}
{tick('Q');const{S,h,lk,at}=setup({});const r=run(S,at,lk,'use');chk('Luke a Range 1 de Han&Chewie: +1 Supresión, Armor 1; Han&Chewie Guardian 2: '+sp(S,lk)+' '+kw(S,lk)+' | '+kw(S,h),!r.err&&r.asked===1&&sp(S,lk)===1&&kw(S,lk)==='Armor 1'&&kw(S,h)==='Guardian 2'&&sp(S,h)===0)}
{tick('Q');const{S,h,le,at}=setup({});const r=run(S,at,le,'use');chk('Leia a Range 1: igual: '+sp(S,le)+' '+kw(S,le)+' | '+kw(S,h),!r.err&&r.asked===1&&sp(S,le)===1&&kw(S,le)==='Armor 1'&&kw(S,h)==='Guardian 2')}
{tick('Q');const{S,h,lk,at}=setup({dl:12});const r=run(S,at,lk,'use');chk('Luke a ~12" de Han&Chewie (fuera de Range 1): sin pregunta ni efecto: '+JSON.stringify(r)+' '+sp(S,lk),!r.err&&r.asked===0&&sp(S,lk)===0&&kw(S,h)==='')}
{tick('Q');const{S,h,tr,at}=setup({});const r=run(S,at,tr,'use');chk('Otra unidad (Rebel Troopers): sin pregunta: '+JSON.stringify(r),!r.err&&r.asked===0&&sp(S,tr)===0)}
{tick('Q');const{S,h,at}=setup({units:[54,22,42,47,47]});const r=run(S,at,h,'use');chk('Sin Chewbacca en el campo: sin pregunta: '+JSON.stringify(r)+' '+sp(S,h),!r.err&&r.asked===0&&sp(S,h)===0)}
{tick('Q');const{S,h,at}=setup({});const r=run(S,at,h,'no');chk('Responde «no»: sin Supresión ni Armor: '+sp(S,h)+' '+kw(S,h),!r.err&&r.asked===1&&sp(S,h)===0&&kw(S,h)==='')}
{tick('Q');const{S,h,at}=setup({noPlay:true});const r=run(S,at,h,'use');chk('Carta no jugada ni permanente: sin pregunta: '+JSON.stringify(r),!r.err&&r.asked===0&&sp(S,h)===0)}
{tick('Q');const{S,h,lk,at}=setup({});const r=run(S,at,lk,'use');const ev=[];CX.setD(D);CC.wldClean&&CC.wldClean(S);chk('Tras resolver (wldClean si está exportado) los temporales se limpian o siguen hasta el fin: '+kw(S,lk)+'|'+kw(S,h),!CC.wldClean||(kw(S,lk)===''&&kw(S,h)===''))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===9);
console.log('ORÁCULO 682 (Wookiee Life Debt): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: limpieza real de Armor/Guardian tras el ataque (wldClean no exportado), Chewbacca como mejora, Han&Chewie con Courage «-», Armor 1 en la tirada de defensa, Guardian 2 efectivo.');
