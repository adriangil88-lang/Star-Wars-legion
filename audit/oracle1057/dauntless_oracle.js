// ORÁCULO 1057: Dauntless (rulebook): «After a non-Droid Trooper unit with the Dauntless keyword Rallies and is Suppressed but not Panicked, at the start of its Make Actions step, it may gain 1 Suppression token to make a free Move action.» Se oferece solo con (Trooper no Droide) + Dauntless + Supresión ≥ Coraje y < 2×Coraje tras el Rally; no con Droid, sin Dauntless, sin Suprimida, en Pánico o con Coraje «-». Al aceptar: +1 Supresión y Move gratuito de la Velocidad de la unidad.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const subj=[['Rebel Troopers',true],['Rebel Troopers',false],['Stormtroopers',true],['B1 Battle Droids',true],['Droidekas',true],['Black Sun Enforcers',false],['Rebel Pathfinders',false]];
const setup=(nm,dau,s0,seed,dash)=>{const d=D.units[ui(nm)];const S=E.newGame(D,[{faction:d.faction==='MERCENARY'?'Mercenary':d.faction[0]+d.faction.slice(1).toLowerCase(),units:[{id:ui(nm)}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],seed,{});
 const [a]=S.players[0].units,[e]=S.players[1].units;place(S,a,10,10);place(S,e,10,60);S.units[e].order={rank:'Corps',faceup:true};
 if(dau)S.units[a].kwAdd=(S.units[a].kwAdd||[]).concat(['Dauntless']);S.units[a].tokens.suppression=s0;if(dash)S.units[a].courDash=true;
 S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:d.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
 const r=E.apply(D,S,{t:'activate',p:0,uid:a});return {r,a,d}};
for(const [nm,dau] of subj){const d0=D.units[ui(nm)];const c=d0.courage;const hasD=(d0.kw||[]).includes('Dauntless');
 for(const dash of [false,true])for(const s0 of [0,1,2,3,4,5,6])for(const seed of [1,2]){
  const {r,a,d}=setup(nm,dau,s0,seed,dash);if(r.error){chk(nm+': activar '+r.error,false);continue}
  let st=r.state;{let g=0;while(st.pend&&st.pend.length&&st.pend[0].eff==='inconsp'&&g++<3){const pp=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:pp.p,choice:pp.opts[0]});if(rr.error)break;st=rr.state}} /* Inconspicuous (Rally elegible): se resuelve primero y el paso Make Actions viene después */
  const u=st.units[a],s1=u.tokens.suppression,cur=st.cur;if(!cur)continue;
  const eff=dash?null:c;const isD=/Droid/.test(d.type||'');const tro=/Trooper$/.test((d.type||'').trim());
  const has=dau||hasD;
  const exp=has&&tro&&!isD&&eff!==null&&s1>=eff&&s1<2*eff;
  const q=(st.pend||[]).find(p=>p.eff==='dauntless');
  chk(nm+(dau?' +Dauntless':'')+' (Coraje '+eff+') sup '+s0+'→'+s1+': Dauntless '+(exp?'se ofrece':'no se ofrece'),!!q===exp);
  if(exp&&q){const sBefore=u.tokens.suppression;const r2=E.apply(D,st,{t:'decide',p:0,choice:'use'});
   if(r2.error){chk(nm+': aceptar Dauntless '+r2.error,false)}else{const s2=r2.state;chk(nm+': Dauntless acepta ⇒ +1 Supresión',s2.units[a].tokens.suppression===sBefore+1);
    const mv=(s2.pend||[]).find(p=>p.eff==='cmdMove');chk(nm+': Dauntless acepta ⇒ Move gratuito (Velocidad '+d.speed+')',!!mv&&mv.data.speed===d.speed)}}}}
console.log('ORÁCULO 1057 (Dauntless): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
