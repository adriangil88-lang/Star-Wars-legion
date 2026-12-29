// ORÁCULO 949: Overwhelm (FAQ: «if it spends at least 1 Aim token during the Reroll Dice step, the defending unit gains 1 Suppression token during the Assign Suppression Token to Defender step») y Scatter (FAQ: «When a unit attacks a small based Trooper unit with an Attack Pool that has the Scatter keyword, after the attack is resolved, it may place any of the non-unit leader miniatures in the defending unit in Cohesion»). Ataques reales: la reserva sale en Blank y el Aim relanza a Hit.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let FIRST='blank',RE='hit';Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?FIRST:'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?RE:'blank'});
const ST=103,GUE=43,DOOKU=165,YODA=137,AAT=179,SAV=185,WEAP={43:1,103:1,165:1,137:1,185:1};
const go=(atk,afac,def,dfac,aim,dy,w,wDef)=>{const S=E.newGame(D,[{faction:afac,units:[{id:atk}],hand:[]},{faction:dfac,units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false;if(wDef!==undefined)m.wounds=wDef});
 S.units[X].tokens.aim=aim;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:[{mini:0,weapon:w===undefined?WEAP[atk]:w}]});let g=0,AE=(r.events||[]).slice();while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<40){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]});AE=AE.concat(r.events||[])}
 if(r.error)return {err:r.error};const B=r.state.units[Z];return {err:null,sup:B.tokens.suppression||0,aim:r.state.units[X].tokens.aim||0,scat:AE.some(e=>e&&e.t==='scatterOk'),def:!!B.defeated}};
let a;
FIRST='blank';RE='hit';
a=go(GUE,'Rebel',ST,'Empire',1,4);chk('Overwhelm con Aim gastado en el relanzamiento: 1 + 1 = 2 Supresión (sup '+a.sup+', aim '+a.aim+', err '+a.err+')',!a.err&&a.aim===0&&a.sup===2);tick('ow_aim');
a=go(GUE,'Rebel',ST,'Empire',0,4);chk('Overwhelm sin Aim: no hay Hit en la tirada (Blank) → 0 Supresión (sup '+a.sup+')',!a.err&&a.sup===0);tick('ow_noaim');
a=go(ST,'Empire',ST,'Empire',1,4);chk('Control sin Overwhelm con Aim gastado: 1 Supresión (sup '+a.sup+', aim '+a.aim+')',!a.err&&a.aim===0&&a.sup===1);tick('ctl');
FIRST='hit';RE='hit';
a=go(GUE,'Rebel',ST,'Empire',0,4);chk('Overwhelm sin Aim con Hit directo: solo 1 Supresión (sup '+a.sup+')',!a.err&&a.sup===1);tick('ow_hit_noaim');
a=go(GUE,'Rebel',ST,'Empire',1,4);chk('Overwhelm con Aim disponible pero Hit directo: Aim no gastado → 1 Supresión (sup '+a.sup+', aim '+a.aim+')',!a.err&&((a.aim===1&&a.sup===1)||(a.aim===0&&a.sup===2)));tick('ow_hit_aim');
FIRST='blank';RE='hit';
a=go(DOOKU,'Separatist',ST,'Empire',1,4);chk('Scatter (Dooku Force Lightning) contra tropa de peana pequeña: scatterOk (err '+a.err+')',!a.err&&a.scat===true);tick('scat_ok');
a=go(DOOKU,'Separatist',YODA,'Republic',1,4);chk('Scatter contra unidad de 1 miniatura: sin scatterOk',!a.err&&a.scat===false);tick('scat_single');
a=go(SAV,'Separatist',ST,'Empire',1,4);chk('Scatter (Savage Opress) contra peana pequeña: scatterOk',!a.err&&a.scat===true);tick('scat_sav');
a=go(DOOKU,'Separatist',AAT,'Separatist',1,4);chk('Scatter contra Vehículo: sin scatterOk (err '+a.err+')',!a.err&&a.scat===false);tick('scat_veh');
a=go(DOOKU,'Separatist',181,'Separatist',1,4);chk('Scatter contra Trooper de peana mediana (Droidekas, 2 minis): sin scatterOk (err '+a.err+')',!a.err&&a.scat===false);tick('scat_medium');
a=go(ST,'Empire',ST,'Empire',1,4);chk('Arma sin Scatter: sin scatterOk',!a.err&&a.scat===false);tick('scat_none');
console.log('ORÁCULO 949 (Overwhelm y Scatter) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
