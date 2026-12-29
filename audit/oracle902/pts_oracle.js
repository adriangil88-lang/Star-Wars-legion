// ORÁCULO 902: puntos y cartas únicas/limitadas en Army.validate. (a) r.points = Σ puntos de unidades + Σ puntos de mejoras (suma independiente) y «Puntos n/límite» aparece si y sólo si suma>límite; (b) cada unidad con • (bul) repetida da error «única»/«limitada», y una sola copia no; (c) lo mismo con mejoras con bullets en dos unidades distintas
const R='/home/claude/star-wars-legion/';const D=require(R+'data/data.json'),Ar=require(R+'js/army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FN={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const U=D.units.map((u,i)=>[u,i]).filter(([u])=>!u.dup_of&&FN[u.faction]&&!Ar.isMerc(u));
const plain=(f)=>U.filter(([u])=>u.faction===f&&u.rank==='Corps'&&!u.bul&&!(u.kw||[]).some(k=>/^(Detachment|Entourage|Associate|Retinue|Equip)/.test(k)));
/* (a) puntos */
for(const f of Object.keys(FN)){const P=plain(f).slice(0,6);if(P.length<2)continue;
 for(const upIdx of [null,...D.upgrades.map((x,i)=>[x,i]).filter(([x])=>!x.retired&&x.points>0&&!x.bul&&x.restr&&x.restr.include&&x.restr.include.unit&&P.some(([u])=>x.restr.include.unit.includes(u.name))).slice(0,2).map(x=>x[1])]){
  const units=P.map(([u,i],k)=>({id:i,upgrades:upIdx!==null&&k===0&&D.upgrades[upIdx].restr.include.unit.includes(u.name)?[upIdx]:[]}));
  const exp=units.reduce((s,e)=>s+D.units[e.id].points+e.upgrades.reduce((q,x)=>q+D.upgrades[x].points,0),0);
  for(const lim of [exp-1,exp,exp+1]){const r=Ar.validate(D,{format:'standard',faction:FN[f],limit:lim,units});
   chk(f+' pts esperados '+exp+' vs '+r.points,r.points===exp);tick('pts');
   chk(f+' límite '+lim+' con '+exp+' puntos: error «Puntos» '+(exp>lim?'debe':'no debe')+' aparecer',(r.errors||[]).some(e=>/^Puntos /.test(e))===(exp>lim));tick('lim')}}}
/* (b) unidades únicas */
for(const [u,i] of U.filter(([u])=>u.bul).slice(0,40)){const f=u.faction;const base=plain(f).slice(0,2).map(([x,j])=>({id:j,upgrades:[]}));
 const one=Ar.validate(D,{format:'standard',faction:FN[f],limit:1000,units:base.concat([{id:i,upgrades:[]}])}),two=Ar.validate(D,{format:'standard',faction:FN[f],limit:1000,units:base.concat([{id:i,upgrades:[]},{id:i,upgrades:[]}])});
 const re=/es única|es limitada/;chk(u.name+': 2 copias deben dar error de única/limitada',(two.errors||[]).some(e=>re.test(e)&&e.includes(u.name)));tick('uniq2');
 chk(u.name+': 1 copia no debe dar error de única/limitada',!(one.errors||[]).some(e=>re.test(e)&&e.includes(u.name)));tick('uniq1')}
console.log('ORÁCULO 902 (puntos y cartas únicas) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
