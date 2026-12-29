// ORÁCULO 901: límites de rangos por formato en Army.validate, independientes de FORMATS del motor (tabla del reglamento B18): Estándar 800 (Cmd 1-2, Op 0-2, Corps 3-6, SF 0-3, Sup 0-3, Heavy 0-2, Flier 0-2), Escaramuza 500 y Recon 600 (Cmd 1, Op 0-1, Corps 2-4, SF 0-2, Sup 0-2, Heavy 0-1). Para cada formato, rango y facción: n=mínimo-1 da error de rango, n=mínimo y n=máximo no lo dan, n=máximo+1 sí
const R='/home/claude/star-wars-legion/';const D=require(R+'data/data.json'),Ar=require(R+'js/army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const T={standard:{Commander:[1,2],Operative:[0,2],Corps:[3,6],'Special Forces':[0,3],Support:[0,3],Heavy:[0,2],Flier:[0,2]},skirmish:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]},recon:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]}};
const FAC=['REBEL','EMPIRE','REPUBLIC','SEPARATIST'];
const pool=(f,rk)=>D.units.map((u,i)=>[u,i]).filter(([u])=>!u.dup_of&&u.faction===f&&u.rank===rk&&!Ar.isMerc(u)&&!(u.kw||[]).some(k=>/^(Detachment|Entourage|Associate|Retinue|Equip|Mercenary)/.test(k))&&!/^(Mandalorian|Ahsoka|Din)/.test(u.name)).map(([u,i])=>i);
const isRk=e=>/^Rango /.test(e);
const rankErrs=r=>(r.errors||[]).filter(isRk);
const build=(f,fmt,rk,n)=>{const units=[];const P={};const take=(r,k)=>{P[r]=P[r]||pool(f,r);const out=[];for(let i=0;i<k;i++){if(P[r][i]===undefined)return null;out.push(P[r][i])}return out};
 const [cmin,cmax]=[0,0];for(const r of Object.keys(T[fmt])){const [mn]=T[fmt][r];const k=r===rk?n:mn;const ids=take(r,k);if(!ids)return null;ids.forEach(id=>units.push({id,upgrades:[]}))}return {format:fmt,faction:f==='REBEL'?'Rebel':f==='EMPIRE'?'Empire':f==='REPUBLIC'?'Republic':'Separatist',limit:T[fmt]===T.standard?1000:undefined,units}};
for(const fmt of Object.keys(T))for(const f of FAC)for(const rk of Object.keys(T[fmt])){const [mn,mx]=T[fmt][rk];
 for(const [n,expectErr] of [[mn-1,true],[mn,false],[mx,false],[mx+1,true]]){if(n<0)continue;const a=build(f,fmt,rk,n);if(!a)continue;let r;try{r=Ar.validate(D,a)}catch(e){chk(fmt+' '+f+' '+rk+' n='+n+': validate lanzó '+e.message,false);continue}
  const re=rankErrs(r);chk(fmt+' '+f+' '+rk+' n='+n+(expectErr?': debe dar error de rango':': NO debe dar error de rango')+' ('+(re[0]||'-')+')',expectErr?re.length>0:re.length===0);tick(expectErr?'error':'ok')}}
console.log('ORÁCULO 901 (límites de rango por formato en validate) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
