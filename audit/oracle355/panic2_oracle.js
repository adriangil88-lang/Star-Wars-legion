// Oráculo 355: Coraje efectivo ampliado: Inspiring Presence (24"), Disgraced (12"), Imperial Remnant (tope 12"), Field Commander con token, Command Vehicle X, Gang Boss, Self-Preservation (Afiliación), Self-Serving/Faltering/Feared, Irregulars, Tours (+cour), courDash
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),M=require(J+'/mission.js'),G=require(J+'/geometry.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%97===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||355;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));const pick=a=>a[ri(0,a.length-1)];
const R=27/25.4/2;
const noKw=/Field Commander|Command Vehicle|Self-Preservation|Feared|Faltering|Self-Serving|Disgraced|Incognito|Inspiring/;
const plain=u=>G.baseKey(u)==='small'&&u.img&&!u.dup_of&&!(u.kw||[]).some(k=>noKw.test(k));
const all=D.units.map((u,i)=>[u,i]).filter(([u])=>plain(u));
const us=all.filter(([u])=>typeof u.courage==='number'&&u.courage>0&&u.rank!=='Commander').map(x=>x[1]);
const cm=all.filter(([u])=>u.rank==='Commander').map(x=>x[1]);
const nc=all.filter(([u])=>u.rank!=='Commander'&&typeof u.courage==='number').map(x=>x[1]);
const IP=D.upgrades.findIndex(x=>x&&x.name==='Inspiring Presence'),GB=D.upgrades.findIndex(x=>x&&x.name==='Gang Boss');
chk('P0 pools e índices de mejora',us.length>20&&cm.length>10&&nc.length>20&&IP>=0&&GB>=0);
const num=c=>typeof c==='number';const cnt={};
for(let i=0;i<6000;i++){
 const ud=pick(us),du=D.units[ud];const kind=pick(['cmd','cmd','ip','dis','remn','fc','cv','gb','feared','faltV','sp','ss','irreg','dash','tours']);
 const sameF=rnd()<.8;
 const pool=(kind==='fc'||kind==='cv'||kind==='gb')?nc:cm;
 let vd=pick(pool);if(sameF){const f=pool.filter(j=>D.units[j].faction===du.faction);if(f.length)vd=pick(f)}
 const dv=D.units[vd];
 const bf=kind==='irreg'?'irreg':kind==='remn'?'remnant':'x';
 const u={def:ud,owner:0,deployed:true,defeated:false,minis:[{dead:false,x:10,y:10,ang:0}],tokens:{suppression:0},cbonus:rnd()<.2?1:0};
 const v={def:vd,owner:rnd()<.92?0:1,deployed:true,defeated:false,minis:[{dead:false,x:0,y:10,ang:0}],tokens:{suppression:0},kwAdd:[],upgrades:[]};
 let tc=0;if(kind==='tours'){tc=ri(1,2);u.tours={cour:tc}}
 if(kind==='ss')u.tours={trait:'Self-Serving'};if(kind==='ss'&&rnd()<.5)u.tours={comm:['Faltering Loyalty']};
 if(kind==='feared')v.tours={high:'Feared Not Respected'};if(kind==='faltV')v.tours={atrait:'Faltering Loyalty'};
 if(kind==='dash')u.courDash=true;
 if(kind==='ip')v.upgrades=[IP];if(kind==='dis')v.kwAdd=['Disgraced'];
 if(kind==='fc'){v.kwAdd=['Field Commander'];v.cmdTok=rnd()<.8}
 if(kind==='cv')v.kwAdd=['Command Vehicle '+ri(2,4)];
 if(kind==='gb'){v.kwAdd=['Command Vehicle '+ri(2,4)];v.upgrades=[GB];if(rnd()<.5)u.aff='Raiders'}
 if(kind==='sp'){u.kwAdd=['Self-Preservation'];u.aff=pick(['A1','A2']);v.aff=rnd()<.5?u.aff:'A3'}
 if(kind!=='sp'&&kind!=='gb'&&rnd()<.3){u.aff=pick(['A1','A2']);v.aff=rnd()<.5?u.aff:'A3'}
 // rango efectivo esperado
 let rng=kind==='ip'?24:kind==='dis'?12:18;if(kind==='remn')rng=12;
 const d=rnd()<.7?rng*(.4+rnd()*.58)+2*R:rng+2*R+rnd()*8*rnd();const gap=d-2*R;
 if(Math.abs(gap-rng)<0.06||Math.abs(gap-12)<0.06&&kind==='remn')continue;
 v.minis[0].x=10+d;
 const S={round:2,players:[{bf:'x'},{bf:'x'}],units:{u,v},mission:{poi:[]},terrain:[]};S.players[0].bf=bf;
 // modelo esperado
 const base0=(u.courDash?null:du.courage+(u.tours&&u.tours.cour||0));
 let exp;
 if(base0===null)exp=null;else{
  exp=base0+u.cbonus;
  const blocked=u.tours&&(u.tours.trait==='Self-Serving'||(u.tours.comm||[]).includes('Faltering Loyalty'));
  const vFeared=v.tours&&(v.tours.high==='Feared Not Respected'||v.tours.atrait==='Faltering Loyalty');
  const sameAF=du.faction===dv.faction||(!!(u.aff||du.aff)&&(u.aff||du.aff||null)===(v.aff||dv.aff||null));
  let vc=null,applies=false;
  if(!blocked&&v.owner===0&&bf!=='irreg'&&!vFeared){
   const isCmd=dv.rank==='Commander';
   const fc=kind==='fc'&&v.cmdTok&&sameAF;
   const cvn=kind==='cv'||kind==='gb'?+v.kwAdd[0].split(' ')[2]:0;
   const gb=kind==='gb'&&(u.aff||du.aff)!=='Raiders';
   const cvOk=cvn>0&&sameAF&&!gb;
   let allowed=isCmd||fc||cvOk;
   if(allowed&&kind==='sp'&&(u.aff||du.aff||null)!==(v.aff||dv.aff||null))allowed=false;
   if(allowed&&gap<=rng+0.001){applies=true;
    if(isCmd)vc=dv.courage;else if(fc)vc=2;else vc=cvn;
    // cbase de V (+tours) no aplica: V.tours solo en casos feared/faltV
   }}
  if(applies){if(vc===null||vc==='-'||vc===undefined||vc==='')exp=Infinity;else if(vc>exp)exp=vc}}
 const ctx='#'+i+' '+kind+' c='+du.courage+' d='+d.toFixed(1)+' ⇒ '+exp;
 let got;try{got=M.panicCourage(D,u,S)}catch(e){V.push(ctx+' lanzó '+e.message);continue}
 chk('C '+ctx+' (obtuvo '+got+')',exp===null?got===null:got===exp);
 cnt[kind]=(cnt[kind]||0)+(exp===Infinity||(exp!==null&&exp>base0+u.cbonus)?1:0);
 if(exp!==null){for(const sup of[Math.max(0,2*exp-1),2*exp,2*exp+1].map(x=>Math.min(x,40))){u.tokens.suppression=sup;const e=Number.isFinite(exp)?sup>=2*exp&&sup>=2*(base0+u.cbonus):false;chk('P '+ctx+' sup='+sup,M.panicked(D,u,S)===e)}}
 else{u.tokens.suppression=9;chk('P '+ctx+' sin Coraje ⇒ no Pánico',M.panicked(D,u,S)===false)}
}
U.push('veces que el Comandante/Field Commander/Command Vehicle mejora el Coraje por tipo: '+JSON.stringify(cnt));
U.push('no modelado: Hondo Ohnaka/Ohnaka Gang, DARING RESCUE (+1 Coraje), kwLost, V.rank override, Coraje de V con Tours propios');
console.log('ORÁCULO 355 (Coraje efectivo ampliado: auras, rangos, Afiliación, Tours): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
