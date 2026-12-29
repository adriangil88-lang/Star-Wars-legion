// ORÁCULO 981: elegir a sí misma (Reglamento «Allied and Enemy»: «Units a player controls are allied to that player»; «An object is always within any Range of itself»; carta Logistical Prowess: «When this unit chooses itself as part of a Calculate Odds action»). Spotter X / Take Cover X / Bolster X / Strategize X / Calculate Odds: «chooses up to X allied units within 2» → la propia unidad es candidata válida; tokens exactos
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(src,fac,o)=>{o=o||{};const S=E.newGame(D,[{faction:fac,units:[{id:src},{id:103},{id:o.ally2||104}],hand:[]},{faction:fac==='Empire'?'Rebel':'Empire',units:[{id:30}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const [X,A,B]=S.players[0].units,Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=1.57;m.dead=false});S.units[A].minis.forEach((m,i)=>{m.x=33+i*1.2;m.y=10;m.ang=1.57;m.dead=false});if(B)S.units[B].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=10;m.ang=1.57;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=34+i*4;m.y=13;m.ang=-1.57;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Commander',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,A,B,Z}};
const tk=(S,id)=>{const t=S.units[id].tokens;return {a:t.aim||0,d:t.dodge||0,s:t.suppression||0,su:t.surge||0}};
const act=(c,name,pick)=>{const sp=E.ucardActions(D,c.S,c.X).find(x=>x.name===name);if(!sp)return {err:'sin acción '+name};let r=E.apply(D,c.S,{t:'ucard',p:0,uid:c.X,name:sp.name});if(r.error)return {err:r.error};const pd=r.state.pend[0];const cand=(pd.cand||[]).slice();if(pd.k==='units'){r=E.apply(D,r.state,{t:'decide',p:pd.p,uids:pick(cand)});if(r.error)return {err:r.error,cand}}
 let g=0;while(r.state.pend&&r.state.pend.length&&g++<8){const q=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:q.p,choice:(q.opts||[])[0],uids:q.cand?[q.cand[0]]:undefined});if(r.error)return {err:r.error,cand}}return {err:null,cand,S:r.state,acts:r.state.cur.actions}};
let c=mk(86,'Empire');let a=act(c,'Strategize',cand=>[c.X,c.A]);
chk('Strategize 2: candidatas = propia unidad + aliada a Range 2, no la lejana ni la enemiga ('+JSON.stringify(a.cand)+')',!a.err&&a.cand.includes(c.X)&&a.cand.includes(c.A)&&!a.cand.includes(c.B)&&!a.cand.includes(c.Z)&&a.cand.length===2);tick('cand');
let t=a.S&&tk(a.S,c.X),u=a.S&&tk(a.S,c.A);
chk('Strategize eligiéndose a sí misma: 1 Supresión + 1 Aim + 1 Dodge ('+JSON.stringify(t)+')',!a.err&&t.s===1&&t.a===1&&t.d===1);tick('self');
chk('Strategize: la aliada elegida gana 1 Aim y 1 Dodge, sin Supresión ('+JSON.stringify(u)+')',!a.err&&u.a===1&&u.d===1&&u.s===0);tick('ally');
chk('Strategize es acción de carta que cuesta 1 acción (acts '+a.acts+')',!a.err&&a.acts===1);tick('cost');
c=mk(86,'Empire');a=act(c,'Strategize',cand=>[c.A]);t=a.S&&tk(a.S,c.X);u=a.S&&tk(a.S,c.A);
chk('Strategize sin elegirse: su Supresión sigue y no gana Aim/Dodge ('+JSON.stringify(t)+')',!a.err&&t.s===1&&t.a===0&&t.d===0&&u.a===1);tick('noself');
c=mk(70,'Empire');a=act(c,'Spotter',cand=>[c.X,c.A]);t=a.S&&tk(a.S,c.X);u=a.S&&tk(a.S,c.A);
chk('Spotter 2 (General Veers): candidatas incluyen a sí mismo ('+JSON.stringify(a.cand)+')',!a.err&&a.cand.includes(c.X)&&a.cand.includes(c.A)&&!a.cand.includes(c.B));tick('spcand');
chk('Spotter: Aim 1 a sí mismo y a la aliada, sin Dodge ni Supresión ('+JSON.stringify([t,u])+')',!a.err&&t.a===1&&t.d===0&&t.s===0&&u.a===1&&u.d===0);tick('sptok');
c=mk(110,'Empire');a=act(c,'Calculate Odds',cand=>[c.X]);t=a.S&&tk(a.S,c.X);
chk('Calculate Odds (Tagge): puede elegirse a sí mismo ('+JSON.stringify(a.cand)+', err '+a.err+')',!a.err&&a.cand.includes(c.X));tick('cocand');
chk('Calculate Odds sobre sí mismo: 1 Aim, 1 Dodge, 1 Supresión ('+JSON.stringify(t)+')',!a.err&&t.a===1&&t.d===1&&t.s===1);tick('cotok');
console.log('ORÁCULO 981 (elegirse a sí misma) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
