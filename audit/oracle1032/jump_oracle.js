// ORÁCULO 1032: mejoras que dan Jump X (Din's Jetpack, Jedi Training Force Adept) y Guidance: Trooper (Tactical Acumen): con la mejora ukw lleva Jump X (kwVal) y ucardActions ofrece Guidance con su especificación; sin la mejora no.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,facOf(x)]}return null};
const mk=(hf,ups)=>{const G=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:ups}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});const uid=Object.keys(G.units).find(k=>G.units[k].owner===0);G.units[uid].deployed=true;G.phase='activation';G.sub='acting';G.turn=0;G.units[uid].order={rank:'Corps',faceup:true};G.cur={uid,actions:2,done:[],suppressed:false,needRally:false};return [G,uid]};
let n=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const t=u.txt||'';const j=/gains \[card action\] Jump (\d+)/i.exec(t);const g=/gains \[card action\] Guidance: (\w+)/i.exec(t);if(!j&&!g)return;const hf=hostFor(i);if(!hf)return;n++;
 const [G,uid]=mk(hf,[i]),[G0,u0]=mk(hf,[]);const U=G.units[uid],U0=G0.units[u0];
 if(j){const X=+j[1];chk('«'+u.name+'»: Jump '+X+' en kw',At.kwVal(At.ukw(D,U),'Jump')===X);chk('«'+u.name+'»: Jump '+X+' marcado como acción',At.ukw(D,U).some(k=>new RegExp('^Jump '+X+' \\((free )?action\\)$').test(k)));chk('«'+u.name+'»: sin mejora Jump distinto de '+X,At.kwVal(At.ukw(D,U0),'Jump')!==X)}
 if(g){chk('«'+u.name+'»: ofrece Guidance',E.ucardActions(D,G,uid).some(z=>z.name==='Guidance'&&z.spec===g[1]));chk('«'+u.name+'»: sin mejora no ofrece Guidance',!E.ucardActions(D,G0,u0).some(z=>z.name==='Guidance'))}});
console.log('ORÁCULO 1032 (Jump/Guidance de mejoras): '+nchk+' comprobaciones ('+n+' mejoras)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
