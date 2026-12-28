// ORÁCULO 737 («This unit gains <keywords>» de TODAS las mejoras vs keywords efectivas tras newGame). Independiente: lista de keywords válidas = claves del glosario data/kw_es.json.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),AR=require(J+'army.js'),E=require(J+'state.js'),At=require(J+'attack.js'),K=require(R+'data/kw_es.json');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const kwBase=Object.keys(K).map(k=>k.replace(/\s*X$/,''));const isKw=t=>{t=t.trim().replace(/[.;]$/,'');const b=t.replace(/\s+\d+$/,'').replace(/:\s.*$/,'');return kwBase.find(k=>k.toLowerCase()===b.toLowerCase())?t:null};
const units=D.units.filter(u=>u.dup_of==null);const unv=[];
const FAC={SEPARATIST:'Separatist',EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',MERCENARY:'Empire'};
for(const [ix,up] of D.upgrades.entries()){if(up.retired)continue;const T=String(up.txt||'');
 // frases «This unit gains A, B and C.» o «gains A.» (sin «token», «upgrade», «icon», «[...]», «Dodge/Aim»…)
 const want=[];for(const m of T.matchAll(/(?:^|[.\]]\s+)(?:This unit|It) (?:also )?(?:increases its Courage(?: value)? by 1 and )?gains ([^.\[]+?)(?=\.(?:\s|$)|$)/g)){const body=m[1];if(/token|upgrade|icon|miniature|action/i.test(body))continue;for(const t of body.split(/,\s*(?:and\s+)?|\s+and\s+/)){const k=isKw(t);if(k)want.push(k)}}
 if(!want.length)continue;
 const host=units.find(u=>(u.upgrades||{})[up.type]>0&&AR.upgradeAllowed(up,u));if(!host){unv.push(up.name+': sin anfitrión');continue}
 const hi=D.units.indexOf(host);let S;try{S=E.newGame(D,[{faction:FAC[host.faction]||'Empire',units:[{id:hi,upgrades:[ix]}],hand:[so]},{faction:'Rebel',units:[{id:47}],hand:[so]}],5,{})}catch(e){unv.push(up.name+': newGame '+e.message.slice(0,40));continue}
 const u=S.units[S.players[0].units[0]];const eff=At.ukw(D,u).map(k=>k.toLowerCase());
 // condiciones («If …», «While …», «When …») en el mismo texto → no exigir
 for(const k of want){const cond=new RegExp('(?:If|While|When|Once|After|During)[^.]*gains[^.]*'+k.replace(/[()]/g,'.'),'i').test(T)||new RegExp('gains[^.]*'+k.replace(/[()]/g,'.')+'[^.]*(?:until|this Round|this Turn|if |while )','i').test(T);if(cond){tick('cond');continue}
  tick('gain');const has=eff.includes(k.toLowerCase())||(/^AI:/i.test(k)&&eff.some(e=>e.startsWith('ai:')))||eff.some(e=>e.replace(/\s+\d+$/,'')===k.toLowerCase().replace(/\s+\d+$/,'')&&!/\d/.test(k));chk(up.name+' (host '+host.name+'): «gains '+k+'» no aparece en las keywords efectivas ['+eff.slice(0,12).join('|')+']',has)}}
// Parte 2: «This unit loses <keyword>.» → no debe estar entre las keywords efectivas
for(const [ix,up] of D.upgrades.entries()){if(up.retired)continue;const T=String(up.txt||'');const lose=[];for(const m of T.matchAll(/(?:^|[.\]]\s+)(?:This unit|It) loses ([^.\[]+?)(?=\.(?:\s|$)|$)/g)){if(/token|upgrade|icon|Courage|action/i.test(m[1]))continue;for(const t of m[1].split(/,\s*(?:and\s+)?|\s+and\s+/)){const k=isKw(t);if(k)lose.push(k)}}
 if(!lose.length)continue;const host=units.find(u=>(u.upgrades||{})[up.type]>0&&AR.upgradeAllowed(up,u));if(!host){continue}
 const hi=D.units.indexOf(host);let S;try{S=E.newGame(D,[{faction:FAC[host.faction]||'Empire',units:[{id:hi,upgrades:[ix]}],hand:[so]},{faction:'Rebel',units:[{id:47}],hand:[so]}],5,{})}catch(e){continue}
 const u=S.units[S.players[0].units[0]];const eff=At.ukw(D,u).map(k=>k.toLowerCase());
 for(const k of lose){tick('lose');const base=k.toLowerCase().replace(/\s+\d+$/,'');chk(up.name+' (host '+host.name+'): «loses '+k+'» pero sigue en las keywords efectivas ['+eff.filter(e=>e.startsWith(base)).join('|')+']',!eff.some(e=>e.replace(/\s+\d+$/,'')===base))}}
chk('cobertura '+JSON.stringify(cnt),cnt.gain>100);
console.log('ORÁCULO 737 («gains <kw>» de mejoras vs keywords efectivas): '+nchk+' comprobaciones '+JSON.stringify(cnt)+'; UNVERIFIED '+unv.length);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,30).forEach(x=>console.log('  '+x));
