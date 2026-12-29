// ORÁCULO 876 (FAQ Outmaneuver: la unidad puede gastar Dodge para cancelar resultados crit en Aplicar Esquiva y Cobertura)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,kwAdd,face,sup,atkName,upName)=>{const did=nm(defName);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atkName||'Stormtroopers')].faction).toUpperCase()],units:[{id:nm(atkName||'Stormtroopers'),upgrades:upName?[D.upgrades.findIndex(u=>u.name===upName)]:[]}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+(global.DY||6)+i*0;m.dead=false});
 S.units[X].tokens.aim=global.AIM||0;S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face).map((f,i)=>global.NHIT&&i>=global.NHIT?'blank':f);QD=Array(40).fill(global.DF||'blank');ca=0;cd=0;
 const ch=AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;asked.push(k);let c=pd.opts&&pd.opts[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length,poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
global.DF='blank';global.DY=4;global.AIM=0;global.LS=false;global.NHIT=0;
const JK='AT-RT',UP='AT-RT Flamethrower';
const s4=run('Stormtroopers',[],'blank',0,JK,UP),s1=run('Lando Calrissian',[],'blank',0,JK,UP),b6=run('B1 Battle Droids',[],'blank',0,JK,UP);
const s4n=run('Stormtroopers',[],'blank',0,JK),s1n=run('Lando Calrissian',[],'blank',0,JK);
chk('sanidad: ataque con Spray sin error ('+(s4.err||s4.nd)+','+(s1.err||s1.nd)+')',!s4.err&&!s1.err);tick('sane');
chk('Spray: 4 miniaturas con LOS → 6 dados más que contra 1 miniatura (Flamethrower black2) ('+s4.nd+' vs '+s1.nd+')',s4.nd-s1.nd===6);tick('s4');
chk('Spray: 6 miniaturas → 10 dados más que 1 ('+b6.nd+' vs '+s1.nd+')',b6.nd-s1.nd===10);tick('b6');
chk('sin la mejora Spray el número de dados no depende del tamaño del defensor ('+s4n.nd+' = '+s1n.nd+')',!s4n.err&&!s1n.err&&s4n.nd===s1n.nd);tick('ctl');
/* LOS parcial: defensor disperso, un AT-RT del bando defensor (Ground Vehicle bloquea LOS) delante de una miniatura */
const part=(block)=>{const aid=nm('AT-RT'),did=nm('Stormtroopers'),bid=nm('AT-RT');const specs=[{faction:'Rebel',units:[{id:aid,upgrades:[D.upgrades.findIndex(u=>u.name===UP)]}],hand:[]},{faction:'Empire',units:[{id:did}].concat(block?[{id:nm('Stormtroopers')}]:[]),hand:[]}];
 const S=E.newGame(D,specs,3,{});S.format='standard';S.round=2;S.adv=[null,null];for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=26+i*4;m.y=24;m.dead=false});
 if(block){const B=S.players[1].units[1];const dd=D.units.findIndex(u=>u.name==='AT-RT'&&!u.dup_of);S.units[B].def=dd;S.units[B].minis=[{x:30,y:22,ang:Math.PI/2,wounds:0,dead:false}]}
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill('blank');QD=Array(40).fill('blank');ca=0;cd=0;const ch=AT.autoChoices(D,S,X,Z,true);const r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return {err:r.error};return {nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length}};
const po=part(false),pb=part(true);
chk('LOS parcial: sanidad sin bloqueador ('+(po.err||po.nd)+')',!po.err);tick('psane');
chk('LOS parcial: con bloqueador hay menos dados y en múltiplos de 2 (Flamethrower black2 por miniatura) ('+(pb.err||pb.nd)+' < '+po.nd+')',!pb.err&&pb.nd<po.nd&&(po.nd-pb.nd)%2===0);tick('partial');
console.log('ORÁCULO 886 (Spray) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
