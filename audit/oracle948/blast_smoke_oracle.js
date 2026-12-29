// ORÁCULO 948: Blast (FAQ: «A defending unit cannot use light or heavy Cover … against an Attack Pool that contains the Blast keyword») e Immune: Blast (el defensor sí usa Cobertura) y Smoke (+1 Cobertura por ficha cercana). Ataques reales con terreno de área.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?'hit':'blank'});Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const ST=103,YODA=137,T47=19,CMD=1;
const W={103:1,137:1,19:0,1:1};
const go=(atk,afac,def,dfac,cover,dy,smoke)=>{const S=E.newGame(D,[{faction:afac,units:[{id:atk}],hand:[]},{faction:dfac,units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false});
 S.terrain=cover?[{id:'a',poly:[[20,10+dy-2],[50,10+dy-2],[50,10+dy+3],[20,10+dy+3]],h:0,type:'area',cover:cover,blocks:false}]:[];if(smoke)S.smoke=[{x:30,y:10+dy,r:0.5}];
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:[{mini:0,weapon:W[atk]}]});let g=0,AE=(r.events||[]).slice();while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<40){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]});AE=AE.concat(r.events||[])}
 if(r.error)return {err:r.error};const ev=AE.filter(e=>e&&e.t==='cover');return {err:null,cv:ev.length?ev[ev.length-1].cover:'(sin evento)',up:AE.some(e=>e&&e.up==='Smoke')}};
const T=(m,a,exp)=>{chk(m+' (obtenido '+a.cv+', err '+a.err+')',!a.err&&a.cv===exp)};
let a;
a=go(ST,'Empire',ST,'Empire','heavy',4);T('control sin Blast, terreno pesado: Cobertura pesada',a,'heavy');tick('ctl');
a=go(YODA,'Republic',ST,'Empire','heavy',8);T('Blast (Yoda Force Wave) contra terreno pesado: sin evento de Cobertura',a,'(sin evento)');tick('blastHeavy');
a=go(YODA,'Republic',ST,'Empire','light',8);T('Blast contra terreno ligero: sin Cobertura',a,'(sin evento)');tick('blastLight');
a=go(YODA,'Republic',ST,'Empire',null,8);T('Blast sin terreno: sin evento',a,'(sin evento)');tick('blastNone');
a=go(YODA,'Republic',T47,'Rebel',null,8);T('Immune: Blast (T-47, Cover 1): el defensor sí usa Cobertura → ligera por Cover 1',a,'light');tick('immune');
a=go(ST,'Empire',ST,'Empire',null,4,true);T('Smoke junto al defensor (sin terreno): Cobertura ligera (+1)',a,'light');tick('smoke');chk('Smoke: evento upfx Smoke emitido',a.up===true);tick('smokeEv');
a=go(ST,'Empire',ST,'Empire','light',4,true);T('Smoke + terreno ligero: pesada',a,'heavy');tick('smokeLight');
a=go(ST,'Empire',ST,'Empire','heavy',4,true);T('Smoke + terreno pesado: sigue pesada (máx. 2)',a,'heavy');tick('smokeHeavy');
a=go(CMD,'Rebel',ST,'Empire','light',4,true);T('Sharpshooter 1 contra ligera + Smoke (2 antes de reducir): ligera',a,'light');tick('smokeSS');
a=go(YODA,'Republic',ST,'Empire',null,8,true);T('Blast con Smoke: sin Cobertura',a,'(sin evento)');tick('blastSmoke');
a=go(ST,'Empire',ST,'Empire',null,11,true);T('Smoke solo junto al defensor (atacante a >6 de la ficha): Cobertura ligera',a,'light');tick('smokeDefOnly');
console.log('ORÁCULO 948 (Blast, Immune: Blast y Smoke frente a Cobertura) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
