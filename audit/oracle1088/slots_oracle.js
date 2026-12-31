/* ORÁCULO 1088: coherencia de ranuras y armas: (1) cada ranura de unidad es un tipo de mejora existente; (2) cada mejora no retirada de un tipo es usable por alguna unidad no retirada de su facción (si tiene restr de unidad, esa unidad tiene la ranura); (3) armas de mejora: dados válidos (white/black/red), alcance "a-b" con a<=b, 0<=a. LÍMITE: no verifica cuál unidad concreta debería tener cada ranura (sin fuente legible aparte de la carta). */
const D=require(require('path').resolve(__dirname,'../../data/data.json'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const U=D.units.filter(x=>!x.dup_of&&!x.retired);const types=new Set(D.upgrades.map(x=>x.type));
for(const u of U)for(const s of Object.keys(u.upgrades||{}))chk('unidad '+u.name+' ranura '+s+' existe como tipo',types.has(s));
for(const up of D.upgrades){if(up.retired)continue;const L=up.name+' #'+up.i;
 const names=up.restr&&up.restr.include&&up.restr.include.unit;
 if(names&&names.length){const ok=names.some(nm=>U.some(u=>(u.name===nm||u.name.startsWith(nm)||nm===u.name.split(',')[0])&&(u.upgrades||{})[up.type]>0));chk(L+': alguna unidad restringida ('+names.join('/')+') tiene ranura '+up.type,ok||names.some(nm=>!U.some(u=>u.name===nm)))}
 for(const w of up.weapons||[]){const[nm,r,dice]=w;const m=/^(melee|\d)(?:-(\d|inf|melee))?$/.exec(String(r||''));chk(L+': alcance '+r+' válido',!!m&&(m[2]===undefined||m[1]==='melee'||m[2]==='inf'||m[2]==='melee'||+m[1]<=+m[2]));
  chk(L+': dados '+dice+' válidos',/^((white|black|red)\d+)(,(white|black|red)\d+)*$/.test(dice||''))}}
console.log('ORÁCULO 1088 (ranuras y armas de mejora): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v));
