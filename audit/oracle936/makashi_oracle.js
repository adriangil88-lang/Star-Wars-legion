// ORÁCULO 936: Makashi Mastery (FAQ): «When this unit makes a Melee attack, during the Form Attack Pool step, it may choose one of its Attack Pools that contains a Melee weapon. If it does, reduce the Pierce X value of this Attack Pool by 1. The defender cannot use the Immune: Melee Pierce, Immune: Pierce, and/or Impervious keywords against this Attack Pool.» Ataques reales con dados forzados: Conde Dooku #165 y Shaak Ti #152 (Pierce 2 melé; Dooku además Force Lightning Pierce 1 a distancia) contra Yoda #137 (Immune: Pierce), Kallus #104 (Immune: Melee Pierce), Axe Woves #154 (Impervious) y Stormtroopers #103 (control). Se lee atkSum.pierce.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk')return {color:c,face:'hit'};return {color:c,face:'blank'}};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const DO=165,SH=152,YO=137,KA=104,AX=154,ST=103;
const go=(atk,def,fac,w,melee,ans)=>{const S=E.newGame(D,[{faction:atk===DO||atk===SH?(atk===DO?'Separatist':'Republic'):'Empire',units:[{id:atk}],hand:[]},{faction:fac,units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];const dy=melee?1:4;S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:[{mini:0,weapon:w}]});let g=0,asked=0;const evs=(r.events||[]).slice();
 while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<30){const pd=r.state.pend[0];let c=pd.opts&&pd.opts[0];if(pd.opts&&pd.opts.includes('yes')&&pd.opts.includes('no')&&/Makashi/.test(JSON.stringify(pd))){asked++;c=ans}r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c});(r.events||[]).forEach(e=>evs.push(e))}
 if(r.error)return {err:r.error};const sum=evs.filter(e=>e.t==='atkSum').pop();return {p:sum&&sum.pierce,asked,err:null}};
const T=[['Yoda (Immune: Pierce)',YO,'Republic',0],['Kallus (Immune: Melee Pierce)',KA,'Empire',0],['Axe Woves (Impervious)',AX,'Republic',1],['Stormtroopers (control)',ST,'Empire',2]];
for(const A of [[DO,'Dooku'],[SH,'Shaak Ti']]){
 for(const [n,id,fac,noP] of T){
  const y=go(A[0],id,fac,0,true,'yes'),no=go(A[0],id,fac,0,true,'no');
  chk(A[1]+' con Makashi vs '+n+': Pierce efectivo 1 (Pierce 2−1, sin inmunidades) (p '+y.p+', err '+y.err+')',!y.err&&y.asked===1&&y.p===1);tick('yes');
  chk(A[1]+' sin Makashi vs '+n+': Pierce efectivo '+noP+' (p '+no.p+')',!no.err&&no.asked===1&&no.p===noP);tick('no');
 }}
/* Makashi solo en melé: Force Lightning (a distancia, Pierce 1) no pregunta */
for(const [n,id,fac,exp] of [['Yoda',YO,'Republic',0],['Kallus (solo Immune: Melee Pierce)',KA,'Empire',1],['Axe Woves',AX,'Republic',0],['Stormtroopers',ST,'Empire',1]]){const r=go(DO,id,fac,1,false,'yes');chk('Dooku Force Lightning (a distancia) vs '+n+': no hay decisión Makashi y Pierce '+exp+' (asked '+r.asked+', p '+r.p+', err '+r.err+')',!r.err&&r.asked===0&&r.p===exp);tick('ranged')}
console.log('ORÁCULO 936 (Makashi Mastery) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
