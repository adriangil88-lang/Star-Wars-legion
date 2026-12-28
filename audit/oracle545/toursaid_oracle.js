// ORÁCULO 545: peticiones de ayuda de Tours of Duty restantes (Tours.aid): medical_supplies, special_training, strategic_asset, reinforcements, supplies_provisions (D.tours.aid_requests + D.tours.strategic_assets; TOD Rulebook). Esperado calculado aquí:
// M Medical Supplies: coste = max(1, VR de la unidad) SP; sin Setbacks o sin SP → nada; quita 1 Setback (instancia: «Downtrodden 2»→«Downtrodden 1»), luego 1 dado rojo de defensa por cada Setback restante (instancias) y cada BLOCK quita 1 más (dados forzados: todo BLOCK → queda vacío; ningún BLOCK → solo 1 quitado);
// T Special Training: 1 SP, solo si VR actual ≥ VR máx del rango y VR máx < 5, +1 VR máx, una vez por secuencia;
// S Strategic Asset: coste de data.strategic_assets (+costPlus), sin SP nada, máx 1 en Register (2 para Request Assistance y Requisition Special Equipment), idem por sesión;
// P Reinforcements: coste max(1,VR) SP, solo Heavy Weapon/Personnel; Supplies and Provisions: 1 SP (0 si ctx.free), nunca HW/Personnel; sin SP nada.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs'),vm=require('vm');
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const ctx=vm.createContext({Army,console});ctx.root=ctx;vm.runInContext(fs.readFileSync(J+'tours.js','utf8'),ctx);const T=ctx.Tours;
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||13)===0)ok=!ok;if(!ok)viol.push(m)};const tick=k=>cnt[k]=(cnt[k]||0)+1;
const MAXR={Commander:5,Operative:4,Corps:3,'Special Forces':3,Support:3,Heavy:3};
const VRX=xp=>xp>=50?5:xp>=40?4:xp>=25?3:xp>=13?2:xp>=5?1:0; // tabla Exp→VR del reglamento (D.tours.vr_note / oráculos 21 y 42)
const RB=()=>0,RN=()=>0.99;
const unit=(f,rk,any)=>D.units.findIndex(u=>u.faction===f&&u.rank===rk&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img&&!(u.kw||[]).some(k=>/Detachment|Mercenary/.test(k))&&(any||(u.upgrades||{})['Heavy Weapon']!==undefined));
const mk=(f,rk,xp,sp,sb)=>{const Rg=T.newRegister('t',f);Rg.sp=sp;Rg.cp=99999;const uid=unit(f,rk,rk!=='Corps');const o=T.addUnit(D,Rg,uid,'N',{});const d=o.dossier;d.xp=xp;d.setbacks=(sb||[]).slice();return{Rg,d,uid}};
// M
for(const xp of [0,5,13,25]){const vr=VRX(xp);const c=Math.max(1,Math.min(vr,3));
 for(const [lbl,sb] of [['1 setback',['Battle-Shaken']],['3 setbacks',['Battle-Shaken','Scrambled','Depleted']],['stack',['Downtrodden 2','Battle-Shaken']]]){
  const a=mk('REBEL','Corps',xp,c,sb);const n0=sb.reduce((s,x)=>s+(/ (\d+)$/.test(x)?+/ (\d+)$/.exec(x)[1]:1),0);
  const r=T.aid(D,a.Rg,'medical_supplies',{id:a.d.id},RN,{});tick('M');
  chk('M xp'+xp+' '+lbl+' sin BLOCK: ok, coste '+c+' SP, quita 1 → quedan '+(n0-1),r.ok&&a.Rg.sp===0&&a.d.setbacks.reduce((s,x)=>s+(/ (\d+)$/.test(x)?+/ (\d+)$/.exec(x)[1]:1),0)===n0-1);
  const b=mk('REBEL','Corps',xp,c,sb);T.aid(D,b.Rg,'medical_supplies',{id:b.d.id},RB,{});chk('M xp'+xp+' '+lbl+' todo BLOCK: queda vacío',b.d.setbacks.length===0);
  const z=mk('REBEL','Corps',xp,c-1,sb);const rz=T.aid(D,z.Rg,'medical_supplies',{id:z.d.id},RN,{});chk('M xp'+xp+' '+lbl+' SP insuficiente ('+(c-1)+'<'+c+') → nada',!rz.ok&&z.d.setbacks.length===sb.length&&z.Rg.sp===c-1)}
 const e=mk('REBEL','Corps',xp,9,[]);chk('M xp'+xp+' sin Setbacks → nada y sin cobrar',!T.aid(D,e.Rg,'medical_supplies',{id:e.d.id},RN,{}).ok&&e.Rg.sp===9)}
// T
for(const f of ['REPUBLIC','REBEL','EMPIRE'])for(const [rk,mx] of [['Corps',3],['Commander',5],['Operative',4]]){if(unit(f,rk,rk!=='Corps')<0)continue;
 const xpMax=mx===3?25:mx===4?40:50;
 const ok=mk(f,rk,xpMax,2,[]);const u={};const r=T.aid(D,ok.Rg,'special_training',{id:ok.d.id},RN,u);tick('T');
 chk('T '+rk+' VR máx '+mx+' con XP '+xpMax+': '+(mx<5?'ok +1 VR máx, −1 SP':'rechazado (tope VR5)'),mx<5?(r.ok&&ok.Rg.sp===1&&ok.d.vrBonus===1):(!r.ok&&ok.Rg.sp===2));
 if(mx<5){chk('T '+rk+' segunda vez misma sesión rechazada',!T.aid(D,ok.Rg,'special_training',{id:ok.d.id},RN,u).ok&&ok.Rg.sp===1);}
 const lo=mk(f,rk,xpMax-5,2,[]);chk('T '+rk+' sin VR máximo → rechazado',!T.aid(D,lo.Rg,'special_training',{id:lo.d.id},RN,{}).ok&&lo.Rg.sp===2);
 const ns=mk(f,rk,xpMax,0,[]);chk('T '+rk+' sin SP → rechazado',!T.aid(D,ns.Rg,'special_training',{id:ns.d.id},RN,{}).ok)}
