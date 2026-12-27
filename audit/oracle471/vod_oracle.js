// ORÁCULO 471: VICTORY OR DEATH (Gar Saxon, Rook Kast, Super Commandos) — FAQ de keywords.
//  «Cuando una unidad aliada con Victory or Death sufre 1+ Heridas de un ataque enemigo, tras resolver el ataque puede ganar 1 Supresión. Si lo hace, puede ganar 1 Aim o 1 Dodge.»
//  (hallazgo #93: la keyword NO estaba implementada en el motor).
//  V1 con Heridas de un ataque enemigo y sin ser derrotada → decisión 'vod' al propietario; V2 sin Heridas → ninguna; V3 unidad derrotada → ninguna; V4 unidad sin la keyword herida → ninguna;
//  V5 skip → sin cambios; aim → +1 Supresión +1 Aim; dodge → +1 Supresión +1 Dodge; supp → solo +1 Supresión.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%13===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const sc=ui('Super Commandos','Mercenary'),gs=ui('Gar Saxon','Mercenary'),rtr=ui('Rebel Troopers','Rebel'),st=ui('Stormtroopers','Empire');chk('unidades existen',sc>=0&&gs>=0&&rtr>=0&&st>=0);
const FM={REBEL:'Rebel',MERCENARY:'Mercenary',EMPIRE:'Empire'};
function atk(defId,defFac,seed){const S=E.newGame(D,[{faction:'Empire',units:[{id:st}],hand:[]},{faction:defFac,units:[{id:defId}],hand:[]}],seed);S.pend=[];S.adv=[null,null];const a=S.players[0].units[0],b=S.players[1].units[0];
 S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0});S.units[b].deployed=true;S.units[b].minis.forEach((m,i)=>{m.x=14+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0});
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];S.units[a].order={rank:'Corps',faceup:true};S.units[b].order={rank:'Corps',faceup:true};
 let R=E.apply(D,S,{t:'activate',p:0,uid:a});if(R.error)return null;let st_=R.state,g=0;while(st_.pend&&st_.pend[0]&&g++<6){const q=E.apply(D,st_,{t:'decide',p:0,choice:(st_.pend[0].opts||['skip'])[0]});if(q.error)break;st_=q.state}
 const po=require(R0+'js/attack.js').poolOptions(D,st_,a,b,false);if(!po.ok)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 R=E.apply(D,st_,{t:'attack',p:0,uid:a,target:b,choices:ch});if(R.error)return null;let evs=(R.events||[]).slice();st_=R.state;g=0;
 while(st_.pend&&st_.pend[0]&&st_.pend[0].eff==='atkAsk'&&g++<40){const pd=st_.pend[0];const q=E.apply(D,st_,{t:'decide',p:pd.p,choice:pd.opts[0]});if(q.error)break;st_=q.state;evs=evs.concat(q.events||[])}
 return {S:st_,evs,a,b}}
let withW=0,noW=0,dead=0,ctl=0;
for(const [id,fac,nm] of [[sc,'Mercenary','Super Commandos'],[gs,'Mercenary','Gar Saxon']])for(let sd=1;sd<=40;sd++){const r=atk(id,fac,sd);if(!r)continue;const U=r.S.units[r.b];const sum=r.evs.filter(e=>e.t==='atkSum'&&e.def===r.b);const w=sum.reduce((a,e)=>a+(e.wounds||0),0);const vod=(r.S.pend||[]).find(p=>p.eff==='vod');const T=nm+' s'+sd+': ';
 if(w>0&&!U.defeated){withW++;chk(T+'V1 Heridas '+w+' → decisión vod al propietario',!!vod&&vod.p===1&&vod.data.uid===r.b);
  if(vod){const base=JSON.stringify(r.S);for(const ch of ['skip','aim','dodge','supp']){const S2=JSON.parse(base);const s0=S2.units[r.b].tokens.suppression||0,a0=S2.units[r.b].tokens.aim||0,d0=S2.units[r.b].tokens.dodge||0;const q=E.apply(D,S2,{t:'decide',p:1,choice:ch});if(q.error){chk(T+ch+' error '+q.error,false);continue}const u2=q.state.units[r.b];const s1=u2.tokens.suppression||0,a1=u2.tokens.aim||0,d1=u2.tokens.dodge||0;
    const es=ch==='skip'?0:1,ea=ch==='aim'?1:0,ed=ch==='dodge'?1:0;chk(T+ch+': Supresión +'+es+', Aim +'+ea+', Dodge +'+ed+' (+'+(s1-s0)+',+'+(a1-a0)+',+'+(d1-d0)+')',s1-s0===es&&a1-a0===ea&&d1-d0===ed)}}}
 else if(U.defeated){dead++;chk(T+'V3 derrotada → sin decisión vod',!vod)}
 else{noW++;chk(T+'V2 sin Heridas → sin decisión vod',!vod)}}
for(let sd=1;sd<=40;sd++){const r=atk(rtr,'Rebel',sd);if(!r)continue;const w=r.evs.filter(e=>e.t==='atkSum'&&e.def===r.b).reduce((a,e)=>a+(e.wounds||0),0);if(w>0){ctl++;chk('control Rebel Troopers s'+sd+': V4 herida sin keyword → sin vod',!(r.S.pend||[]).some(p=>p.eff==='vod'))}}
chk('cobertura (con Heridas '+withW+', sin '+noW+', derrotadas '+dead+', control '+ctl+')',withW>=8&&noW>=3&&ctl>=5);
console.log('ORÁCULO 471 (Victory or Death) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Supresión no ganada por Immune/efectos que impidan → no Aim/Dodge (implementado, no probado); Heridas de ataques de melé/Jump; unidad derrotada por el ataque no gana nada)');
