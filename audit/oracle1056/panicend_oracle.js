// ORÁCULO 1056: Rally + Supresión + Pánico al activar (rulebook p.23): tras el Rally (se observa la Supresión resultante), si la unidad empieza Make Actions con Supresión ≥ 2×Coraje está en Pánico (0 acciones, sin acciones libres); si ≥ Coraje (y no Pánico) hace 1 acción menos; si no, 2 acciones. El Rally nunca quita más fichas de las que hay ni sube la Supresión; con 0 fichas no hay cambio. Coraje «-» (courDash) ⇒ nunca Suprimida ni en Pánico.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const subj=['Rebel Troopers','Stormtroopers','Clone Trooper Infantry','B1 Battle Droids','Droidekas'].filter(x=>ui(x)>=0);
for(const nm of subj){const d=D.units[ui(nm)];const c=d.courage;
 for(const cb of [0,1])for(const s0 of [0,1,2,3,4,5,6,8])for(const seed of [1,2,3]){
  const S=E.newGame(D,[{faction:d.faction[0]+d.faction.slice(1).toLowerCase(),units:[{id:ui(nm)}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],seed,{});
  const [a]=S.players[0].units,[e]=S.players[1].units;place(S,a,10,10);place(S,e,10,60);S.units[e].order={rank:'Corps',faceup:true};
  S.units[a].tokens.suppression=s0;S.units[a].cbonus=cb;
  S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:d.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
  const r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error){chk(nm+': activar '+r.error,false);continue}
  let st=r.state;let g=0;while(st.pend&&st.pend.length&&g++<5){const p=st.pend[0];if(!(p.opts&&p.opts.includes('skip')))break;const rr=E.apply(D,st,{t:'choose',p:p.p,choice:'skip'});if(rr.error)break;st=rr.state}
  if(!st.cur||st.sub!=='acting')continue;
  const sA=st.units[a].tokens.suppression,pan=!!st.cur.panicked;
  const r2=E.apply(D,st,{t:'endActivation',p:0});if(r2.error){chk(nm+': endActivation '+r2.error,false);continue}
  const sB=r2.state.units[a].tokens.suppression;
  const exp=pan?Math.max(0,sA-(c+cb)):sA;
  chk(nm+' (Coraje '+c+', cbonus '+cb+') '+(pan?'EN Pánico':'sin Pánico')+' sup '+sA+' → fin de activación: '+exp,sB===exp)}}
console.log('ORÁCULO 1056 (fin de activación en Pánico: quita Supresión = Coraje): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
