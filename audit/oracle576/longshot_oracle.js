// ORÁCULO 576: Long Shot (Rules Reference: al atacar con un arma con Long Shot, la unidad puede gastar 1 ficha de Aim para aumentar en 1 el alcance máximo de ESA arma). Unidades: Lando (1-2), Jyn Erso (1-2), Shoretroopers (1-3) con Long Shot; Stormtroopers (1-3 sin Long Shot) como control. Huecos borde-a-borde calibrados (gapLeader). Esperado en poolOptions(...,ls): elegible ⇔ banda ≤ max + (ls && arma con Long Shot ? 1 : 0). En resolve: opts.longShot solo cuenta con ≥1 Aim (gasta 1 y emite evento longShot); sin Aim o sin arma Long Shot el ataque fuera de alcance falla y no se gasta Aim.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||6)===0)ok=!ok;if(!ok)viol.push(m)};
const U=(n,t)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(t===undefined||u.type===t));const seqf=(v,r)=>{let i=0;return()=>i<v.length?v[i++]:r};
const RT=U('Rebel Troopers');
function setup(ai,aim){const S=E.newGame(D,[{faction:'Empire',units:[{id:ai}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[b].minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});S.units[a].tokens.aim=aim;S.round=1;S.cur={uid:a,actions:2,done:[]};return{S,a,b}}
function put(ctx,g,ls){const{S,a,b}=ctx;let lo=0.5,hi=60;const f=x=>{S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.01;m.y=30;m.ang=Math.PI})};for(let it=0;it<50;it++){const x=(lo+hi)/2;f(x);const gp=At.poolOptions(D,S,a,b).gapLeader;if(gp<g)lo=x;else hi=x}f((lo+hi)/2);return At.poolOptions(D,S,a,b,ls)}
const cases=[['Lando Calrissian','Trooper',2],['Jyn Erso','Trooper',2],['Shoretroopers','Trooper',3],['Stormtroopers','Trooper',3]];
for(const[n,t,mx] of cases){const ai=U(n,t);if(ai<0){chk(n+' existe',false);continue}const ctx=setup(ai,1);const W=At.weaponsOf(D,ctx.S.units[ctx.a]);const wi=W.findIndex(w=>/^1-\d$/.test(w.rng));const hasLS=(W[wi].kw||[]).includes('Long Shot');
 for(const g of [mx*6-0.1,mx*6+0.1,(mx+1)*6-0.1,(mx+1)*6+0.1]){for(const ls of [false,true]){const po=put(ctx,g,ls);tick('P');const has=!!(po.eligible||[]).some(e=>e.weapons.includes(wi));const band=Math.ceil((po.gapLeader-1e-6)/6);const want=band<=mx+(ls&&hasLS?1:0);
  chk(n+' (Long Shot '+hasLS+') hueco '+g.toFixed(1)+' ls='+ls+': banda '+band+' elegible='+want+' (motor '+has+')',has===want)}}}
// resolve: gasto de Aim
for(const[n,aim,useLS,g,exp] of [['Lando Calrissian',1,true,13,'ok'],['Lando Calrissian',1,true,19,'fuera'],['Lando Calrissian',0,true,13,'fuera'],['Lando Calrissian',1,false,13,'fuera'],['Lando Calrissian',2,true,13,'ok'],['Stormtroopers',1,true,19,'fuera']]){const ai=U(n,'Trooper');const ctx=setup(ai,aim);const{S,a,b}=ctx;const W=At.weaponsOf(D,S.units[a]);const po=put(ctx,g,false);
 let r;try{const ch=[];const po2=At.poolOptions(D,S,a,b,useLS&&aim>0);(po2.eligible||[]).forEach(e=>{const wi=W.findIndex(w=>/^1-\d$/.test(w.rng));if(e.weapons.includes(wi))ch.push({mini:e.mini,weapon:wi})});
  r=po2.ok&&ch.length?At.resolve(D,S,seqf(Array(8).fill(0.1),0.99),a,b,ch.slice(0,1),{noAsk:true,autoWound:true,longShot:useLS}):{error:'sin pool'}}catch(e){r={error:String(e)}}
 tick('R');const ok=!r.error&&!!r.events;const ls=!!(r.events||[]).find(e=>e.t==='longShot');const wantOk=exp==='ok';
 chk(n+' aim '+aim+' longShot '+useLS+' hueco '+g+': ataque '+(wantOk?'válido':'inválido')+' (motor '+(ok?'válido':'error')+')',ok===wantOk);
 chk(n+' aim '+aim+' hueco '+g+': Aim restante '+(wantOk?aim-1:aim)+' (motor '+S.units[a].tokens.aim+') evento longShot='+wantOk+' (motor '+ls+')',S.units[a].tokens.aim===(wantOk?aim-1:aim)&&ls===wantOk)}
chk('cobertura P='+cnt.P,cnt.P>=30);
console.log('ORÁCULO 576 (Long Shot): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Long Shot con rngPlus/Range+ (tope 4), Long Shot con armas melee-N (Agent Kallus), Long Shot en unidades con varias armas, si Long Shot puede gastar Aim obtenido en la misma activación, ataque sin LOS');
