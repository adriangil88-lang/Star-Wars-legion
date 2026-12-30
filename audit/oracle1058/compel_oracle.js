// ORÁCULO 1058: Compel: Rank/Type (rulebook): «After another allied non-Droid Trooper unit of the matching Rank or unit type, if specified, within 2 of an allied unit with the Compel keyword Rallies and is Suppressed but not Panicked, at the start of its Make Actions step, it may gain 1 Suppression token to make a free Move action.» Dauntless no se ve afectada por Compel. Se comprueba con Darth Vader (Compel: Corps Trooper), Krennic (Compel sin especificar) y Mace Windu.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=(nm,r)=>D.units.findIndex(u=>u.name===nm&&!u.dup_of&&(!r||u.rank===r));
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const FAC={EMPIRE:'Empire',REPUBLIC:'Republic',REBEL:'Rebel',SEPARATIST:'Separatist'};
// [fuente, rango fuente, unidad receptora, ¿debe aplicar?]
const cases=[['Darth Vader','Stormtroopers',true],['Darth Vader','Death Troopers',false],['Darth Vader','Imperial Special Forces',false],['Director Orson Krennic','Stormtroopers',true],['Director Orson Krennic','Death Troopers',true],['Mace Windu','Clone Trooper Infantry',true],['Mace Windu','Clone Trooper Marksmen',false],['Poggle the Lesser','B1 Battle Droids',false],['Poggle the Lesser','Geonosian Warriors',true]].filter(c=>ui(c[0])>=0&&ui(c[1])>=0);
for(const [src,tgt,type] of cases){const sd=D.units[ui(src,'Commander')],td=D.units[ui(tgt)];
 const fac=FAC[td.faction];if(!fac)continue;
 for(const [lab,dist,mod] of [['a Range 1',6,null],['a Range 2 justo',14,null],['lejos 24 (Range 4)',24,null],['lejos',40,null],['fuente derrotada',6,'def'],['receptor con Dauntless',6,'dau']])for(const s0 of [0,1,2,3,4])for(const seed of [1,2]){
  const S=E.newGame(D,[{faction:fac,units:[{id:ui(tgt)},{id:ui(src,'Commander')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],seed,{});
  const [t,c]=S.players[0].units,[e]=S.players[1].units;place(S,t,10,10);place(S,c,10+dist,10);place(S,e,10,70);S.units[e].order={rank:'Corps',faceup:true};
  if(mod==='def')S.units[c].defeated=true;if(mod==='dau')S.units[t].kwAdd=['Dauntless'];
  S.units[t].tokens.suppression=s0;S.phase='activation';S.turn=0;S.sub='choose';S.units[t].order={rank:td.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
  const r=E.apply(D,S,{t:'activate',p:0,uid:t});if(r.error){chk(src+'→'+tgt+': activar '+r.error,false);continue}
  let st=r.state;{let g=0;while(st.pend&&st.pend.length&&st.pend[0].eff==='inconsp'&&g++<3){const pp=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:pp.p,choice:pp.opts[0]});if(rr.error)break;st=rr.state}}
  if(!st.cur)continue;const s1=st.units[t].tokens.suppression,cr=td.courage;
  const cc=(!mod||mod==='dau')&&dist<=18?(typeof sd.courage==='number'?Math.max(cr,sd.courage):Infinity):cr; /* el Commander aliado a Range 3 aporta su Coraje al comprobar Pánico (nulo ⇒ nunca) */
  const supNP=typeof cr==='number'&&s1>=cr&&s1<2*cc;
  const near=!mod&&dist<=14.5;
  const spec=((sd.kw||[]).find(k=>/^Compel/.test(k))||'').replace(/^Compel:?\s*/,'').toLowerCase();const rankOK=!spec||spec.startsWith(td.rank.toLowerCase()+' ');
  const exp=rankOK&&supNP&&near&&!/Droid/.test(td.type)&&/Trooper$/.test(td.type.trim())&&td.faction===sd.faction;
  const q=(st.pend||[]).find(p=>p.eff==='compel');if(process.env.DBG&&!!q!==exp)console.log(JSON.stringify((st.pend||[]).map(p=>p.eff)),st.cur.actions,st.cur.panicked);
  chk(src+' → '+tgt+' ('+lab+') sup '+s0+'→'+s1+': Compel '+(exp?'se ofrece':'no se ofrece'),!!q===exp);
  if(exp&&q){const r2=E.apply(D,st,{t:'decide',p:0,choice:'use'});if(r2.error)chk(src+': aceptar Compel '+r2.error,false);else{chk(src+': Compel acepta ⇒ +1 Supresión',r2.state.units[t].tokens.suppression===s1+1);chk(src+': Compel acepta ⇒ Move gratuito',(r2.state.pend||[]).some(p=>p.eff==='cmdMove'&&p.data.speed===td.speed))}}}}
console.log('ORÁCULO 1058 (Compel): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
