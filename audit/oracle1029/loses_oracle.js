// ORÁCULO 1029: mejoras con «This unit loses X.» → At.ukw ya no contiene X (AI: lista parcial; «loses AI» quita todas las AI) y SÍ la contiene la misma unidad sin la mejora; «loses the <A> Affiliation and gains <B> Affiliation» → u.aff = B (Crew). Recorre TODAS las mejoras que coinciden.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,facOf(x)]}return null};
const mk=(hf,ups)=>{const G=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:ups}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});return G.units[Object.keys(G.units)[0]]};
let nk=0,na=0,skip=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const t=u.txt||'';
 for(const g of t.matchAll(/(?:[Tt]his unit|\band) loses ([^.]+)\./g)){const what=g[1].split(/\s+and gains\s/)[0].trim();
  const hf=hostFor(i);if(!hf){skip++;continue}
  if(/Affiliation/i.test(what)){const gm=/gains the (?:\[([^\]]+?) icon\]|([A-Za-z ]+?)) Affiliation/.exec(t);if(!gm)continue;const want=(gm[1]||gm[2]).trim();const U=mk(hf,[i]);na++;chk('«'+u.name+'» sobre '+D.units[hf[0]].name+': afiliación '+want+' (motor '+U.aff+')',U.aff===want);continue}
  if(/until/i.test(what))continue;
  const U=mk(hf,[i]),U0=mk(hf,[]);const K=At.ukw(D,U),K0=At.ukw(D,U0);nk++;
  const has=(KK,x)=>/^AI$/.test(x)?KK.some(k=>/^AI(: |$)/.test(k)):KK.includes(x)||(/^AI: /.test(x)&&KK.some(k=>/^AI: /.test(k)&&k.slice(4).split(/,\s*/).some(p=>x.slice(4).split(/,\s*/).includes(p))));
  chk('«'+u.name+'» sobre '+D.units[hf[0]].name+': pierde «'+what+'»',!has(K,what));
  if(has(K0,what))chk('«'+u.name+'»: sin la mejora la unidad sí tiene «'+what+'»',true)}});
console.log('ORÁCULO 1029 (mejoras que quitan kw/afiliación): '+nchk+' comprobaciones ('+nk+' kw, '+na+' afiliación, '+skip+' sin anfitrión)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
