// ORÁCULO 1019: cartas de mando sin referencias previas: Fearsome Oration, A Higher Purpose, Revenge Is Not the Jedi Way, I Go Where I'm Needed (+ Corellian Spike / Diplomatic Cover: kw por Divulge).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=(n,r)=>D.units.findIndex(u=>u.name===n&&(!r||u.rank===r)&&!u.dup_of&&u.img);const ci=n=>D.commands.find(c=>c.name===n).i;const so=ci('Standing Orders');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
const ids=S=>Object.keys(S.units);const tk=(S,i,k)=>S.units[i].tokens[k]||0;
const reveal=(fac,units,card,opp)=>{const S=E.newGame(D,[{faction:fac,units:units.map(n=>({id:typeof n==='number'?n:ui(n)})),hand:[ci(card),so]},{faction:'Rebel',units:(opp||['Rebel Troopers']).map(n=>({id:ui(n)})),hand:[so]}],3,{});const u=ids(S);S.players[0].played=ci(card);S.players[1].played=so;u.forEach((i,k)=>place(S,i,10+k*5,10+(S.units[i].owner?20:0)));S.round=1;CC.onReveal(D,S,{rnd:Math.random},[]);return [S,u]};
const K=(S,i,re)=>At.hasK(D,S.units[i],re);
/* Fearsome Oration: la unidad Imperial Agent emitida gana Demoralize 2 + Inspire 2 */
for(const tgt of ['Imperial Agent','Stormtroopers']){
 const S=E.newGame(D,[{faction:'Empire',units:['Imperial Agent','Stormtroopers'].map(n=>({id:ui(n)})),hand:[ci('Fearsome Oration'),so]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[so]}],3,{});const u=ids(S);u.forEach((i,k)=>place(S,i,10+k*5,10));S.players[0].played=ci('Fearsome Oration');
 const id=u.find(i=>D.units[S.units[i].def].name===tgt);CC.onIssue(D,S,{rnd:Math.random},0,D.commands[ci('Fearsome Oration')],[id],[]);
 const want=tgt==='Imperial Agent';chk('Fearsome Oration '+tgt+': Demoralize 2',K(S,id,/^Demoralize 2$/)===want);chk('Fearsome Oration '+tgt+': Inspire 2',K(S,id,/^Inspire 2$/)===want)}
/* A Higher Purpose: Barrage y Relentless la Ronda; Pierce 1 solo si Engaged */
{const [S,u]=reveal('Mercenary',['Bo-Katan Kryze'],'A Higher Purpose');const b=u[0];chk('A Higher Purpose: Barrage',K(S,b,/^Barrage$/));chk('A Higher Purpose: Relentless',K(S,b,/^Relentless$/));
 const enemy=u[1];const ev=[];const r=CC.atkMods2(D,S,b,enemy,{},ev);chk('A Higher Purpose: sin Engaged no da Pierce 1',!((r.kws||[]).includes('Pierce 1')));
 S.units[b].order={rank:'Commander',faceup:true};let eng=false;for(const d of [0.9,1,1.05,1.1,1.15,1.2,1.25,1.3,1.4,1.5,1.6,1.7,1.8,2]){place(S,enemy,10,10+d);if(At.isEngaged(D,S,S.units[b])){eng=true;break}}const r2=CC.atkMods2(D,S,b,enemy,{},[]);chk('A Higher Purpose: Engaged ('+eng+') da Pierce 1',eng&&(r2.kws||[]).includes('Pierce 1'))}
/* Revenge Is Not the Jedi Way: 3 Dodge, Jar'Kai Mastery, pierde Shien Mastery */
{const aho=ui('Ahsoka Tano','Commander');const [S,u]=reveal('Republic',[aho],'Revenge Is Not the Jedi Way');const a=u[0];chk('Revenge: 3 Dodge',tk(S,a,'dodge')===3);chk("Revenge: gana Jar'Kai Mastery",K(S,a,/^Jar'Kai Mastery$/));chk('Revenge: pierde Shien Mastery',!K(S,a,/^Shien Mastery$/))}
/* I Go Where I'm Needed: Guardian 3 + Disengage */
{const [S,u]=reveal('Republic',['Ahsoka Tano'],"I Go Where I'm Needed");const a=u[0];chk('I Go Where: Guardian 3',K(S,a,/^Guardian 3$/));chk('I Go Where: Disengage',K(S,a,/^Disengage$/))}
console.log('ORÁCULO 1019 (cartas de mando sin referencias): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
