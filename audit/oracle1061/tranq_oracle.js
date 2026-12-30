// ORÁCULO 1061: Tranquility (Force, Light Side): «After another allied unit within Range 2 of this unit Rallies, but before its Make Actions step, you may exhaust this card. If you do, roll a number of white defense dice equal to this unit's Courage. For each block and surge result rolled, this unit and the allied unit remove 1 Suppression token. When you would exhaust this card, you may instead expend it. If you do, roll red defense dice instead of white.» Anfitrión: Ahsoka Tano (Coraje 3).
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),AT=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);const HOST=46,TQ=D.upgrades.findIndex(u=>u.name==='Tranquility');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const run=(seed,o)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:HOST,upgrades:[TQ]}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],seed,{});
 const [a,h]=S.players[0].units,[e]=S.players[1].units;place(S,a,10,10);place(S,h,10+(o.dist||8),10);place(S,e,10,70);S.units[e].order={rank:'Corps',faceup:true};
 S.units[a].tokens.suppression=o.sa??6;S.units[h].tokens.suppression=o.sh??6;
 S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:'Corps',faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
 if(o.pre)o.pre(S,h);return {r:E.apply(D,S,{t:'activate',p:0,uid:a}),a,h}};
const find=st=>(st.pend||[]).find(p=>p.eff==='tranq');
// ofertas
for(const [lab,o,exp] of [['host a Range 1',{dist:8},true],['host a Range 2 justo',{dist:14},true],['host a Range 4',{dist:26},false],['host lejos',{dist:40},false],['sin Supresión en ninguna',{sa:0,sh:0},false],['carta agotada',{pre:(S,h)=>{AT.upExhaust(S.units[h],'Tranquility',false)}},false]]){
 let seen=0,tot=0;for(let seed=1;seed<=6;seed++){const {r}=run(seed,o);if(r.error){chk('Tranquility '+lab+': '+r.error,false);continue}tot++;if(find(r.state))seen++}
 chk('Tranquility ('+lab+'): '+(exp?'se ofrece':'no se ofrece'),exp?seen===tot:seen===0)}
// efecto estadístico
for(const [choice,mean] of [['exhaust',1],['expend',2]]){let sum=0,cnt=0,okUnits=true,exh=true;
 for(let seed=1;seed<=80;seed++){const {r,a,h}=run(seed,{});if(r.error)continue;let st=r.state;const q=find(st);if(!q)continue;
  const sa0=st.units[a].tokens.suppression,sh0=st.units[h].tokens.suppression;
  const r2=E.apply(D,st,{t:'decide',p:0,choice});if(r2.error){chk('Tranquility '+choice+': '+r2.error,false);continue}
  const s2=r2.state;const dh=sh0-s2.units[h].tokens.suppression;sum+=dh;cnt++;
  if(s2.units[a].tokens.suppression!==Math.max(0,sa0-dh))okUnits=false;
  const used=choice==='exhaust'?!AT.upReady(D,s2.units[h],'Tranquility'):!AT.upReady(D,s2.units[h],'Tranquility');if(!used)exh=false}
 chk('Tranquility '+choice+': la unidad aliada quita las mismas fichas que el anfitrión',okUnits);
 chk('Tranquility '+choice+': la carta queda sin usar (agotada/gastada)',exh);
 chk('Tranquility '+choice+': 3 dados de Coraje, media de éxitos ≈ '+mean+' (obtenido '+(sum/cnt).toFixed(2)+')',Math.abs(sum/cnt-mean)<0.35)}
console.log('ORÁCULO 1061 (Tranquility): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
