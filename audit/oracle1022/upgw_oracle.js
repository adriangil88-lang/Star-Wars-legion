// ORÁCULO 1022: armas de cartas de mejora. Para cada mejora con `weapons` en data: al equiparla, At.weaponsOf de la unidad contiene un arma con el mismo nombre, alcance, dados (rojo/negro/blanco = el dato) y palabras clave (conjunto igual).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),A=require(J+'/army.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||9)===0)ok=!ok;if(!ok)viol.push(m)};
const reb=D.units.findIndex(z=>z.name==='Rebel Troopers'&&!z.dup_of&&z.img);
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const f=x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();const e=(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return [h,f]}return null};
const dice=s=>{const o={red:0,black:0,white:0};for(const m of String(s||'').matchAll(/(red|black|white)\s*(\d+)/g))o[m[1]]+=+m[2];return o};
const kset=s=>new Set(String(s||'').split(/,\s*/).map(x=>x.trim()).filter(Boolean));
let nu=0,nw=0,nohost=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!(u.weapons&&u.weapons.length))return;const hf=hostFor(i);if(!hf){nohost++;return}
 const S=E.newGame(D,[{faction:hf[1]||'Mercenary',units:[{id:hf[0],upgrades:[i]}],hand:[]},{faction:'Rebel',units:[{id:reb}],hand:[]}],3,{});const U=S.units[Object.keys(S.units)[0]];const W=At.weaponsOf(D,U);nu++;
 for(const [n,rng,dc,kw] of u.weapons){if(/^\(legacy/.test(n))continue;nw++;const same=W.filter(x=>x.n===n);const d0=dice(dc);const w=same.find(x=>{const d=Object.assign({red:0,black:0,white:0},x.dice||{});return d.red===d0.red&&d.black===d0.black&&d.white===d0.white})||same[same.length-1];if(!w){chk('«'+u.name+'» sobre '+D.units[hf[0]].name+': arma «'+n+'» presente',false);continue}
  const d1=dice(dc),d2=Object.assign({red:0,black:0,white:0},w.dice||{});const k1=kset(kw),k2=new Set((w.kw||[]).map(x=>String(x).trim()));
  chk('«'+u.name+'»/«'+n+'»: dados '+dc+' vs '+JSON.stringify(w.dice),d1.red===d2.red&&d1.black===d2.black&&d1.white===d2.white);
  chk('«'+u.name+'»/«'+n+'»: alcance '+rng+' vs '+w.rng,String(w.rng)===String(rng));
  chk('«'+u.name+'»/«'+n+'»: kws '+kw+' vs '+[...k2].join(','),[...k1].every(k=>k2.has(k)));}});
console.log('ORÁCULO 1022 (armas de mejoras): '+nchk+' comprobaciones ('+nu+' mejoras, '+nw+' armas, '+nohost+' sin anfitrión)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
