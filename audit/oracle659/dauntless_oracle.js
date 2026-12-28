// ORÁCULO 659: Dauntless (Clan Wren Veterans, Black Sun Enforcers): tras el Rally, Suppressed pero no Panicked → se ofrece ganar 1 Supresión para un Move gratuito; sin Dauntless nada. // (plantilla 658) acciones tras el Rally: Panicked (fichas >= 2×Coraje efectivo) → 0 acciones; Suppressed (>= Coraje efectivo = carta+Tours+cbonus) → 1 acción (los Droid Trooper no pierden acción); si no, 2. Fichas restantes = fichas - removed del evento 'rally' (esperado calculado fuera del motor).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
function run(o){const e={id:o.id};if(o.cour)e.tours={kw:[],comm:[],res:0,wt:0,cour:o.cour};
 const S=E.newGame(D,[{faction:o.fac||'Empire',units:[e],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],o.seed);
 const[u]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[u].minis.forEach((x,k)=>{x.x=10;x.y=10+k*1.4;x.ang=0});S.units[S.players[1].units[0]].minis.forEach((x,k)=>{x.x=40;x.y=10+k*1.4;x.ang=0});
 S.units[u].tokens.suppression=o.t;if(o.cb)S.units[u].cbonus=o.cb;S.units[u].order={rank:'Corps',faceup:true};
 S.phase='activation';S.turn=0;S.sub='choose';S.round=2;S.lastPass=[false,false];
 const r=E.apply(D,S,{t:'activate',p:0,uid:u});if(r.error)return {err:r.error};
 const ra=r.events.find(x=>x.t==='rally');return {rem:ra?ra.removed:0,act:r.state.cur.actions,pan:!!r.state.cur.panicked,dau:(r.state.pend||[]).some(p=>p.eff==='dauntless')}}
let seen={y:0,n:0};
const cases=[[39,'Rebel',true],[102,'Empire',true],[47,'Rebel',false]];
for(const [id,fac,dau] of cases){const c0=D.units[id].courage;
 for(const seed of [1,2,3,4,5]) for(const t of [2,5,9,14,30]) for(const [cb,cour] of [[0,0],[2,0],[0,1],[1,1],[6,0]]){
  tick('Q');const o={id,fac,seed,t,cb,cour};const x=run(o);if(x.err){chk('error '+x.err,false);continue}
  const c=c0+cour+cb,left=t-x.rem;const pan=left>=2*c,sup=left>=c;
  const exp=dau&&sup&&!pan;if(exp)seen.y++;else seen.n++;
  chk(JSON.stringify(o)+' fichas tras Rally '+left+' Coraje '+c+': Dauntless ofrecido esperado '+exp+' motor '+x.dau,x.dau===exp)}}
chk('cobertura '+JSON.stringify(cnt)+' '+JSON.stringify(seen),cnt.Q===375&&seen.y>10&&seen.n>10);
console.log('ORÁCULO 659 (Dauntless: Suppressed sin Pánico): '+nchk+' comprobaciones '+JSON.stringify(cnt)+' '+JSON.stringify(seen));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Compel/Frontline Commander (Dauntless otorgado), efecto del Move gratuito, Droid.');
