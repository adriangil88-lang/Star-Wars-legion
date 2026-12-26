// ORÁCULO 364: Army.validate con e.tours (ranuras extra, Flexible Response, AEU). Modelo independiente de capacidad de ranuras.
global.window=global;const D=require('../../data/data.json'),A=require('../../js/army.js');
let seed=+(process.env.SEED||364)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;
const ok=(c,m)=>{n++;if(MUT&&(++k%41===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const pick=a=>a[Math.floor(r()*a.length)];
const units=D.units.map((u,i)=>[u,i]).filter(([u])=>u.dup_of==null&&!u.retired&&!u.old&&u.img&&u.upgrades&&(u.rank==='Corps'||u.rank==='Special Forces'||u.rank==='Heavy'||u.rank==='Support')&&!/Ewok|IG-11/.test(u.name));
const plain=D.upgrades.map((x,i)=>[x,i]).filter(([x])=>!x.retired&&!/^•/.test(x.name)&&!x.bul&&!/upgrade (icon|slot)|even if they do not/i.test(x.txt||''));
const TYPES=['Training','Grenades','Gear','Comms','Personnel','Armament','Heavy Weapon','Hardpoint'];
const errsOf=(army,i)=>A.validate(D,army).errors;
for(let it=0;it<6000;it++){
  const [u,id]=pick(units);const T=pick(TYPES);const printed=(u.upgrades||{})[T]||0;
  const cand=plain.filter(([x])=>x.type===T&&A.upgradeAllowed(x,u,false,[],null,null));
  if(cand.length<3)continue;
  const nUp=Math.min(cand.length,1+Math.floor(r()*4));const chosen=[];const pool=cand.slice();
  while(chosen.length<nUp&&pool.length)chosen.push(pool.splice(Math.floor(r()*pool.length),1)[0][1]);
  const sl=r()<.5?Math.floor(r()*3):0;
  const e={id,upgrades:chosen,tours:sl?{slots:{[T]:sl},kw:[]}:undefined};
  const army={faction:'Rebel',format:'standard',limit:2000,units:[e]};
  const errs=A.validate(D,army).errors.join('|');
  const cap=printed+sl;const used=chosen.length;
  const hasErr=new RegExp('ranuras '+T+' \\d+/\\d+').test(errs);
  ok(hasErr===(used>cap),`${u.name} ${T} usadas ${used} cap ${cap} err=${hasErr} :: ${errs.slice(0,160)}`);
  if(hasErr){const m=new RegExp('ranuras '+T+' (\\d+)/(\\d+)').exec(errs);ok(+m[1]===used&&+m[2]===cap,`cifras ${m[0]} esp ${used}/${cap}`)}
  // Flexible Response N: debe equipar N mejoras
  const N=1+Math.floor(r()*3);const f={id,upgrades:chosen.slice(0,Math.floor(r()*3)),tours:{kw:['Flexible Response '+N],slots:{}}};
  const e2=A.validate(D,{faction:'Rebel',format:'standard',limit:2000,units:[f]}).errors.join('|');
  ok(/Flexible Response, debe equipar/.test(e2)===(f.upgrades.length<Math.max(N,...(u.kw||[]).map(k=>(/^Flexible Response (\d+)$/.exec(k)||[0,0])[1]*1))),`FR ${u.name} N=${N} eq=${f.upgrades.length}`);
}
// AEU: no cuenta para el máximo de su Rango
for(let it=0;it<400;it++){
  const [u,id]=pick(units.filter(([x])=>x.rank==='Heavy'||x.rank==='Support'));const cnt=1+Math.floor(r()*5);
  const aeu=Math.floor(r()*(cnt+1));const us=[];for(let i=0;i<cnt;i++)us.push({id,upgrades:[],tours:i<aeu?{aeu:1,kw:[],slots:{}}:undefined});
  const rep=A.validate(D,{faction:'Rebel',format:'standard',limit:99999,units:us});
  const base=A.validate(D,{faction:'Rebel',format:'standard',limit:99999,units:Array.from({length:12},()=>({id,upgrades:[]}))}).errors.join('|');
  const mm=new RegExp(u.rank+': (\\d+)>(\\d+)').exec(base);const M=mm?+mm[2]:99;
  const got=new RegExp(u.rank+': (\\d+)>(\\d+)').exec(rep.errors.join('|'));
  ok(!!got===(cnt-aeu>M),`aeu ${u.rank} cnt ${cnt} aeu ${aeu} M ${M} got ${got&&got[0]}`);
}
console.log(`ORÁCULO 364 (Tours en validate) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 0');
