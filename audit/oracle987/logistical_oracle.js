const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(src,fac,o)=>{o=o||{};const S=E.newGame(D,[{faction:fac,units:[{id:src,upgrades:o.up||[]},{id:103},{id:o.ally2||104}],hand:[]},{faction:fac==='Empire'?'Rebel':'Empire',units:[{id:30}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const [X,A,B]=S.players[0].units,Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=1.57;m.dead=false});S.units[A].minis.forEach((m,i)=>{m.x=33+i*1.2;m.y=10;m.ang=1.57;m.dead=false});if(B)S.units[B].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=10;m.ang=1.57;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=34+i*4;m.y=13;m.ang=-1.57;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Commander',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,A,B,Z}};
const tk=(S,id)=>{const t=S.units[id].tokens;return {a:t.aim||0,d:t.dodge||0,s:t.suppression||0,su:t.surge||0}};
const act=(c,name,pick)=>{const sp=E.ucardActions(D,c.S,c.X).find(x=>x.name===name);if(!sp)return {err:'sin acción '+name};let r=E.apply(D,c.S,{t:'ucard',p:0,uid:c.X,name:sp.name});if(r.error)return {err:r.error};const pd=r.state.pend[0];const cand=(pd.cand||[]).slice();if(pd.k==='units'){r=E.apply(D,r.state,{t:'decide',p:pd.p,uids:pick(cand)});if(r.error)return {err:r.error,cand}}
 let g=0;while(r.state.pend&&r.state.pend.length&&g++<8){const q=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:q.p,choice:(q.opts||[])[0],uids:q.cand?[q.cand[0]]:undefined});if(r.error)return {err:r.error,cand}}return {err:null,cand,S:r.state,acts:r.state.cur.actions}};
let c=mk(86,'Empire');let a=act(c,'Strategize',cand=>[c.X,c.A]);
chk('Strategize 2: candidatas = propia unidad + aliada a Range 2, no la lejana ni la enemiga ('+JSON.stringify(a.cand)+')',!a.err&&a.cand.includes(c.X)&&a.cand.includes(c.A)&&!a.cand.includes(c.B)&&!a.cand.includes(c.Z)&&a.cand.length===2);tick('cand');
let t=a.S&&tk(a.S,c.X),u=a.S&&tk(a.S,c.A);

// ORÁCULO 987: Logistical Prowess (Tagge): las fichas que «la carta gana» con Calculate Odds sobre sí mismo están en la CARTA; «At the start of this unit's Activation, it may remove any number of tokens from this card to gain the matching tokens»; carta de mando «I Have Graphs AND the Command»: «General Tagge may remove any number of tokens from Logistical Prowess to gain the matching tokens»
const get=(S,id)=>S.units[id];
function calc(choice){const c=mk(110,'Empire',{up:[37]});const t0=tk(c.S,c.X);const sp=E.ucardActions(D,c.S,c.X).find(x=>x.name==='Calculate Odds');if(!sp)return {err:'sin Calculate Odds',c};let r=E.apply(D,c.S,{t:'ucard',p:0,uid:c.X,name:sp.name});if(r.error)return {err:r.error,c};let pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,uids:[c.X]});if(r.error)return {err:r.error,c};
 let g=0;while(r.state.pend&&r.state.pend.length&&g++<8){const q=r.state.pend[0];const ch=q.eff==='lpCalc'?choice:(q.opts||[])[0];r=E.apply(D,r.state,{t:'decide',p:q.p,choice:ch,uids:q.cand?[q.cand[0]]:undefined});if(r.error)return {err:r.error,c}}
 return {err:null,c,S:r.state,t0,t:tk(r.state,c.X)}}
for(const [ch,k] of [['aim','aim'],['dodge','dodge']]){const a=calc(ch);if(a.err){viol.push('987: '+'calc '+ch+': '+a.err);continue}
 const U=a.S.units[a.c.X];
 chk('Calculate Odds sobre sí mismo (LP «'+ch+'»): la carta gana 1 Surge y 1 '+k+' ('+JSON.stringify(U.siCard)+')',!!U.siCard&&U.siCard.surge===1&&U.siCard[k]===1);tick('card'+k);
 chk('las fichas de la carta no son de la unidad: Surge '+a.t.su+' (antes '+a.t0.su+'), '+k+' '+(k==='aim'?a.t.a:a.t.d),a.t.su===a.t0.su&&(k==='aim'?a.t.a===a.t0.a:a.t.d===a.t0.d));tick('notunit'+k);
 chk('sigue ganando 1 Supresión ('+a.t.s+')',a.t.s===a.t0.s+1);tick('supp'+k);
 // inicio de la próxima Activación: popups por tipo (surge, y aim|dodge)
 const S2=a.S;S2.cur=null;S2.passed=[false,false];S2.lastPass=[false,false];S2.pend=[];S2.phase='activation';S2.sub='choose';S2.turn=0;S2.units[a.c.X].order={rank:'Commander',faceup:true};S2.units[a.c.X].activated=false;S2.units[a.c.X].tokens.suppression=0;
 const R=E.apply(D,S2,{t:'activate',p:0,uid:a.c.X});if(R.error){viol.push('987: '+'activar: '+R.error);continue}
 const ps=(R.state.pend||[]).filter(q=>q.eff==='siMove');
 chk('inicio de Activación: popup siMove para Surge y para '+k+' ('+ps.map(q=>q.data.t)+')',ps.length===2&&ps.some(q=>q.data.t==='surge')&&ps.some(q=>q.data.t===k));tick('pop'+k);
 let st=R.state;for(let g=0;g<4&&st.pend&&st.pend[0]&&st.pend[0].eff==='siMove';g++){const q=st.pend[0];const T=E.apply(D,st,{t:'decide',p:q.p,choice:q.data.t==='surge'?'1':'0'});if(T.error)break;st=T.state}
 const V2=st.units[a.c.X];chk('pasar solo el Surge: la unidad tiene '+(a.t0.su+1)+' Surge y la carta conserva 1 '+k+' ('+V2.tokens.surge+', '+JSON.stringify(V2.siCard)+')',(V2.tokens.surge||0)===a.t0.su+1&&V2.siCard.surge===0&&V2.siCard[k]===1)}
{const a=calc('std');if(!a.err){chk('Calculate Odds sobre sí mismo (LP «std»): 1 Aim y 1 Dodge a la unidad ('+JSON.stringify(a.t)+')',a.t.a===a.t0.a+1&&a.t.d===a.t0.d+1&&!(a.S.units[a.c.X].siCard&&Object.values(a.S.units[a.c.X].siCard).some(x=>x>0)));tick('std')}else viol.push('987: '+'std '+a.err)}
// I Have Graphs AND the Command: al revelarla, popups para pasar fichas de la carta a Tagge
{const c=mk(110,'Empire',{up:[37]});c.S.units[c.X].siCard={aim:2,dodge:0,surge:1};c.S.phase='command';c.S.players[0].played=226;c.S.players[1].played=null;const CC=require(J+'cardcmd.js');CC.onReveal(D,c.S,{rnd:Math.random},[]);
 const ps=(c.S.pend||[]).filter(q=>q.eff==='siMove');
 chk('I Have Graphs AND the Command: popup para Aim (2) y Surge (1), no para Dodge (0) ('+ps.map(q=>q.data.t+':'+q.opts)+')',ps.length===2&&ps.some(q=>q.data.t==='aim'&&q.opts.length===3)&&ps.some(q=>q.data.t==='surge'&&q.opts.length===2));tick('graphs')}
console.log('ORÁCULO 987 (Logistical Prowess: fichas en la carta):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log('  '+v));
