// ORÁCULO 23 — Cartas Secundarias (10 objetivos secundarios estándar). Expectativas escritas desde el TEXTO de la carta (D.battle kind 'objective' i=10..19).
const J='/home/claude/star-wars-legion/js',D=require('/home/claude/star-wars-legion/data/data.json');
const E=require(J+'/state.js'),CF=require(J+'/cardfx.js'),CS=require(J+'/cardsec.js'),Mi=require(J+'/mission.js');
let checks=0;const V=[];const viol=(r,m)=>V.push(r+': '+m);const ok=(c,r,m)=>{checks++;if(!c)viol(r,m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const clone=o=>JSON.parse(JSON.stringify(o));
const W=72,H=36;
const card=n=>D.battle.find(b=>b.kind==='objective'&&b.mode==='standard'&&b.i>=10&&b.i<=19&&b.name===n);
const NAMES=['RECON MISSION','ALIGN THE RELAY','DESTROY ENEMY BASE','SUPPLY RUN','SWEEP AND CLEAR','MARKED TARGETS','BRING THEM TO HEEL','FAILED NEGOTIATIONS','SURFACE SCAN','RETRIEVE THE DATA'];
// ---- construcción
const TROOP=['Rebel Troopers','Rebel Troopers','Rebel Commandos','Luke Skywalker','Rebel Troopers'],TROOP2=['Stormtroopers','Stormtroopers','Imperial Special Forces','Darth Vader','Stormtroopers'];
function fresh(sec,seed,n0,n1){const sp=[{faction:'Rebel',units:(n0||TROOP).map(n=>({id:typeof n==='number'?n:ui(n)})),hand:[]},{faction:'Empire',units:(n1||TROOP2).map(n=>({id:typeof n==='number'?n:ui(n)})),hand:[]}];
 return E.newGame(D,sp,seed,{mission:'BREAKTHROUGH',secondary:sec,advantage:[null,null],blue:0})}
// responde las decisiones de preparación: unidades = primeras candidatas; colocación = primer punto válido de una rejilla
function setupDrive(S,pick){let g=0;const log=[];while(S.pend&&S.pend.length&&g++<60){const pd=S.pend[0];let a;
  if(pd.k==='units'){a={uids:(pick?pick(pd):pd.cand.slice(0,pd.min))}}
  else if(pd.k==='place'){a=null;const nth=S.objs.length;for(let y=3;y<H&&!a;y+=3)for(let xi=0;xi<W/3&&!a;xi++){const x=pd.p===1?W-3-xi*3:3+xi*3;if(x<1||x>W-1)continue;const R=E.apply(D,clone(S),{t:'decide',p:pd.p,x,y});if(!R.error)a={x,y}}if(!a)return {S,err:'sin punto válido para '+pd.eff,pd}}
  else a={choice:pd.opts[0]};
  const R=E.apply(D,S,Object.assign({t:'decide',p:pd.p},a));if(R.error)return {S,err:R.error,pd};log.push([pd.eff,pd.p,a]);S=R.state}
 return {S,log}}
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.4;m.y=y;m.ang=0})};
const farAll=S=>{let k=0;for(const id in S.units){place(S,id,3+(k%12)*5,S.units[id].owner?34.5:1.5);k++}};
const vps=S=>S.vp.slice();
// ---- el motor define el reparto de Territorio; el oráculo solo lo usa para colocar unidades
const terr=(S,p,x,y)=>{const c=Mi.cell(S,x,y);return c==='.'?'contested':c===Mi.colorOf(S,p)?'allied':'enemy'};
const findTerr=(S,p,t)=>{for(let x=3;x<W;x+=3)for(let y=6;y<H-6;y+=3)if(terr(S,p,x,y)===t&&!(S.mission.poi||[]).some(q=>Math.hypot(q.x-x,q.y-y)<9))return {x,y};return null};
const MUT=process.env.MUT==='a';let nchk=0;const chk=(m,c)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)c=!c;if(!c)V.push(m)};
// ORÁCULO 990: SURFACE SCAN «not within allied Territory» (rulebook p.12): una unidad está «not within» solo si TODAS sus miniaturas están enteramente fuera; basta alguna parte de una peana dentro para estar «within».
const scanSetup=seed=>{const S=setupDrive(fresh('SURFACE SCAN',seed)).S;farAll(S);return S};
const sc=(q,r)=>{q.round=r;CS.endScore(D,q,{},[]);return q.vp.slice()};
let done=0;
for(const seed of [3,4,5,6]){const S=scanSetup(seed);const mine=Object.keys(S.units).filter(id=>S.units[id].owner===0&&(S.units[id].holds||[]).length);if(mine.length<2)continue;
 const out=findTerr(S,0,'enemy')||findTerr(S,0,'contested');if(!out)continue;const R=0.53;
 const noPoi=(x,y)=>!(S.mission.poi||[]).some(q=>Math.hypot(q.x-x,q.y-y)<9);
 let bd=null; /* frontera horizontal en y=by: aliado por debajo (y menor) y no aliado por encima, o al revés (sgn) */
 for(let x=12;x<64&&!bd;x+=3)for(let y=6;y<31&&!bd;y+=3){const a=terr(S,0,x,y-1.5)==='allied',b=terr(S,0,x,y+1.5)==='allied';if(a!==b&&noPoi(x,y)&&[-3,3,6].every(dx=>(terr(S,0,x+dx,y-1.5)==='allied')===a&&(terr(S,0,x+dx,y+1.5)==='allied')===b))bd={x,by:y,sgn:a?1:-1}}
 if(!bd)continue;done++;
 const test=(tag,off0,off1,expect)=>{const q=clone(S);const u=q.units[mine[0]];u.deployed=true;u.minis.forEach((m,i)=>{m.x=bd.x+i*1.4;m.y=bd.by+bd.sgn*(i===0?off0:off1);m.ang=0});place(q,mine[1],out.x,out.y);const v=sc(q,2)[0];chk('seed '+seed+' '+tag+': '+(expect?'puntúa 1':'no puntúa')+' (VP '+v+')',v===(expect?1:0))};
 test('toda la unidad fuera del Territorio (margen > radio)',R+0.4,R+0.4,true);
 test('el centro del líder fuera pero su peana toca el Territorio aliado',0.3,R+0.4,false);
 test('líder fuera pero otra miniatura con alguna parte dentro',R+0.4,0.3,S.units[mine[0]].minis.length<2);
}
chk('hubo al menos 2 mapas con fronteras utilizables',done>=2);
console.log('ORÁCULO 990 (Surface Scan: «not within» con peanas): '+nchk+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,10).join('\n'):'SIN VIOLACIONES');
