// ORÁCULO 1065: Frontline Commander (Rebel Officer, Doctrine): «While within Range 1 of this unit, allied Trooper units gain Dauntless» ⇒ la oferta Dauntless (Suprimida, no en Pánico, Trooper no Droide) aparece solo cerca de la portadora aliada.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const FC=D.upgrades.findIndex(u=>u.name==='Frontline Commander');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const OFF=ui('Rebel Officer');
// [etiqueta, unidad, mejora en la Officer, dist, la Officer es enemiga]
const cases=[['Rebel Troopers cerca',ui('Rebel Troopers'),[FC],3,false],['Rebel Troopers lejos (fuera de Range 1)',ui('Rebel Troopers'),[FC],9,false],['Rebel Troopers cerca, Officer sin Frontline Commander',ui('Rebel Troopers'),[],3,false],['Rebel Troopers cerca, Officer enemiga',ui('Rebel Troopers'),[FC],3,true],['Droides cerca (Droid Trooper no usa Dauntless)',ui('B1 Battle Droids'),[FC],3,false]];
for(const [lab,uid,ups,dist,enemy] of cases){const d=D.units[uid];
 for(const s0 of [0,1,2,3,4,5,6])for(const seed of [1,2]){
  const fa=d.faction==='MERCENARY'?'Mercenary':d.faction[0]+d.faction.slice(1).toLowerCase();
  const sp=[{faction:fa,units:[{id:uid}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}];
  (enemy?sp[1]:sp[0]).units.push({id:OFF,upgrades:ups});
  const S=E.newGame(D,sp,seed,{});const a=S.players[0].units[0],e=S.players[1].units[0],o=(enemy?S.players[1]:S.players[0]).units[1];
  place(S,a,10,10);place(S,e,10,60);place(S,o,10+dist+2,10);S.units[e].order={rank:'Corps',faceup:true};S.units[o].order={rank:'Commander',faceup:true};
  S.units[a].tokens.suppression=s0;
  S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:d.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
  const r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error){chk(lab+': activar '+r.error,false);continue}
  let st=r.state;{let g=0;while(st.pend&&st.pend.length&&st.pend[0].eff==='inconsp'&&g++<3){const pp=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:pp.p,choice:pp.opts[0]});if(rr.error)break;st=rr.state}}
  const u=st.units[a],s1=u.tokens.suppression;if(!st.cur)continue;
  const c=d.courage,effC=(enemy?c:Math.max(c,D.units[OFF].courage));const tro=/Trooper$/.test((d.type||'').trim()),isD=/Droid/.test(d.type||'');
  const grant=ups.length>0&&!enemy&&dist<=6;
  const exp=grant&&tro&&!isD&&s1>=c&&s1<2*effC;
  const q=(st.pend||[]).find(p=>p.eff==='dauntless');
  chk(lab+' sup '+s0+'→'+s1+': Dauntless '+(exp?'se ofrece':'no se ofrece'),!!q===exp)}}
console.log('ORÁCULO 1065 (Frontline Commander): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
