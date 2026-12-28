// ORÁCULO 556: decisiones de Rasgos de arco de Tours al empezar/terminar la activación (js/tfx.js actStart/actEnd + CardFx.effects) contra D.tours.arc_effects: Greedy («al final de su Activación, con ≥1 ficha verde o Contestando una POI puede quitar hasta 1 Supresión; si no, gana 3 Supresión»), Legendary («al inicio, puede ganar 1 Aim o 1 Dodge; luego elige otra aliada a Range 2 y le quita 1 Supresión»), Brothers in Arms («al final, puede quitar 1 de sus Aim/Dodge/Surge; si lo hace, una aliada a Range 2 gana 1 de ese tipo»). Se comprueba qué decisión se ofrece (opciones y candidatas), y el efecto de cada respuesta ejecutando el handler real.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),TFX=require(J+'tfx.js'),CardFx=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||17)===0)ok=!ok;if(!ok)viol.push(m)};
const AE=D.tours.arc_effects;
chk('texto Greedy',/green tokens[\s\S]*Contesting 1 or more POIs[\s\S]*remove up to 1 Suppression[\s\S]*Otherwise, it gains 3 Suppression/.test(AE['Greedy']));
chk('texto Legendary',/gain 1 Aim or 1 Dodge[\s\S]*within Range 2[\s\S]*remove 1 Suppression/.test(AE['Legendary']));
chk('texto Brothers',/remove 1 of its Aim, Dodge, or Surge[\s\S]*within Range 2[\s\S]*1 token of that type/.test(AE['Brothers in Arms']));
chk('handlers registrados',['tfxGreedy','tfxLegend','tfxLegend2','tfxBros','tfxBros2'].every(k=>typeof CardFx.effects[k]==='function'));
const storm=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of),reb=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const ids=S=>Object.keys(S.units);const own=(S,p)=>ids(S).filter(k=>S.units[k].owner===p);
const place=(S,id,x,y)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,i)=>{m.x=x+(i%3)*1.1;m.y=y+Math.floor(i/3)*1.1;m.ang=0})};
function mk(trait,dist){const S=E.newGame(D,[{faction:'Empire',units:[{id:storm,tours:{sb:[trait],comm:[]}},{id:storm}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],9);S.terrain=[];S.round=2;S.pend=[];const[u,a]=own(S,0);place(S,u,10,10);place(S,a,10+dist,10);place(S,own(S,1)[0],10,45);S.mission=null;return{S,u,a}}
const pendOf=(S,eff)=>(S.pend||[]).filter(q=>q.eff===eff);
const run=(S,pd,ans)=>CardFx.effects[pd.eff](D,S,{},pd,ans,[]);
// Greedy
for(const [green,supp] of [[0,0],[0,2],[1,0],[1,2],[3,1]]){const{S,u}=mk('Greedy',20);S.units[u].tokens.aim=green;S.units[u].tokens.suppression=supp;TFX.actEnd(D,S,u,[]);tick('G');
 const exp=green>0&&supp>0;chk('Greedy verdes='+green+' supr='+supp+': decisión '+(exp?'ofrecida':'no ofrecida'),pendOf(S,'tfxGreedy').length===(exp?1:0));
 if(green===0)chk('Greedy sin verdes ni POI: +3 Supresión (hay '+(S.units[u].tokens.suppression-supp)+')',S.units[u].tokens.suppression-supp===3);else chk('Greedy con verdes: sin Supresión forzada',S.units[u].tokens.suppression===supp);
 if(exp){const pd=pendOf(S,'tfxGreedy')[0];if(!pd){chk('Greedy: falta la decisión',false);continue}chk('Greedy opciones remove/keep',JSON.stringify(pd.opts)==='["remove","keep"]');run(S,pd,{choice:'keep'});chk('Greedy keep: sin cambio',S.units[u].tokens.suppression===supp);run(S,pd,{choice:'remove'});chk('Greedy remove: −1',S.units[u].tokens.suppression===supp-1)}}
{const{S,u}=mk('Greedy',20);S.units[u].tokens.aim=1;S.units[u].tokens.suppression=0;const pd={eff:'tfxGreedy',p:0,data:{uid:u}};run(S,pd,{choice:'remove'});tick('G');chk('Greedy remove con 0 Supresión no baja de 0',S.units[u].tokens.suppression===0)}
// Legendary (inicio) y su 2ª decisión
for(const [dist,supp,expTgt] of [[8,2,true],[8,0,false],[16,2,false],[24,3,false]]){const{S,u,a}=mk('Legendary',dist);S.units[a].tokens.suppression=supp;TFX.actStart(D,S,u,[]);tick('Le');const pd=pendOf(S,'tfxLegend')[0];
 chk('Legendary: decisión ofrecida con opciones aim/dodge/skip',!!pd&&JSON.stringify(pd.opts)==='["aim","dodge","skip"]');if(!pd)continue;
 S.pend=[];const a0=S.units[u].tokens.aim||0,d0=S.units[u].tokens.dodge||0;run(S,pd,{choice:'aim'});chk('Legendary aim: +1 Aim, 0 Dodge',(S.units[u].tokens.aim||0)-a0===1&&(S.units[u].tokens.dodge||0)===d0);
 const p2=pendOf(S,'tfxLegend2');chk('Legendary a '+dist+'" con aliada con '+supp+' Supresión: 2ª decisión '+(expTgt?'sí':'no'),p2.length===(expTgt?1:0));
 if(expTgt){chk('Legendary: candidata = la aliada',JSON.stringify(p2[0].cand)===JSON.stringify([a]));run(S,p2[0],{uids:[a]});chk('Legendary2: −1 Supresión a la aliada',S.units[a].tokens.suppression===supp-1)}
 }
{const{S,u,a}=mk('Legendary',8);S.units[a].tokens.suppression=1;TFX.actStart(D,S,u,[]);const pd=pendOf(S,'tfxLegend')[0];S.pend=[];run(S,pd,{choice:'skip'});tick('Le');chk('Legendary skip: sin ficha',(S.units[u].tokens.aim||0)===0&&(S.units[u].tokens.dodge||0)===0);chk('Legendary skip: aún puede quitar Supresión a la aliada',pendOf(S,'tfxLegend2').length===1)}
{const{S,u}=mk('Legendary',8);S.units[u].tokens.suppression=0;TFX.actStart(D,S,u,[]);const pd=pendOf(S,'tfxLegend')[0];S.pend=[];run(S,pd,{choice:'dodge'});tick('Le');chk('Legendary dodge: +1 Dodge',(S.units[u].tokens.dodge||0)===1)}
// Brothers in Arms
for(const [dist,tok,expOffer] of [[8,{aim:1},true],[8,{},false],[16,{aim:1},false],[8,{aim:1,dodge:2,surge:1},true]]){const{S,u,a}=mk('Brothers in Arms',dist);Object.assign(S.units[u].tokens,tok);TFX.actEnd(D,S,u,[]);tick('B');const pd=pendOf(S,'tfxBros')[0];
 chk('Brothers a '+dist+'" con '+JSON.stringify(tok)+': decisión '+(expOffer?'ofrecida':'no'),!!pd===expOffer);if(!pd)continue;
 const types=Object.keys(tok).filter(k=>tok[k]>0);chk('Brothers: opciones = fichas que tiene + skip ('+pd.opts+')',JSON.stringify(pd.opts)===JSON.stringify(types.concat(['skip'])));
 S.pend=[];const t0=S.units[a].tokens[types[0]]||0,u0=S.units[u].tokens[types[0]];run(S,pd,{choice:types[0]});chk('Brothers: pierde 1 '+types[0],S.units[u].tokens[types[0]]===u0-1);const p2=pendOf(S,'tfxBros2');chk('Brothers: 2ª decisión con candidata aliada',p2.length===1&&JSON.stringify(p2[0].cand)===JSON.stringify([a]));if(p2.length){run(S,p2[0],{uids:[a]});chk('Brothers2: la aliada gana 1 '+types[0],(S.units[a].tokens[types[0]]||0)===t0+1)}
 S.pend=[];const u1=S.units[u].tokens[types[0]];run(S,pd,{choice:'skip'});chk('Brothers skip: sin cambios',S.units[u].tokens[types[0]]===u1&&pendOf(S,'tfxBros2').length===0)}
{tick('B');chk('Sin rasgo Brothers no hay decisión',(()=>{const{S:X,u:uu}=mk('Greedy',8);X.units[uu].tokens.aim=1;TFX.actEnd(D,X,uu,[]);return pendOf(X,'tfxBros').length===0})())}
for(const k of ['G','Le','B'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=3);
console.log('ORÁCULO 556 (Tours: decisiones Greedy, Legendary, Brothers in Arms al empezar/terminar la activación): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Greedy «Contestando una POI» (Mission.contestingPoi con misión real); Legendary «solo Paragon VR3»; Brothers en Vehicles; unidades con Supresión no admitida');
