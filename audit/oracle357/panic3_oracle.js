// Oráculo 357: Coraje efectivo: Hondo Ohnaka (Ohnaka Gang/Raiders), DARING RESCUE (+1 con VIP o Holding Cell a ≤3"), Tours propios del Comandante/Hondo (+cour, courDash)
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),M=require(J+'/mission.js'),G=require(J+'/geometry.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%89===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||357;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));const pick=a=>a[ri(0,a.length-1)];
const R=27/25.4/2;
const noKw=/Field Commander|Command Vehicle|Self-Preservation|Feared|Faltering|Self-Serving|Disgraced|Incognito|Inspiring/;
const plain=u=>G.baseKey(u)==='small'&&u.img&&!u.dup_of&&!(u.kw||[]).some(k=>noKw.test(k));
const all=D.units.map((u,i)=>[u,i]).filter(([u])=>plain(u));
const us=all.filter(([u])=>typeof u.courage==='number'&&u.courage>0&&u.rank!=='Commander').map(x=>x[1]);
const cm=all.filter(([u])=>u.rank==='Commander').map(x=>x[1]);
const hondos=D.units.map((u,i)=>[u,i]).filter(([u])=>u.name==='Hondo Ohnaka'&&G.baseKey(u)==='small').map(x=>x[1]);
chk('P0 pools',us.length>20&&cm.length>10&&hondos.length>=3);
const st={};
for(let i=0;i<6000;i++){
 const kind=pick(['hondo','hondoNo','cmdT','cmdDash','vip','cell','cellFar','cellDead','rescueCmd','plain']);
 const ud=pick(us),du=D.units[ud];
 const vd=kind.startsWith('hondo')?pick(hondos):pick(cm),dv=D.units[vd];
 const u={def:ud,owner:0,deployed:true,defeated:false,minis:[{dead:false,x:10,y:10,ang:0}],tokens:{suppression:0},cbonus:rnd()<.2?1:0};
 const v={def:vd,owner:0,deployed:true,defeated:false,minis:[{dead:false,x:0,y:10,ang:0}],tokens:{suppression:0},kwAdd:[],upgrades:[]};
 const bf=kind==='hondo'||kind==='hondoNo'?'ohnaka':'x';
 let vt=0,vdash=false;
 if(kind==='hondo'||kind==='hondoNo'||kind==='cmdT'||kind==='rescueCmd'){vt=ri(0,3);if(vt)v.tours={cour:vt}}
 if(kind==='cmdDash'){vdash=true;v.courDash=true}
 if(kind==='hondo'&&rnd()<.15){vdash=true;v.courDash=true}
 if(kind==='hondo'){u.aff='Raiders'}else if(kind==='hondoNo'){u.aff=rnd()<.5?'Other':undefined}
 const S={round:2,players:[{bf},{bf:'x'}],units:{u,v},mission:{poi:[]},terrain:[]};
 let rescue=0,rescueMission=kind==='vip'||kind==='cell'||kind==='cellFar'||kind==='cellDead'||kind==='rescueCmd';
 if(rescueMission){S.mission={name:'tp:DARING RESCUE',poi:[]};
  if(kind==='vip'){const holder=rnd()<.7?'u':'v';S.mission.poi.push({id:'p0',type:'VIP',x:50,y:50,holder,destroyed:false});rescue=holder==='u'?1:0}
  else if(kind!=='rescueCmd'){const gap=kind==='cellFar'?3+R+.3+rnd()*5:rnd()*2.9;const dx=1+R+gap;S.mission.poi.push({id:'p0',type:'Holding Cell',x:10+(rnd()<.5?dx:-dx),y:10,destroyed:kind==='cellDead'});rescue=kind==='cell'?1:0;}
  else{S.mission.poi.push({id:'p0',type:'Holding Cell',x:10+R+1+1,y:10,destroyed:false});rescue=1}}
 else if(rnd()<.2){S.mission={name:'tp:OTHER',poi:[{id:'p0',type:'Holding Cell',x:12,y:10,destroyed:false}]}}
 const d=rnd()<.7?18*(.3+rnd()*.68)+2*R:18+2*R+rnd()*8;const gap=d-2*R;if(Math.abs(gap-18)<0.06)continue;v.minis[0].x=10+d;
 // modelo: Coraje base + cbonus + rescate, luego aura (Comandante: su Coraje base+Tours; Hondo: igual en Ohnaka con Raiders; courDash ⇒ Infinity)
 let exp=du.courage+u.cbonus+rescue;
 const inR=gap<=18.001;
 const aura=inR&&(dv.rank==='Commander'||(kind==='hondo'&&u.aff==='Raiders'&&bf==='ohnaka'));
 if(aura){if(vdash)exp=Infinity;else{const vc=dv.courage+vt;if(typeof dv.courage!=='number'&&dv.courage!==0)exp=Infinity;else if(vc>exp)exp=vc}}
 const ctx='#'+i+' '+kind+' c='+du.courage+' d='+d.toFixed(1)+' vt='+vt+' ⇒ '+exp;
 let got;try{got=M.panicCourage(D,u,S)}catch(e){V.push(ctx+' lanzó '+e.message);continue}
 chk('C '+ctx+' (obtuvo '+got+')',got===exp);
 if(exp>du.courage+u.cbonus)st[kind]=(st[kind]||0)+1;
 for(const sup of[Math.max(0,2*exp-1),2*exp,2*exp+1].map(x=>Math.min(x,40))){u.tokens.suppression=sup;const e=Number.isFinite(exp)?sup>=2*exp&&sup>=2*(du.courage+u.cbonus):false;chk('P '+ctx+' sup='+sup,M.panicked(D,u,S)===e)}
}
U.push('veces que el efecto sube el Coraje por tipo: '+JSON.stringify(st));
U.push('no modelado: kwLost, V.rank override, Coraje de unidades con base distinta de small');
console.log('ORÁCULO 357 (Coraje: Hondo, DARING RESCUE, Tours del Comandante): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