// S
for(const a of D.tours.strategic_assets){const dbl=/^(Request Assistance|Requisition Special Equipment)$/.test(a.name);const s=mk('REBEL','Corps',0,20,[]);tick('S');
 const sp0=s.Rg.sp;const r1=T.aid(D,s.Rg,'strategic_asset',{asset:a.name},RN,{});chk('S '+a.name+' coste '+a.cost+' SP',r1.ok&&s.Rg.sp===sp0-a.cost);
 const r2=T.aid(D,s.Rg,'strategic_asset',{asset:a.name},RN,{});chk('S '+a.name+' 2.ª copia '+(dbl?'permitida':'rechazada'),r2.ok===dbl);
 const r3=T.aid(D,s.Rg,'strategic_asset',{asset:a.name},RN,{});chk('S '+a.name+' 3.ª copia rechazada',!r3.ok);
 const n=mk('REBEL','Corps',0,a.cost-1,[]);chk('S '+a.name+' sin SP suficiente → nada',!T.aid(D,n.Rg,'strategic_asset',{asset:a.name},RN,{}).ok&&n.Rg.assets.length===0);
 const cp=mk('REBEL','Corps',0,a.cost+1,[]);cp.Rg.costPlus={[a.name]:1};const rc=T.aid(D,cp.Rg,'strategic_asset',{asset:a.name},RN,{});chk('S '+a.name+' costPlus +1 → '+(a.cost+1)+' SP',rc.ok&&cp.Rg.sp===0)}
chk('S asset inexistente → nada',!T.aid(D,mk('REBEL','Corps',0,9,[]).Rg,'strategic_asset',{asset:'Nope'},RN,{}).ok);
// P
{const up=t=>D.upgrades.findIndex(x=>x&&!x.retired&&x.type===t&&!(x.bul>=1)&&Army.upgradeAllowed(x,D.units[unit('REBEL','Corps')]));
 const hw=up('Heavy Weapon'),pe=up('Personnel'),gr=up('Grenades'),ge=up('Gear');tick('P');
 chk('datos P: HW '+hw+' Personnel '+pe+' Grenades '+gr+' Gear '+ge,[hw,pe,gr,ge].every(x=>x>=0));
 for(const xp of [0,5,13,25]){const vr=VRX(xp);const c=Math.max(1,vr);
  for(const [nm,k] of [['HW',hw],['Personnel',pe]]){const s=mk('REBEL','Corps',xp,c,[]);s.Rg.cp=99999;const r=T.aid(D,s.Rg,'reinforcements',{id:s.d.id,upgrade:k},RN,{});chk('P reinf '+nm+' xp'+xp+' coste '+c,r.ok&&s.Rg.sp===0&&s.d.upgrades.includes(k));
   const l=mk('REBEL','Corps',xp,c-1,[]);chk('P reinf '+nm+' xp'+xp+' sin SP → nada',!T.aid(D,l.Rg,'reinforcements',{id:l.d.id,upgrade:k},RN,{}).ok&&l.d.upgrades.length===0)}
  for(const [nm,k] of [['Grenades',gr],['Gear',ge]]){const s=mk('REBEL','Corps',xp,5,[]);chk('P reinf '+nm+' rechazado (solo HW/Personnel)',!T.aid(D,s.Rg,'reinforcements',{id:s.d.id,upgrade:k},RN,{}).ok&&s.Rg.sp===5)}}
 for(const [nm,k,ex] of [['Grenades',gr,true],['Gear',ge,true],['HW',hw,false],['Personnel',pe,false]]){const s=mk('REBEL','Corps',13,3,[]);const r=T.aid(D,s.Rg,'supplies_provisions',{id:s.d.id,upgrade:k},RN,{});chk('P supply '+nm+(ex?' permitido, 1 SP':' rechazado'),ex?(r.ok&&s.Rg.sp===2):(!r.ok&&s.Rg.sp===3));
  if(ex){const f=mk('REBEL','Corps',13,3,[]);chk('P supply '+nm+' gratis (ctx.free) 0 SP',T.aid(D,f.Rg,'supplies_provisions',{id:f.d.id,upgrade:k,free:1},RN,{}).ok&&f.Rg.sp===3);const z=mk('REBEL','Corps',13,0,[]);chk('P supply '+nm+' sin SP → nada',!T.aid(D,z.Rg,'supplies_provisions',{id:z.d.id,upgrade:k},RN,{}).ok)}}}
for(const k of ['M','T','S','P'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=1);
console.log('ORÁCULO 545 (Tours of Duty: peticiones de ayuda — Medical Supplies, Special Training, Strategic Asset, Reinforcements, Supplies and Provisions): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: efecto en partida de los Strategic Assets; «una vez por secuencia» solo en special_training/active_recruiting/assets (el registro de `used` lo lleva la UI); selección de Setback con ctx.setback; una sola facción/rango muestreada');
