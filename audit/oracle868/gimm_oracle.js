// ORÁCULO 868 (FAQ Immune: Pierce / Immune: Melee Pierce: «mientras una unidad usa Guardian X, el atacante no puede usar Pierce X para cancelar bloqueos de los dados de Guardian»)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const place=(S,uid,x,y)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false;m.ang=Math.PI/2});
// atacante (id, ranged o melee), defensor (id), guardián (id): cuenta decisiones gpierce y guard
const run=(aId,dId,gId,melee,N)=>{let gp=0,gu=0,att=0;for(let sd=1;sd<=N;sd++){
 const fa=FAC[D.units[aId].faction],fd=FAC[D.units[dId].faction];
 const S=E.newGame(D,[{faction:fd,units:[{id:dId},{id:gId}],hand:[]},{faction:fa,units:[{id:aId}],hand:[]}],sd,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id in S.units)S.units[id].deployed=true;
 const [Z,G]=S.players[0].units,X=S.players[1].units[0];place(S,Z,30,20);place(S,G,32,21.5);place(S,X,30,melee?21.6:36);
 S.phase='activation';S.sub='acting';S.turn=1;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length)continue;let r=E.apply(D,S,{t:'attack',p:1,uid:X,target:Z,choices:ch});if(r.error)continue;att++;
 let S2=r.state,g=0;while(S2.pend&&S2.pend.length&&g++<16){const pd=S2.pend[0];const o=pd.opts||[],kd=(pd.data&&pd.data.kind)||'';let c=o[0];if(/^gpierce/.test(kd)){gp++;c=o[0]}else if(/^guard/.test(kd)){gu++}r=E.apply(D,S2,{t:'decide',p:pd.p,choice:c});if(r.error)break;S2=r.state||S2}}
 return {gp,gu,att}};
const nm=(n,r)=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&(!r||u.rank===r));
const jyn=58,clone=D.units.findIndex(u=>u.name==='Clone Trooper Infantry'),obi=158,storm=nm('Stormtroopers'),royal=242,magna=188,b1=D.units.findIndex(u=>u.name==='B1 Battle Droids'&&!u.dup_of);
const a=run(jyn,clone,obi,false,70),b=run(jyn,storm,royal,false,70),c=run(jyn,b1,magna,false,70);
chk('Guardián con Immune: Pierce (Obi-Wan): el atacante a distancia NO puede usar Pierce sobre sus dados ('+a.gp+' decisiones; Guardian usado '+a.gu+')',a.gu>0&&a.gp===0);tick('immP');
chk('control: Guardián sin inmunidad (Royal Guards) SÍ permite Pierce ('+b.gp+'; Guardian '+b.gu+')',b.gu>0&&b.gp>0);tick('ctl');
chk('Immune: Melee Pierce solo vale en melee: MagnaGuard vs ataque a DISTANCIA permite Pierce ('+c.gp+'; Guardian '+c.gu+')',c.gu>0&&c.gp>0);tick('melOnlyRanged');
const vader=74;const d=run(vader,b1,magna,true,70),e=run(vader,b1,nm('Imperial Royal Guards')||royal,true,70);
if(d.gu>0||e.gu>0){chk('Immune: Melee Pierce: en melee MagnaGuard-Guardian impide Pierce ('+d.gp+'; Guardian '+d.gu+')',d.gp===0);tick('melee');chk('control melee sin inmunidad ('+e.gp+')',e.gu===0||e.gp>0);tick('melCtl')}
console.log('ORÁCULO 868 (Guardian + Immune: Pierce) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
