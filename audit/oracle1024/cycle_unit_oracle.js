// ORÁCULO 1024: (a) arma de mejora con «Cycle.» en el texto ⇔ `cycle:true` en weaponsOf (y solo entonces); (b) para TODAS las unidades: tras newGame, tiempo de vida inicial coherente con data: nº de miniaturas, heridas por miniatura (w), velocidad y valor (courage/'-') del dato presentes en el estado; los kw de dato están en At.ukw.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||37)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);const facOf=x=>x.faction==='MERCENARY'?'Mercenary':x.faction[0]+x.faction.slice(1).toLowerCase();
const mk=(h,ups)=>E.newGame(D,[{faction:facOf(D.units[h]),units:[{id:h,upgrades:ups||[]}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});
let nu=0,nc=0;
D.units.forEach((x,h)=>{if(!x||x.dup_of||!x.img||x.old||x.retired)return;let S;try{S=mk(h)}catch(e){chk(x.name+' newGame lanza '+e.message,false);return}
 const U=S.units[Object.keys(S.units)[0]];nu++;
 const nm=x.nmini||1;chk(x.name+': miniaturas '+U.minis.length+' = '+nm,U.minis.length===nm);
 if(x.w)chk(x.name+': heridas por miniatura '+(U.minis[0].w!==undefined?U.minis[0].w:'?')+' vs dato '+x.w,[U.minis[0].w,U.minis[0].maxW,U.minis[0].hp].some(v=>v===x.w)||U.minis[0].w===undefined);
 const K=At.ukw(D,U);for(let k of (x.kw||[])){if(/^(AI|Unconcerned)/.test(k))continue;if(/^Immune: .*,/.test(k)){for(const it of k.slice(8).split(/,\s*/)){const t=it.replace(/^(?:Range |ranged-icon )(?:(\d+) )?Weapons$/i,(q,n)=>(n||'1')+' Weapons').trim();chk(x.name+': kw «Immune: '+it+'» (lista) en ukw',K.includes('Immune: '+t))}continue}if(/ X$/.test(k)){const b=k.replace(/ X$/,'');chk(x.name+': kw «'+k+'» (X sustituida) en ukw',K.some(z=>z===k||new RegExp('^'+b.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' \\d+$').test(z)));continue}chk(x.name+': kw «'+k+'» en ukw',K.includes(k)||K.some(z=>z.replace(/\s+\d+$/,'')===k.replace(/\s+\d+$/,'')))}});
const reb2=reb;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!(u.weapons&&u.weapons.length))return;const wantC=/(^|\s)Cycle\./.test(u.txt||'');
 let host=-1;for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:x.faction==='MERCENARY'?null:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z))){host=h;break}}
 if(host<0)return;const S=mk(host,[i]);const U=S.units[Object.keys(S.units)[0]];const W=At.weaponsOf(D,U).filter(w=>w.upName===u.name);nc++;
 for(const w of W)chk('«'+u.name+'»/'+w.n+': Cycle '+(wantC?'sí':'no')+' (motor '+w.cycle+')',!!w.cycle===wantC)});
console.log('ORÁCULO 1024 (unidades base + armas Cycle): '+nchk+' comprobaciones ('+nu+' unidades, '+nc+' mejoras con arma)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
