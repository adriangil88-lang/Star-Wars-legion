// ORÁCULO 1071: Compel por tipo/Afiliación: C-3PO «Compel: Ewok Trooper» ⇒ solo Trooper no Droide de Afiliación Bright Tree (Ewok); Poggle «Compel: Corps Separatist Trooper» (rango + Facción); Compel sin especificar (Krennic/Gar Saxon) ⇒ cualquier Trooper no Droide aliado. Glosario p.«COMPEL: RANK/UNIT TYPE».
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=(nm,r,f)=>D.units.findIndex(u=>u.name===nm&&!u.dup_of&&(!r||u.rank===r)&&(!f||u.faction===f));
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const FAC={EMPIRE:'Empire',REPUBLIC:'Republic',REBEL:'Rebel',SEPARATIST:'Separatist'};
// [fuente, rango, facción fuente, unidad receptora, rango receptor, ¿debe ofrecerse?]
const cases=[['C-3PO','Commander','REBEL','Ewok Skirmishers','Corps',true],['C-3PO','Commander','REBEL','Ewok Slingers','Special Forces',true],['C-3PO','Commander','REBEL','Wicket','Commander',true],['C-3PO','Commander','REBEL','Rebel Troopers','Corps',false],['C-3PO','Commander','REBEL','Wookiee Warriors','Special Forces',false],
 ['Poggle the Lesser','Commander','SEPARATIST','B1 Battle Droids','Corps',false],['Poggle the Lesser','Commander','SEPARATIST','Geonosian Warriors','Corps',true],['Poggle the Lesser','Commander','SEPARATIST','Sun Fac','Operative',false],['Darth Vader','Commander','EMPIRE','Stormtroopers','Corps',true],['Darth Vader','Commander','EMPIRE','Imperial Death Troopers','Special Forces',false],['Director Orson Krennic','Commander','EMPIRE','Stormtroopers','Corps',true],['Director Orson Krennic','Commander','EMPIRE','Imperial Death Troopers','Special Forces',true]];
for(const [src,sr,sf,tgt,tr,want] of cases){const si=ui(src,sr,sf);const ti=D.units.findIndex(u=>u.name===tgt&&!u.dup_of&&u.rank===tr&&u.faction===sf);if(si<0||ti<0){chk(src+'→'+tgt+': unidades encontradas',false);continue}
 const td=D.units[ti],fac=FAC[sf];
 for(const s0 of [1,2,3])for(const seed of [1,2]){
  const S=E.newGame(D,[{faction:fac,units:[{id:ti},{id:si}],hand:[]},{faction:fac==='Empire'?'Rebel':'Empire',units:[{id:ui('Stormtroopers',null,'EMPIRE')}],hand:[]}],seed,{});
  const [t,c]=S.players[0].units,[e]=S.players[1].units;place(S,t,10,10);place(S,c,16,10);place(S,e,10,70);S.units[e].order={rank:'Corps',faceup:true};
  S.units[t].tokens.suppression=s0;S.phase='activation';S.turn=0;S.sub='choose';S.units[t].order={rank:td.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
  const r=E.apply(D,S,{t:'activate',p:0,uid:t});if(r.error){chk(src+'→'+tgt+': activar '+r.error,false);continue}
  let st=r.state;{let g=0;while(st.pend&&st.pend.length&&st.pend[0].eff==='inconsp'&&g++<3){const pp=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:pp.p,choice:pp.opts[0]});if(rr.error)break;st=rr.state}}
  if(!st.cur)continue;const s1=st.units[t].tokens.suppression,cr=td.courage;const sd=D.units[si];
  const cc=typeof sd.courage==='number'?Math.max(cr,sd.courage):Infinity;
  const supNP=typeof cr==='number'&&s1>=cr&&s1<2*cc;
  const exp=want&&supNP&&!/Droid/.test(td.type)&&/Trooper$/.test(td.type.trim());
  const q=(st.pend||[]).find(p=>p.eff==='compel');
  chk(src+' → '+tgt+' ('+tr+') sup '+s0+'→'+s1+': Compel '+(exp?'se ofrece':'no se ofrece'),!!q===exp)}}
console.log('ORÁCULO 1071 (Compel por tipo/Afiliación): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
