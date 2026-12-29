// ORÁCULO 823 (efectos exactos de acciones propias de mejoras: Heridas, fichas, agotamiento, una vez por activación)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const AT=require(J+'attack.js'),Army=require(J+'army.js');
const F=n=>n[0]+n.slice(1).toLowerCase();
const hostFor=(ui)=>{for(let i=0;i<D.units.length;i++){const u=D.units[i];if(!u||u.old||!u.nmini)continue;const r=Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]});if(!r.errors.some(e=>/no permitida|retirada|ranura|restric/i.test(e)))return i}return -1};
const harm=(U)=>U.minis.reduce((s,m)=>s+(m.dead?Math.max(1,m.wounds||0):(m.wounds||0)),0);
const tk=(U,k)=>U.tokens[k]||0;
const UPN=n=>D.upgrades.find(x=>x.name===n&&!x.retired).i;
// [mejora, objetivo: 'foe'|'ally', máx objetivos, esperado por objetivo]
const RNG={'Force Choke':1,'Jedi Mind Trick':2,'Force Guidance':2,'Governor Pryce':2,'Whipcord Launcher':1,'Sliced Comms':2};
const CASES=[
 ['Force Choke','foe',1,(a,b)=>harm(b)-harm(a)===1,'1 Herida'],
 ['Jedi Mind Trick','foe',1,(a,b)=>tk(b,'suppression')-tk(a,'suppression')===2,'+2 Supresión'],
 ['Force Guidance','ally',2,(a,b)=>tk(b,'surge')-tk(a,'surge')===1,'+1 Surge a cada uno'],
 ['Governor Pryce','ally',1,(a,b)=>tk(b,'aim')-tk(a,'aim')===1&&tk(b,'suppression')-tk(a,'suppression')===1,'+1 Aim y +1 Supresión'],
 ['Whipcord Launcher','foe',1,(a,b)=>tk(b,'immobilize')-tk(a,'immobilize')===2&&tk(b,'suppression')-tk(a,'suppression')===2,'+2 Immobilize y +2 Supresión'],
 ['Sliced Comms','foe',1,(a,b)=>tk(b,'suppression')-tk(a,'suppression')===2,'+2 Supresión']];
for(const [nm,kind,mx,okf,desc] of CASES){const ui=UPN(nm),id=hostFor(ui);if(id<0){tick('sinhost');continue}
 const fac=D.units[id].faction;const FF=fac==='EMPIRE'?'Rebel':'Empire';const corps=f=>D.units.findIndex(u=>u.faction===f&&u.type.trim()==='Trooper'&&u.rank==='Corps'&&u.nmini>=3);
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[ui]},{id:corps(fac)},{id:corps(fac)},{id:corps(fac)}],hand:[]},{faction:FF,units:[{id:corps(FF.toUpperCase())},{id:corps(FF.toUpperCase())},{id:corps(FF.toUpperCase())}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const q in S.units){const u=S.units[q];u.deployed=true;u.activated=false;u.minis.forEach(m=>{m.dead=false;m.ang=Math.PI/2;m.wounds=0})}
 const [uid,a1,a2,a3]=S.players[0].units,[en,en2,en3]=S.players[1].units;const pl=(q,x,y)=>S.units[q].minis.forEach((m,i)=>{m.x=x+i*1.15;m.y=y});pl(uid,20,20);pl(a1,20,26);pl(a2,26,22);pl(en,20,25.4);pl(a3,26,26);pl(en2,20,29.5);pl(en3,20,36);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};S.units[uid].order={rank:'Commander',faceup:true};
 const aName=E.ucardActions(D,S,uid).find(x=>x.name===nm||x.name.startsWith(nm.split(' ')[0]));if(!aName){tick('noact');chk(nm+': acción disponible en el harness',false);continue}
 const r=E.apply(D,S,{t:'ucard',p:0,uid,name:aName.name});if(r.error){chk(nm+': ucard sin error ('+r.error+')',false);continue}
 tick('fx');const pd=r.state.pend&&r.state.pend[0];const cand=pd&&pd.cand||[];
 const want=kind==='foe'?[en]:[a1,a2].slice(0,mx);
 chk(nm+': objetivo a ~9" (entre Range 1 y 2) '+(RNG[nm]===2&&kind==='foe'?'SÍ':'NO')+' es candidato',kind==='ally'?true:(cand.includes(en2)===(RNG[nm]===2)));
 chk(nm+': objetivo a ~16" (fuera de Range 2) no es candidato',!cand.includes(en3));
 if(kind==='ally')chk(nm+': 3 aliados cercanos pero máx '+mx+' elegibles',pd.max===mx&&cand.length>=3);
 chk(nm+': candidatos incluyen '+want.length+' objetivo(s) válidos ('+cand.length+')',want.every(w=>cand.includes(w)));
 chk(nm+': máximo de objetivos '+mx+' (max='+(pd&&pd.max)+')',pd&&pd.max>=Math.min(mx,cand.length)&&pd.max<=mx);
 const before={};want.forEach(w=>before[w]=JSON.parse(JSON.stringify(r.state.units[w])));
 let r2=E.apply(D,r.state,{t:'decide',p:0,uids:want});if(r2.error){chk(nm+': decide sin error ('+r2.error+')',false);continue}
 let g=0;while(r2.state.pend&&r2.state.pend[0]&&r2.state.pend[0].eff==='woundPick'&&g++<5){tick('woundPick');r2=E.apply(D,r2.state,{t:'decide',p:r2.state.pend[0].p,choice:r2.state.pend[0].opts[0]});if(r2.error)break}
 for(const w of want)chk(nm+' → '+desc+' sobre '+D.units[r2.state.units[w].def].name,okf(before[w],r2.state.units[w]));
 const Uu=r2.state.units[uid];
 chk(nm+': acción libre (no gasta acciones)',r2.state.cur.actions===2);
 chk(nm+': no repetible en la misma activación (agotada/gastada)',(()=>{const r3=E.apply(D,JSON.parse(JSON.stringify(r2.state)),{t:'ucard',p:0,uid,name:aName.name});return !!r3.error||!(r3.state.pend&&r3.state.pend.length)})())}
chk('cobertura efectos',(cnt.fx||0)>=4);
console.log('ORÁCULO 823 (efectos de acciones de mejoras):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v))
