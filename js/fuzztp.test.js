// Fuzz: ejércitos aleatorios de cualquier facción (unidades con armas) para ejercitar palabras clave y reglas
const TERR=[{id:'t1',poly:[[34,12],[38,12],[38,24],[34,24]],h:6,type:'obstacle',mv:'open',cover:'heavy'},{id:'t2',poly:[[20,6],[26,6],[26,12],[20,12]],h:1.2,type:'scatter',mv:'open',cover:'light'},{id:'t3',poly:[[46,20],[56,20],[56,30],[46,30]],h:0.5,type:'area',mv:'difficult',cover:'light'},{id:'t4',poly:[[10,24],[16,24],[16,30],[10,30]],h:12,type:'obstacle',mv:'impassable',cover:'heavy'}];
const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js');
const N=+process.argv[2]||4;const NM=process.argv[3]||'STAKE YOUR CLAIM';let bad=0,steps=0;const kwSeen={};
const pool=fac=>D.units.map((u,i)=>({u,i})).filter(x=>(x.u.faction||'').toUpperCase()===fac&&x.u.img&&!x.u.dup_of&&(x.u.weapons||[]).length&&x.u.rank!=='Heavy'||false);
for(let g=1;g<=N;g++){const r=AI.mk(g*977);const facs=['EMPIRE','REBEL','REPUBLIC','SEPARATIST'];const fa=facs[g%4],fb=facs[(g+1+((g>>2)%3))%4];
 const army=fac=>{const P=pool(fac);const cmd=P.filter(x=>x.u.rank==='Commander');const us=[cmd[Math.floor(r()*cmd.length)]];while(us.length<4)us.push(P[Math.floor(r()*P.length)]);return {faction:fac,units:us.map(x=>({id:x.i})),hand:AI.buildHand(D,fac,r)}};
 let S=E.newGame(D,[army(fa),army(fb)],g,{mission:'tp:'+NM,tpOwner:0,terrain:TERR});let n=0,why='';
 while(S.phase!=='over'&&n++<6000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
  if(!a){why='atascado '+S.phase+'/'+S.sub;break}
  let res;try{res=E.apply(D,S,a)}catch(e){why='EXC '+e.message+' '+(e.stack||'').split('\n')[1];break}
  if(res.error){why='ERR '+res.error+' '+JSON.stringify(a).slice(0,100);break}S=res.state;steps++}
 if(NM==='BLOCK BY BLOCK'&&S.mission.poi.filter(q=>q.type==='Evacuee').length!==3){bad++;console.log('EVAC no colocados g',g)}
const und=Object.values(S.units).filter(u=>!u.deployed&&!u.defeated).length;if(und){bad++;console.log('SIN DESPLEGAR g',g,und,S.mission&&S.mission.name)}
 if(why||S.phase!=='over'){bad++;console.log('FALLA g',g,fa,fb,why||'no termina')}}
console.log('fuzz',N,'partidas, fallos',bad,'pasos',steps);process.exitCode=bad?1:0;
