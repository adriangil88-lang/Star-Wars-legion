// Oráculo 353: Mission.contesting con POI de tipo Objective, Landmark (Range 2 con LOS) y Dueling Ground (solo Comandante, Range 1 con LOS), Incognito y Pánico
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),M=require(J+'/mission.js'),G=require(J+'/geometry.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%89===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||353;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const R=27/25.4/2,PR=1;
const ok=u=>G.baseKey(u)==='small'&&u.img&&!u.dup_of&&typeof u.courage==='number'&&u.courage>0&&!(u.kw||[]).some(k=>/Incognito|Disgraced|Self-Preservation/.test(k));
const cmd=D.units.map((u,i)=>[u,i]).filter(([u])=>ok(u)&&u.rank==='Commander').map(x=>x[1]);
const cps=D.units.map((u,i)=>[u,i]).filter(([u])=>ok(u)&&u.rank==='Corps').map(x=>x[1]);
const inc=D.units.map((u,i)=>[u,i]).filter(([u])=>G.baseKey(u)==='small'&&u.img&&!u.dup_of&&(u.kw||[]).some(k=>/^Incognito$/.test(k))&&typeof u.courage==='number'&&u.courage>0).map(x=>x[1]);
chk('P0 hay comandantes ('+cmd.length+'), corps ('+cps.length+') e incognito ('+inc.length+')',cmd.length>3&&cps.length>3);
const types=['Objective','Landmark','Dueling Ground'];
let los=0,nolos=0,cnt={};
for(let i=0;i<1500;i++){
 const type=types[i%3];const px=10+rnd()*36,py=6+rnd()*24;
 const wall=rnd()<.5?{x0:px+ (rnd()<.5?-1:1)*(3+rnd()*5)}:null;
 const S={round:2,players:[{},{}],units:{},mission:{poi:[{x:px,y:py,type}]},terrain:[],format:'standard'};
 if(wall){const w=1+rnd()*2,x0=wall.x0-w/2;wall.x1=x0+w;wall.xa=x0;S.terrain.push({id:'w',poly:[[x0,-5],[x0+w,-5],[x0+w,45],[x0,45]],h:6,type:'obstacle',mv:'open',cover:'heavy',blocks:true})}
 const rank=['cmd','cps','inc'][ri(0,2)];const pool=rank==='cmd'?cmd:rank==='cps'?cps:inc;if(!pool.length)continue;const def=pool[ri(0,pool.length-1)];
 const dist=type==='Objective'?rnd()*8:type==='Landmark'?rnd()*18:rnd()*10,a=rnd()*2*Math.PI;const ux=px+Math.cos(a)*dist,uy=py+Math.sin(a)*dist;
 // fuera de terreno y del campo
 if(ux<1||ux>70||uy<1||uy>35)continue;
 if(wall&&(ux>wall.xa-1.2&&ux<wall.x1+1.2||px>wall.xa-1.2&&px<wall.x1+1.2))continue;
 const du=D.units[def];const sup=rnd()<.3?(rnd()<.5?2*du.courage:2*du.courage-1):0;
 S.units.u0={def,owner:0,deployed:true,defeated:false,minis:[{dead:false,wounds:0,x:ux,y:uy,ang:0}],tokens:{suppression:sup},uid:'u0'};
 // enemigo irrelevante alejado
 const gap=Math.hypot(ux-px,uy-py)-R-PR;if(Math.abs(gap-(type==='Objective'?3.001:type==='Landmark'?12.001:6.001))<0.05)continue;
 let exp;const panicked=sup>=2*du.courage;const isInc=rank==='inc'||(du.kw||[]).some(k=>/^Incognito$/.test(k));
 const blocked=!!wall&&((ux<wall.xa)!==(px<wall.xa));
 if(panicked||isInc)exp=false;else if(type==='Objective')exp=gap<=3.001;else if(type==='Landmark')exp=gap<=12.001&&!blocked;else exp=du.rank==='Commander'&&gap<=6.001&&!blocked;
 let got;try{got=M.contesting(D,S,S.mission.poi[0])[0].includes('u0')}catch(e){V.push('#'+i+' lanzó '+e.message);continue}
 const key=type+(exp?'+':'-')+(blocked?'B':'');cnt[key]=(cnt[key]||0)+1;
 chk('C #'+i+' '+type+' '+rank+' gap='+gap.toFixed(2)+(blocked?' tapado':'')+(sup?' sup='+sup+'/c'+du.courage:'')+' ⇒ '+exp,got===exp)}
U.push('distribución de casos: '+JSON.stringify(cnt)+'; la LOS se modela con un muro que cruza todo el campo (no oclusión parcial: la cubren los oráculos de LOS)');
console.log('ORÁCULO 353 (Mission.contesting: Objective/Landmark/Dueling Ground): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
