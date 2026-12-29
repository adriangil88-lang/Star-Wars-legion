// ORÁCULO 958: Juyo Mastery (FAQ: «While a unit with the Juyo Mastery keyword has 1 or more Wound tokens, it can make 1 additional action during its Make Actions step. A unit with Juyo Mastery may only make 2 Move actions during its Activation, including free actions.»). Maul #180: Activación real con/sin Heridas, Suppressed, y Moves reales hasta el límite.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(id,fac,vd)=>{const S=E.newGame(D,[{faction:fac,units:[{id}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],3,{});S.adv=[null,null];S.pend=[];S.objs=[];for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach(m=>{m.x=30;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=80;m.ang=-Math.PI/2;m.dead=false});
 if(vd)S.units[X].tokens.vdmg=1;S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};return {S,X}};
/* Vehicle Damage — GANANCIA (Resiliency): Vehículo con Resilience R y Heridas ≥ R tras resolver el efecto → gana 1 ficha de Vehicle Damage; solo 1 a la vez y solo 1 vez por partida; sin Resilience («-») nunca. */
const wnd=(S,X,n)=>{let left=n;for(const m of S.units[X].minis){const k=Math.min(left,(D.units[S.units[X].def].w||1));m.wounds=k;left-=k}};
const trig=(id,fac,wounds,pre)=>{const c=mk(id,fac,0);if(pre)pre(c);wnd(c.S,c.X,wounds);const r=E.apply(D,c.S,{t:'activate',p:0,uid:c.X});if(r.error)return null;let st=r.state,g=0;while(st.pend&&st.pend.length&&g++<20){const pd=st.pend[0];const q=E.apply(D,st,{t:'decide',p:pd.p,choice:pd.opts[0]});if(q.error)break;st=q.state}return st.units[c.X]};
const cases=[[25,'Rebel',4],[179,'Separatist',6],[67,'Empire',6]];
for(const [id,fac,res] of cases){
 let u=trig(id,fac,res-1);if(u){chk('#'+id+' con Heridas '+(res-1)+' < Resilience '+res+': sin ficha (vdmg '+u.tokens.vdmg+')',!u.tokens.vdmg);tick('below')}
 u=trig(id,fac,res);if(u){chk('#'+id+' con Heridas '+res+' = Resilience '+res+': gana la ficha (vdmg '+u.tokens.vdmg+')',u.tokens.vdmg===1);tick('eq')}
 u=trig(id,fac,res+1);if(u){chk('#'+id+' con Heridas '+(res+1)+' > Resilience: solo 1 ficha (vdmg '+u.tokens.vdmg+')',u.tokens.vdmg===1);tick('above')}
 u=trig(id,fac,res,c=>{c.S.units[c.X].vdmgDone=true});if(u){chk('#'+id+' que ya ganó la ficha antes (retirada): no la gana otra vez en la partida (vdmg '+u.tokens.vdmg+')',!u.tokens.vdmg);tick('once')}}
let u=trig(166,'Separatist',3);if(u){chk('#166 sin Resilience («-»): nunca gana ficha aunque tenga Heridas (vdmg '+u.tokens.vdmg+')',!u.tokens.vdmg);tick('nores')}
u=trig(103,'Empire',0);
console.log('ORÁCULO 963 (Vehicle Damage: ganancia) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
