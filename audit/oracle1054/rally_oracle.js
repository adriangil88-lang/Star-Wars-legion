// ORÁCULO 1054: Rally + Supresión + Pánico al activar (rulebook p.23): tras el Rally (se observa la Supresión resultante), si la unidad empieza Make Actions con Supresión ≥ 2×Coraje está en Pánico (0 acciones, sin acciones libres); si ≥ Coraje (y no Pánico) hace 1 acción menos; si no, 2 acciones. El Rally nunca quita más fichas de las que hay ni sube la Supresión; con 0 fichas no hay cambio. Coraje «-» (courDash) ⇒ nunca Suprimida ni en Pánico.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const subj=['Rebel Troopers','Stormtroopers','Clone Trooper Infantry','Rebel Commandos','Wookiee Warriors'].filter(x=>ui(x)>=0);
for(const nm of subj){const d=D.units[ui(nm)];const c=d.courage;
 for(const dash of [false,true])for(const s0 of [0,1,2,3,4,5,6])for(const seed of [1,2,3]){
  const S=E.newGame(D,[{faction:d.faction[0]+d.faction.slice(1).toLowerCase(),units:[{id:ui(nm)}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],seed,{});
  const [a]=S.players[0].units,[e]=S.players[1].units;place(S,a,10,10);place(S,e,10,60);
  S.units[a].tokens.suppression=s0;if(dash)S.units[a].courDash=true;
  S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:d.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
  const r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error){chk(nm+': activar '+r.error,false);continue}
  let st=r.state;let g=0;while(st.pend&&st.pend.length&&g++<5){const p=st.pend[0];const o=(p.opts&&p.opts.includes('skip'))?'skip':null;if(!o)break;const rr=E.apply(D,st,{t:'choose',p:p.p,choice:o});if(rr.error)break;st=rr.state}
  const u=st.units[a],s1=u.tokens.suppression,cur=st.cur;
  chk(nm+' sup '+s0+': el Rally no sube ni deja negativa la Supresión',s1<=s0&&s1>=0);
  if(!cur){continue}
  const eff=dash?null:c;
  const exp=eff===null?2:(s1>=2*eff?0:(s1>=eff?1:2));
  chk(nm+' (Coraje '+eff+(dash?', courDash':'')+') sup '+s0+'→'+s1+': acciones '+exp+(exp===0?' (Pánico)':''),cur.actions===exp);
  chk(nm+' sup '+s0+'→'+s1+': flag Pánico',!!cur.panicked===(eff!==null&&s1>=2*eff))}}
{let removed=0,tot=0;for(let seed=1;seed<=20;seed++){const nm='Rebel Troopers',d=D.units[ui(nm)];const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(nm)}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],seed,{});const [a]=S.players[0].units,[e]=S.players[1].units;place(S,a,10,10);place(S,e,10,60);S.units[a].tokens.suppression=4;
 S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:d.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;const r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error)continue;tot++;removed+=4-r.state.units[a].tokens.suppression}
 chk('Rally con 4 fichas: en 20 semillas quita fichas (dados blancos: 2/6 de éxito por dado)',removed>0&&removed<4*tot);chk('Rally: media de fichas quitadas ≈ 4×(2/6)',Math.abs(removed/tot-4/3)<0.7)}
console.log('ORÁCULO 1054 (Rally / Suprimida / Pánico al activar): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
