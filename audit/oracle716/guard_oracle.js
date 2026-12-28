// ORÁCULO 716 (Guardian X: guardians() — rango 1, LOS, Guardian del defensor, tipo Trooper, Supresión, melee, calificadores, bando)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UI=n=>D.units.findIndex(u=>u.name===n);
const T=(nm,got,exp)=>{tick('Q');chk(nm+': '+JSON.stringify(got)+' != '+JSON.stringify(exp),JSON.stringify(got)===JSON.stringify(exp))};
// setup: lado 0 (facción f0) unidades u0 [{id,x,y}], defensor = u0[0]; lado 1 enemigo opcional
function G(f0,ids,pos,o){o=o||{};const S=E.newGame(D,[{faction:f0,units:ids.map(id=>({id})),hand:[]},{faction:o.f1||'Empire',units:[{id:103}],hand:[]}]);
 for(const id of Object.keys(S.units))S.units[id].deployed=true;
 const us=S.players[0].units;us.forEach((id,k)=>S.units[id].minis.forEach((m,j)=>{m.x=pos[k][0]+j*1.2;m.y=pos[k][1];m.ang=0}));
 S.units[S.players[1].units[0]].minis.forEach(m=>{m.x=90;m.y=90});S.round=3;if(o.fn)o.fn(S,us);
 const r=At.guardians(D,S,us[0],{melee:!!o.melee,band:0,W:{terrain:o.ter||[],pieces:[]}},!!o.melee);return {n:r.length,ids:r.map(g=>us.indexOf(g.id)),x:r.map(g=>g.x)}}
const RT=47,CH=33,RG=242,MG=188,CHc=155,OB=158;
const B1=UI('B1 Battle Droids'),CLONE=UI('Clone Trooper Infantry');
// --- Rebel: Chewbacca Guardian 3
let r=G('Rebel',[RT,CH],[[10,10],[14,10]]);T('Guardian 3 a Range 1 protege',[r.ids,r.x],[[1],[3]]);
r=G('Rebel',[RT,CH],[[10,10],[40,10]]);T('Guardian lejos (>Range 1): no',r.n,0);
r=G('Rebel',[RT,CH],[[10,10],[14,10]],{fn:(S,us)=>{S.units[us[1]].defeated=true}});T('Guardian derrotado: no',r.n,0);
r=G('Rebel',[RT,CH],[[10,10],[14,10]],{fn:(S,us)=>{S.units[us[1]].deployed=false}});T('Guardian sin desplegar: no',r.n,0);
r=G('Rebel',[CH,CH],[[10,10],[14,10]]);T('Defensor con Guardian (propio X): el Guardian no puede proteger',r.n,0);
r=G('Rebel',[RT,CH,RT],[[10,10],[14,10],[18,11]]);T('Un Guardian: la tercera unidad no Guardian no cuenta',r.ids,[1]);
r=G('Rebel',[RT,CH,CH],[[10,10],[14,10],[10,14]]);T('Dos Guardians a Range 1: ambos',[r.n,r.ids],[2,[1,2]]);
r=G('Rebel',[RT,CH],[[10,10],[14,10]],{melee:true});T('Melee sin guardMelee: no',r.n,0);
r=G('Rebel',[RT,CH],[[10,10],[14,10]],{melee:true,fn:(S,us)=>{S.units[us[1]].guardMelee=S.round}});T('Melee con guardMelee de esta ronda: sí',r.n,1);
r=G('Rebel',[RT,CH],[[10,10],[14,10]],{melee:true,fn:(S,us)=>{S.units[us[1]].guardMelee=S.round-1}});T('Melee con guardMelee de otra ronda: no',r.n,0);
// Supresión >= Coraje
r=G('Empire',[103,RG],[[10,10],[14,10]],{f1:'Rebel'});T('Royal Guard Guardian 2 protege tropa',r.x,[2]);
for(const [su,cb,exp] of [[9,0,0],[2,0,0],[1,0,1],[2,1,1],[3,1,0]]){r=G('Empire',[103,RG],[[10,10],[14,10]],{f1:'Rebel',fn:(S,us)=>{S.units[us[1]].cbonus=cb;S.units[us[1]].tokens.suppression=su}});T('Coraje 2 con Supresión '+su+' y cbonus '+cb,r.n,exp)}
r=G('Empire',[103,RG],[[10,10],[14,10]],{f1:'Rebel',fn:(S,us)=>{S.units[us[1]].tokens.suppression=0}});T('Guardian sin Supresión protege',r.n,1);
// calificadores
r=G('Separatist',[B1,MG],[[10,10],[14,10]]);T('Guardian 2: Separatist unit protege Separatist',r.x,[2]);
r=G('Republic',[CLONE,MG],[[10,10],[14,10]]);T('Guardian 2: Separatist unit no protege Republic',r.n,0);
r=G('Republic',[CLONE,CHc],[[10,10],[14,10]]);T('Guardian 2: Commander unit no protege a Corps',r.n,0);
r=G('Republic',[117,CHc],[[10,10],[14,10]]);T('Guardian 2: Commander unit protege a Commander (Mace Windu)',r.x,[2]);
r=G('Republic',[CLONE,OB],[[10,10],[14,10]]);T('Obi-Wan Guardian 3 sin calificador protege a Corps',r.x,[3]);
r=G('Rebel',[RT,CH],[[10,10],[21.5,10]]);T('Guardian a gap >6 (x=21.5): no',r.n,0);
r=G('Rebel',[RT,CH],[[10,10],[20,10]]);T('Guardian a gap ≤6 (x=20): sí',r.n,1);
r=G('Rebel',[RT,CH],[[10,10],[20,10]],{ter:[{id:'W',poly:[[16,0],[17,0],[17,30],[16,30]],h:6,type:'wall',mv:'blocked'}]});T('Control sin muro a x=20: sí',G('Rebel',[RT,CH],[[10,10],[20,10]]).n,1);T('LOS bloqueada por muro entre Guardian y defensor: no',r.n,0);
r=G('Rebel',[RT,CH],[[10,10],[14,10]],{fn:(S,us)=>{S.units[us[1]].tours={comm:['Compromised']}}});T('Guardian Compromised: no',r.n,0);
r=G('Rebel',[RT,CH],[[10,10],[14,10]],{fn:(S,us)=>{S.units[us[1]].tours={comm:['Otra']}}});T('Guardian con otro efecto de Tours: sí',r.n,1);
// vehículo/no Trooper
{const V=UI('AT-RT');r=G('Rebel',[V>=0?V:148,CH],[[10,10],[14,10]]);T('Defensor no Trooper: no hay Guardians',r.n,0)}
// enemigo no cuenta
r=G('Rebel',[RT],[[10,10]],{fn:(S,us)=>{const e=S.players[1].units[0];S.units[e].minis.forEach(m=>{m.x=13;m.y=10});S.units[e].kwAdd=['Guardian 2']}});T('Guardian enemigo no protege',r.n,0);
chk('cobertura '+JSON.stringify(cnt),cnt.Q===30);
console.log('ORÁCULO 716 (Guardian X: rango, defensor, tipo, melee, Supresión, calificadores): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,12).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Divine Influence, Guardian de Clan Wren (armyAff), resolución del Guardian (ctGar/cancelar impactos), Guardian en unidades de varias minis (gap por mini)');
