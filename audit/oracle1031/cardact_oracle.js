// ORÁCULO 1031: mejoras con «[card action] X N» / «[free (card) action] X» (Observe, Spotter, Bolster, Strategize, Calculate Odds, Quick Thinking, Take Cover, Master Storyteller, Distract): con la mejora equipada ucardActions ofrece la acción con su X y su coste (card=1 acción, free=gratuita); sin la mejora no la ofrece. Salto (Jump) y Guidance se comprueban por kw.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,facOf(x)]}return null};
const mk=(hf,ups)=>{const G=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:ups}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});const uid=Object.keys(G.units).find(k=>G.units[k].owner===0);G.units[uid].deployed=true;G.phase='activation';G.sub='acting';G.turn=0;G.units[uid].order={rank:'Corps',faceup:true};G.cur={uid,actions:2,done:[],suppressed:false,needRally:false};return [G,uid]};
const RE=/(\[(free )?(?:card )?action\]) (Observe|Spotter|Bolster|Strategize|Calculate Odds|Quick Thinking|Take Cover|Master Storyteller|Distract)(?: (\d+))?/gi;
let n=0,skip=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const t=u.txt||'';const acts=[];let m;RE.lastIndex=0;while((m=RE.exec(t)))acts.push({name:m[3],x:m[4]?+m[4]:1,free:/free/i.test(m[1])});if(!acts.length)return;
 const hf=hostFor(i);if(!hf){skip++;return}n++;
 const [G,uid]=mk(hf,[i]);const o=E.ucardActions(D,G,uid);const [G0,u0]=mk(hf,[]);const o0=E.ucardActions(D,G0,u0);
 acts.forEach(a=>{const f=o.find(z=>z.name.toLowerCase()===a.name.toLowerCase());chk('«'+u.name+'»: ofrece '+a.name+(a.x>1?' '+a.x:'')+' ('+(a.free?'gratuita':'carta')+')',!!f&&(a.name==='Distract'||f.x===a.x)&&(a.name==='Distract'||f.free===a.free));
  if(!D.units[hf[0]].kw||!new RegExp('^'+a.name,'i').test((D.units[hf[0]].kw||[]).join('|')))chk('«'+u.name+'»: sin la mejora no ofrece '+a.name,!o0.some(z=>z.name.toLowerCase()===a.name.toLowerCase()&&z.key.startsWith('ucard:')))})});
console.log('ORÁCULO 1031 (acciones de carta de mejoras): '+nchk+' comprobaciones ('+n+' mejoras, '+skip+' sin anfitrión)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
