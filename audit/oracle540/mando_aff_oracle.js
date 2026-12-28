// ORÁCULO 540: Battle Force Mandalorian Clans — afiliación común (rules_fr de data: «Toutes unités avec même affiliation que >=1 unité P ou O»). Esperado desde data (campo u.aff fijo de cada unidad, Commander/Operative exentos).
// A1 Commander C (aff A fija) + unidad no C/O U (aff B fija, permitida en la BF): error «Afiliación» ⇔ B≠A; A2 con dos Comandantes de distinta afiliación C1,C2 y U con aff = la de C2 → sin error (basta una); A3 con U de afiliación ajena a ambos → error. Solo se mira el error «misma Afiliación».
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%7===0)ok=!ok;if(!ok)viol.push(m)};
const bf=D.battleforces.find(b=>b.id==='mando');
const idsOf=x=>D.units.map((u,i)=>({u,i})).filter(y=>y.u.name===x.name&&(!x.title||y.u.title===x.title)&&y.u.faction==='MERCENARY'&&!y.u.retired).map(y=>y.i);
const inBf=new Set();for(const k in bf.units_en)for(const x of bf.units_en[k])idsOf(x).forEach(i=>inBf.add(i));
const V=ids=>Army.validate(D,{faction:'Mercenary',battleForce:'mando',format:'standard',units:ids.map(id=>({id}))});const af=r=>r.errors.filter(e=>/misma Afiliación/.test(e));
const fixed=i=>D.units[i].aff||null;
const C=[...inBf].filter(i=>D.units[i].rank==='Commander'&&fixed(i)),O=[...inBf].filter(i=>D.units[i].rank==='Operative'&&fixed(i));
const U=[...inBf].filter(i=>!['Commander','Operative'].includes(D.units[i].rank)&&fixed(i));
for(const c of C.concat(O))for(const u of U){const A=fixed(c),B=fixed(u);const r=V([c,u]);const k=A===B?'A1same':'A1diff';cnt[k]=(cnt[k]||0)+1;
 chk('A1 '+D.units[c].name+' ['+A+'] + '+D.units[u].name+' ['+B+']: '+(A===B?'sin':'con')+' error de Afiliación: '+JSON.stringify(af(r)).slice(0,90),(af(r).length>0)===(A!==B))}
// A2/A3: dos mandos de afiliación distinta
for(let a=0;a<C.length;a++)for(let b=a+1;b<C.length;b++){const c1=C[a],c2=C[b];if(fixed(c1)===fixed(c2))continue;
 for(const u of U){const B=fixed(u);const r=V([c1,c2,u]);const exp=B!==fixed(c1)&&B!==fixed(c2);cnt.A2=(cnt.A2||0)+1;chk('A2 '+D.units[c1].name+'['+fixed(c1)+']+'+D.units[c2].name+'['+fixed(c2)+'] + '+D.units[u].name+' ['+B+']: '+(exp?'con':'sin')+' error',(af(r).length>0)===exp)}}
chk('cobertura A1same '+(cnt.A1same||0)+' A1diff '+(cnt.A1diff||0),(cnt.A1same||0)>=3&&(cnt.A1diff||0)>=6);
console.log('ORÁCULO 540 (Mandalorian Clans: afiliación común): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: unidades sin afiliación fija (u.aff vacío: se tratan como Creedless por nombre Mandalorian); afiliación por mejora (effAff); Guns for Hire (Creedless); reglas de afiliación común (Children of the Watch, Veterans, Tools of the Trade) no son de construcción pura');
