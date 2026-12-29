// ORÁCULO 891: «Fixed: Rear» y «Fixed: Sides» (FAQ: el defensor debe tener al menos una peana parcialmente dentro de UNO de los arcos indicados del atacante)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const RT=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const norm=a=>((a%360)+540)%360-180;
const up=n=>D.upgrades.findIndex(u=>u.name===n);
function elig(ai,ups,ang,th){const S=E.newGame(D,[{faction:'Republic',units:[{id:ai,upgrades:ups}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[a].minis.forEach((m,i)=>{m.x=20+i*0.05;m.y=20;m.ang=ang*Math.PI/180});const r=Math.PI*th/180;S.units[b].minis.forEach((m,i)=>{m.x=20+7*Math.cos(r)+i*0.05;m.y=20+7*Math.sin(r);m.ang=0});S.round=1;S.cur={uid:a,actions:2,done:[]};
 try{const po=At.poolOptions(D,S,a,b);return po.ok?{e:po.eligible,S,a}:{err:po.reason}}catch(e){return {err:String(e)}}}
const cases=[['T-47 Airspeeder',['AX-108 "Ground Buzzer"'],'Rear'],['T-47 Airspeeder',['MO/DK Power Harpoon'],'Rear'],['Raddaugh Gnasp Fluttercraft',['Gnasp Gunner'],'Rear'],['A-A5 Speeder Truck',['Door Gunners'],'Sides']];
for(const [un,uns,kind] of cases){const ai=nm(un);if(ai<0){chk('unidad '+un+' existe',false);continue}const ids=uns.map(up);if(ids.some(i=>i<0)){chk('mejoras '+uns+' existen',false);continue}
 const ang=0;let seenW=false;const ref=elig(ai,ids,ang,kind==='Rear'?180:90);if(ref.err){chk(un+' referencia: '+ref.err,false);continue}
 for(const th of [0,30,60,90,120,150,180,210,240,270,300,330]){let r=elig(ai,ids,ang,th);tick('R');if(r.err){if(!/alcance|LOS|arco/i.test(r.err)){chk(un+' error inesperado '+r.err,false);continue}r={e:[],S:ref.S,a:ref.a}}
  const S=r.S,A=S.units[r.a];const ws=At.weaponsOf?At.weaponsOf(D,A):null;
  const fx=(ws||[]).map((w,i)=>({w,i})).filter(x=>(x.w.kw||[]).includes('Fixed: '+kind));if(!fx.length&&ws){chk(un+' tiene arma Fixed: '+kind+' ('+uns+')',false);break}seenW=true;
  const rel=Math.abs(norm(th-ang));const inArc=kind==='Rear'?rel>=135:rel>=45&&rel<=135;
  for(const f of fx){const has=r.e.some(x=>x.weapons.includes(f.i));
   if(inArc&&((kind==='Rear'&&rel>=150)||(kind==='Sides'&&rel>=60&&rel<=120)))chk(un+' '+f.w.n+' (Fixed: '+kind+') th '+th+' rel '+rel+': elegible',has);
   if(!inArc&&((kind==='Rear'&&rel<=120)||(kind==='Sides'&&(rel<=30||rel>=150))))chk(un+' '+f.w.n+' (Fixed: '+kind+') th '+th+' rel '+rel+': NO elegible',!has)}}
 chk(un+' '+uns+': se pudo evaluar',seenW)}
console.log('ORÁCULO 891 (Fixed: Rear/Sides) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,8).join('\n'):'SIN VIOLACIONES');
