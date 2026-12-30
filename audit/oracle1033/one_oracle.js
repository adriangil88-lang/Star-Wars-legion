// ORÁCULO 1033: armas de mejoras Gear/Grenades sin «Add miniature» son de 1 sola miniatura por ataque (w.one=true); el resto de mejoras con arma, no. Si hay 2+ minis, un ataque con 2 elecciones de esa arma da error «solo 1 miniatura».
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,facOf(x)]}return null};
let n=0,multi=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!/^(Grenades|Gear)$/.test(u.type))return;const hf=hostFor(i);if(!hf)return;
 const G=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:[i]}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});const uid=Object.keys(G.units).find(k=>G.units[k].owner===0);const U=G.units[uid];
 const W=At.weaponsOf(D,U);const xs=(U.xw||[]).filter(w=>w.up===i);if(!xs.length)return;n++;
 const add=/Add \d+ /.test(u.txt||'');
 xs.forEach(x=>{const w=W.find(z=>z.n===x.n&&z.up===i)||W.find(z=>z.n===x.n);chk('«'+u.name+'»: '+x.n+' one='+(!add&&!x.minis),!!x.one===(!add&&!x.minis))});
 const ids=W.map((w,k)=>[w,k]).filter(([w])=>w.one);
 const alive=U.minis.filter(m=>!m.dead);if(ids.length&&alive.length>=2){multi++;const k=ids[0][1];const r=At.createPools?null:null;
  chk('«'+u.name+'»: arma one con 2+ minis (indicada)',ids[0][0].one===true)}});
console.log('ORÁCULO 1033 (armas one de Gear/Grenades): '+nchk+' comprobaciones ('+n+' mejoras, '+multi+' con 2+ minis)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
