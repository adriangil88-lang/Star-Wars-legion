// ORÁCULO 593: Impervious (reduce en 1 la Pierce X, mínimo 0), Immune: Melee Pierce (ignora Pierce solo en melee) y Duelist (en melee, tras gastar Dodge ignora Pierce). Atacantes: Vader (Pierce 3 melee), Chewbacca Rebelde (Bowcaster Pierce 1 a distancia). Defensores: Mandalorian Hunter, BX-Series Droid Commandos (Impervious), Agent Kallus (Immune: Melee Pierce), Wookiee Warriors (Duelist) con y sin Dodge.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,k,optAim,melee,dod){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=melee?0.2:2.5,hi=melee?10:60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<(melee?0.001:3))lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=k;S.units[b].tokens.dodge=dod||0;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=na?0.1:0.01};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits,crits:sm.crits,pierce:sm.pierce,blocks:sm.blocks,wounds:sm.wounds,pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}
const U=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
const VD=D.units.findIndex(u=>u.name==='Darth Vader'&&u.faction==='EMPIRE'&&u.img&&!u.dup_of&&(u.weapons||[]).some(w=>w.n==="Vader's Lightsaber")),CWB=U('Chewbacca','REBEL',u=>(u.kw||[]).includes('Guardian 3')),MH=U('Mandalorian Hunter','REBEL'),BX=U('BX-Series Droid Commandos','SEPARATIST'),KAL=U('Agent Kallus','EMPIRE'),WW=U('Wookiee Warriors','REBEL');
const kwHas=(i,re)=>(D.units[i].kw||[]).some(k=>re.test(k));
if([VD,CWB,MH,BX,KAL,WW].some(x=>x<0))chk('unidades '+[VD,CWB,MH,BX,KAL,WW],false);else{
 chk('precondiciones de datos (Impervious/Immune: Melee Pierce/Duelist, sin Immune: Pierce)',kwHas(MH,/^Impervious$/)&&kwHas(BX,/^Impervious$/)&&kwHas(KAL,/^Immune: Melee Pierce$/)&&kwHas(WW,/^Duelist$/)&&![MH,BX,KAL,WW].some(i=>kwHas(i,/^Immune: Pierce$/)));
 const T=(m,x,e,k)=>{tick(k);if(x.err)chk(m+' '+x.err,false);else chk(m+': Pierce '+e+' (motor '+x.pierce+')',x.pierce===e)};
 T('Vader (Pierce 3) vs Mandalorian Hunter (Impervious)',run(VD,MH,"Vader's Lightsaber",0,undefined,true),2,'I');
 T('Vader (Pierce 3) vs BX-Series (Impervious)',run(VD,BX,"Vader's Lightsaber",0,undefined,true),2,'I');
 T('Vader (Pierce 3) vs Kallus (Immune: Melee Pierce) en melee',run(VD,KAL,"Vader's Lightsaber",0,undefined,true),0,'M');
 T('Chewbacca (Bowcaster Pierce 1, a distancia) vs Kallus (Immune: Melee Pierce)',run(CWB,KAL,"Chewbacca's Bowcaster",0,undefined,false),1,'M');
 T('Chewbacca (Pierce 1) vs Mandalorian Hunter (Impervious): 1−1',run(CWB,MH,"Chewbacca's Bowcaster",0,undefined,false),0,'I');
 T('Vader (Pierce 3) vs Wookiee Warriors (Duelist) sin Dodge',run(VD,WW,"Vader's Lightsaber",0,undefined,true,0),3,'D');
 T('Vader (Pierce 3) vs Wookiee Warriors (Duelist) con Dodge gastado',run(VD,WW,"Vader's Lightsaber",0,undefined,true,1),0,'D');
 T('Chewbacca (Pierce 1, a distancia) vs Wookiee Warriors (Duelist) con Dodge: solo melee',run(CWB,WW,"Chewbacca's Bowcaster",0,undefined,false,1),1,'D')}
chk('cobertura '+JSON.stringify(cnt),cnt.I===3&&cnt.M===2&&cnt.D===3);
console.log('ORÁCULO 593 (Impervious, Immune: Melee Pierce, Duelist): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Makashi Mastery (pregunta al jugador), Duelist con Thrawn/Mandalorian Warriors (defensa roja), Impervious con Pierce de Guardian, Impervious/Immune con Armor e Impact, Duelist con Dodge de carta');
