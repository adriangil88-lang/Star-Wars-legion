// ORÁCULO 866 (FAQ Soresu Mastery: «cuando usa Guardian X puede gastar 1 Dodge antes de convertir surges; si lo hace relanza todos sus dados antes de convertir»)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=(n,i)=>{const L=D.units.map((u,k)=>[u,k]).filter(([u])=>u.name===n&&!u.dup_of);return L[i||0][1]};
const place=(S,uid,x,y)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false;m.ang=Math.PI/2});
// mode: 'reroll' | 'no'; guardian: nombre unidad guardián; dodge: nº fichas de Dodge del guardián
const run=(guardId,mode,dodge,N)=>{let fp='',used=0,asked=0,dodgeLeft=0,att=0,rer=0;for(let sd=1;sd<=N;sd++){
 const S=E.newGame(D,[{faction:'Republic',units:[{id:nm('Clone Trooper Infantry')},{id:guardId}],hand:[]},{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]}],sd,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id in S.units)S.units[id].deployed=true;
 const [Z,G]=S.players[0].units,X=S.players[1].units[0];place(S,Z,30,20);place(S,G,32,22);place(S,X,30,36);S.units[G].tokens.dodge=dodge;
 S.phase='activation';S.sub='acting';S.turn=1;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length)continue;let r=E.apply(D,S,{t:'attack',p:1,uid:X,target:Z,choices:ch});if(r.error)continue;att++;
 let S2=r.state,g=0;while(S2.pend&&S2.pend.length&&g++<14){const pd=S2.pend[0];const o=pd.opts||[],kd=(pd.data&&pd.data.kind)||'';let c=o[0];if(/^soresuG/.test(kd)){asked++;c=mode}else if(/^guard/.test(kd)){used++}r=E.apply(D,S2,{t:"decide",p:pd.p,choice:c});if(process.env.DBG&&sd<2)console.log(kd,c,r.error,r.state&&r.state.units[G].tokens.dodge,S2.units[G].tokens.dodge);if(r.error)break;S2=r.state||S2}
 if(process.env.DBG&&sd<4)console.log("dodge",S2.units[G].tokens.dodge,S2.units[G].tokens.suppression,asked,used);fp+=JSON.stringify(S2.units[G].minis.map(m=>m.wounds||0))+S2.units[Z].minis.map(m=>m.wounds||0).join('')+(S2.units[G].tokens.suppression||0);dodgeLeft+=(S2.units[G].tokens.dodge||0)}
 return {fp,used,asked,rer,dodgeLeft,att}};
const obi=nm('Obi-Wan Kenobi',0);const ob=D.units.map((u,i)=>[u,i]).filter(([u])=>u.name==='Obi-Wan Kenobi'&&!u.dup_of&&/Soresu/.test(JSON.stringify(u.kw)))[0][1];
const a=run(ob,'reroll',1,80),b=run(ob,'no',1,80),c=run(ob,'reroll',0,80),d=run(nm('Imperial Royal Guards'),'reroll',1,80);
chk('Obi-Wan (Soresu+Guardian) con 1 Dodge: se ofrece la decisión ('+a.asked+') y se usa Guardian ('+a.used+')',a.asked>0&&a.used>0);tick('ask');
chk('eligiendo relanzar: se gasta el Dodge (quedan '+a.dodgeLeft+' de '+a.att+')',a.asked>0&&a.dodgeLeft===a.att-a.asked);tick('do');
chk('eligiendo NO relanzar: no hay relanzados ni se gasta Dodge (quedan '+b.dodgeLeft+')',b.dodgeLeft===b.att);tick('no');
chk('sin fichas de Dodge: no se ofrece la decisión ('+c.asked+')',c.asked===0&&c.used>0);tick('nodg');
chk('guardián sin Soresu (Royal Guards): no se ofrece ('+d.asked+')',d.asked===0);tick('nosor');
chk('relanzar cambia la tirada de Guardian: resultados distintos con y sin relanzado',a.fp!==b.fp);tick('fp');
console.log('ORÁCULO 866 (Soresu + Guardian) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
