// ORÁCULO 1028: mejoras que modifican el Coraje: «increases its Courage (value)/[courage icon] by 1» e «Increase this unit's Courage by 1» → u.cbonus=1 (afecta a «suprimida» en attack.js); «changes its Courage to "-"» → courDash y courOf='-'. Una unidad sin la mejora no tiene bono. Recorre TODAS las mejoras que coinciden.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,facOf(x)]}return null};
const mk=(hf,ups)=>{const G=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:ups}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});return G.units[Object.keys(G.units)[0]]};
let n=0,dash=0,skip=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const t=u.txt||'';
 const inc=/increases its (?:Courage(?: value)?|\[courage icon\]) by 1|Increase this unit's Courage by 1/i.test(t),dsh=/changes its (?:Courage|\[courage icon\]) to "-"/i.test(t);if(!inc&&!dsh)return;
 const hf=hostFor(i);if(!hf){skip++;return}
 const U=mk(hf,[i]),U0=mk(hf,[]);
 if(inc){n++;chk('«'+u.name+'» sobre '+D.units[hf[0]].name+': cbonus=1 (motor '+U.cbonus+')',U.cbonus===1);chk('«'+u.name+'»: sin la mejora no hay cbonus',!(U0.cbonus))}
 if(dsh){dash++;chk('«'+u.name+'»: courDash',U.courDash===true);chk('«'+u.name+'»: sin la mejora no hay courDash',!U0.courDash)}});
console.log('ORÁCULO 1028 (mejoras de Coraje): '+nchk+' comprobaciones ('+n+' +1 Coraje, '+dash+' Coraje «-», '+skip+' sin anfitrión)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
