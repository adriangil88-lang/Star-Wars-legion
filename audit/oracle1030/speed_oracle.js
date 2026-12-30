// ORÁCULO 1030: mejoras que cambian la Velocidad máxima («Increase this unit's Speed by 1», «increases its maximum Speed by 1» → +1; «Reduce your/this unit's maximum Speed by 1», «reduces its maximum Speed by 1» → -1): speedOf(unidad con la mejora) = velocidad del dato ± 1 (mín. 0); sin la mejora = dato. Recorre TODAS las mejoras que coinciden.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,facOf(x)]}return null};
const mk=(hf,ups)=>{const G=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:ups}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});return [G,G.units[Object.keys(G.units)[0]]]};
let n=0,skip=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const t=u.txt||'';
 let d=0;if(/Increase this unit's Speed by 1/i.test(t))d++;if(/increases its maximum Speed by 1/i.test(t))d++;if(/Reduce your maximum speed by 1|reduces its maximum Speed by 1|Reduce this unit's maximum Speed by 1/i.test(t))d--;
 if(!d&&!/(?:in|de)crease[sd]? (?:its|this unit's|your) (?:maximum )?speed/i.test(t))return;if(/When this unit makes|If you do|you may exhaust/i.test(t)&&!d)return;
 const hf=hostFor(i);if(!hf){skip++;return}
 const [G,U]=mk(hf,[i]);const base=D.units[hf[0]].speed;n++;chk('«'+u.name+'» sobre '+D.units[hf[0]].name+': Velocidad '+base+(d>=0?'+':'')+d+' (motor '+E.speedOf(D,U)+')',E.speedOf(D,U)===Math.max(0,base+d));
 const [G0,U0]=mk(hf,[]);chk('«'+u.name+'»: sin la mejora = dato ('+base+')',E.speedOf(D,U0)===base)});
console.log('ORÁCULO 1030 (mejoras de Velocidad): '+nchk+' comprobaciones ('+n+' mejoras, '+skip+' sin anfitrión)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
