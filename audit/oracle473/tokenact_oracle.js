// ORÁCULO 473: ACCIONES DE CARTA CON X UNIDADES (Spotter, Bolster, Take Cover, Strategize) — FAQ de keywords.
//  Spotter X: hasta X unidades aliadas a Range 2 ganan 1 Aim. Bolster X: ... 1 Surge. Take Cover X: ... 1 Dodge. Strategize X: la unidad gana 1 Supresión y luego hasta X aliadas a Range 2 ganan 1 Aim y 1 Dodge.
//  T1 candidatas = aliadas a ≤12" (no enemigas, no lejanas); T2 máximo de elegidas = min(X, candidatas); T3 cada elegida gana exactamente la ficha indicada y solo ellas; T4 cuesta 1 acción; T5 Strategize: +1 Supresión a la unidad que la usa (una vez, no a las elegidas salvo que se elija a sí misma... se mide solo en el lanzador).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%23===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f,kwre)=>{const c=D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());const p=(kwre&&c.find(([u])=>(u.kw||[]).some(k=>kwre.test(k))))||c[0];return p?p[1]:-1};
const CASES=[['Luke Skywalker','Rebel','Spotter',1,'aim'],['Luke Skywalker','Rebel','Take Cover',1,'dodge'],['Ursa Wren','Rebel','Bolster',2,'surge'],['Leia Organa','Rebel','Take Cover',2,'dodge'],['General Veers','Empire','Spotter',2,'aim'],['Director Orson Krennic','Empire','Spotter',1,'aim'],['Grand Admiral Thrawn','Empire','Strategize',2,'both'],['Padme Amidala','Republic','Bolster',2,'surge'],['Clone Commander Cody','Republic','Take Cover',1,'dodge'],['Kalani','Separatist','Strategize',2,'both'],['Kraken','Separatist','Strategize',1,'both']];
const FM=f=>f;let tested=0;
function mk(ai,af,nAllies,sd){const alf=af==='Separatist'?'Separatist':af;const allyId=ui(af==='Empire'?'Stormtroopers':af==='Republic'?'Phase I Clone Troopers':af==='Separatist'?'B1 Battle Droids':'Rebel Troopers',af);
 const S=E.newGame(D,[{faction:af,units:[{id:ai}].concat(Array.from({length:nAllies+1},()=>({id:allyId}))),hand:[]},{faction:af==='Empire'?'Rebel':'Empire',units:[{id:ui(af==='Empire'?'Rebel Troopers':'Stormtroopers',af==='Empire'?'Rebel':'Empire')}],hand:[]}],sd);S.pend=[];S.adv=[null,null];
 const ids=S.players[0].units,en=S.players[1].units[0];const pl=(id,x,y)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=x+(i%2)*1.5;m.y=y+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
 pl(ids[0],10,18);const POS=[[10,24],[16,24],[10,12],[16,12]];ids.slice(1).forEach((id,i)=>i<nAllies?pl(id,POS[i][0],POS[i][1]):pl(id,40,18));pl(en,22,18);
 // ids[1..nAllies] cerca (separadas en y), el último (ids[nAllies+1]) lejos
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];ids.concat([en]).forEach(id=>{S.units[id].order={rank:'Corps',faceup:true};S.units[id].tokens.suppression=0});
 let R=E.apply(D,S,{t:'activate',p:0,uid:ids[0]});if(R.error)return null;let s=R.state,g=0;while(s.pend&&s.pend[0]&&g++<6){const q=E.apply(D,s,{t:'decide',p:0,choice:(s.pend[0].opts||['skip'])[0]});if(q.error)break;s=q.state}return {s,ids,en}}
for(const [nm,fac,act,X,tok] of CASES){const ai=ui(nm,fac,new RegExp('^'+act));if(ai<0){chk(nm+' existe',false);continue}for(let n=1;n<=4;n+=1){const c=mk(ai,fac,n,n);if(!c){chk(nm+': activar',false);continue}
 const acts0=c.s.cur.actions;const R=E.apply(D,c.s,{t:'ucard',p:0,uid:c.ids[0],name:act});if(R.error){chk(nm+' '+act+': '+R.error,false);continue}tested++;const pd=R.state.pend&&R.state.pend[0];const T=nm+' '+act+' '+X+' ('+n+' aliadas cerca): ';
 chk(T+'decisión de objetivos',!!pd&&pd.k==='units');if(!pd)continue;const near=c.ids.slice(1,n+1),far=c.ids[n+1];
 chk(T+'T1 todas las aliadas cercanas son candidatas',near.every(id=>pd.cand.includes(id)));chk(T+'T1 no la lejana',!pd.cand.includes(far));chk(T+'T1 no la enemiga',!pd.cand.includes(c.en));
 chk(T+'T2 máximo = min(X='+X+', '+pd.cand.length+')',pd.max===Math.min(X,pd.cand.length));
 const pick=pd.cand.slice(0,pd.max);const before=c.ids.concat([c.en]).map(id=>{const t=R.state.units[id].tokens;return {a:t.aim||0,d:t.dodge||0,s:t.surge||0,p:t.suppression||0}});
 const sup0=c.ids.concat([c.en]).map(id=>c.s.units[id].tokens.suppression||0);const q=E.apply(D,R.state,{t:'decide',p:0,uids:pick});if(q.error){chk(T+'elegir '+q.error,false);continue}const after=c.ids.concat([c.en]).map(id=>{const t=q.state.units[id].tokens;return {a:t.aim||0,d:t.dodge||0,s:t.surge||0,p:t.suppression||0}});
 c.ids.concat([c.en]).forEach((id,i)=>{const ch=pick.includes(id);const ea=(ch&&(tok==='aim'||tok==='both'))?1:0,ed=(ch&&(tok==='dodge'||tok==='both'))?1:0,es=(ch&&tok==='surge')?1:0;const ep=(act==='Strategize'&&i===0)?1:0;
  chk(T+'T3 '+id+(ch?' (elegida)':'')+' aim+'+ea+' dodge+'+ed+' surge+'+es+(ep?' supresión+1':''),after[i].a-before[i].a===ea&&after[i].d-before[i].d===ed&&after[i].s-before[i].s===es&&after[i].p-sup0[i]===ep)});
 chk(T+'T4 cuesta 1 acción ('+acts0+'→'+q.state.cur.actions+')',q.state.cur.actions===acts0-1)}}
chk('cobertura ('+tested+')',tested>=40);
console.log('ORÁCULO 473 (Spotter/Bolster/Take Cover/Strategize) : '+N+' comprobaciones, '+tested+' acciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (¿puede elegirse a sí misma? el motor excluye al lanzador en Spotter/Bolster/Take Cover/Strategize pero incluye a C-3PO en Master Storyteller: regla sin texto que lo resuelva; LOS por terreno; Offensive/Defensive Stance en las elegidas)');
