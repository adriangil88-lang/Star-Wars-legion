// ORÁCULO 583: Deflect, Block y Nimble (Rules Reference p.35-60). Deflect: los Surge de defensa del defensor son Block cuando defiende contra un ataque A DISTANCIA (no melee). Block: tras gastar una ficha de Dodge (haber esquivado) los Surge de defensa son Block. Nimble: tras gastar fichas de Dodge, gana 1 ficha de Dodge. Defensores: Ahsoka Tano (Rebel, Deflect), Seventh Sister (Block), Rebel Troopers (Nimble), Pyke Foot Soldiers (control sin ninguno). Atacante Stormtroopers (todos impactos; defensa todo Surge = rnd 0.55 en dado rojo / 0.2 en blanco). Esperado: wounds según la conversión; Nimble: fichas restantes = fichas − gastadas + 1 si gastó ≥1.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const U=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(f===undefined||u.faction===f));const seqf=(v,r)=>{let i=0;return()=>i<v.length?v[i++]:r};
function run(di,dodge,melee){const fd=D.units[di].faction==='EMPIRE'?'Empire':'Rebel';const ai0=fd==='Empire'?U('Rebel Troopers','REBEL'):U('Stormtroopers','EMPIRE');const S=E.newGame(D,[{faction:fd==='Empire'?'Rebel':'Empire',units:[{id:ai0}],hand:[]},{faction:fd,units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=melee?0.2:2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<(melee?0.001:5))lo=x;else hi=x}f(melee?hi:(lo+hi)/2);
 S.units[b].tokens.dodge=dodge;S.units[b].cbonus=20;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;(po.eligible||[]).forEach(e=>{const wi=e.weapons.find(i=>melee?!/^\d/.test(W[i].rng):/^\d/.test(W[i].rng));if(wi!==undefined){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin armas'};
 const sv=D.units[di].defense==='red'?0.55:0.2;const r=At.resolve(D,S,seqf([...Array(na).fill(0.1),...Array(30).fill(sv)],0.99),a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const dd=r.events.filter(e=>e.t==='dodge').reduce((s,e)=>s+e.n,0);return{na,wounds:r.events.find(e=>e.t==='atkSum').wounds,dodged:dd,left:S.units[b].tokens.dodge}}
const AH=U('Ahsoka Tano','REBEL'),SS=U('Seventh Sister','EMPIRE'),RT=U('Rebel Troopers','REBEL'),PF=U('Rebel Pathfinders','REBEL'),ISF=U('Imperial Special Forces','EMPIRE');
if([AH,SS,RT,PF].some(x=>x<0))chk('unidades existen',false);else{
 // El Seventh Sister es Imperial: se defiende en banda contraria
 const runB=(di,dodge,melee)=>{ const ai=U('Rebel Troopers','REBEL');const S0=null;return null};
 // Deflect: ranged -> surges = block; melee -> no
 {const x=run(AH,0,false);tick('F');chk('Ahsoka (Deflect) vs ataque a distancia, defensa todo Surge: 0 heridas (motor '+(x.err||x.wounds)+')',!x.err&&x.wounds===0);
  const y=run(AH,0,true);tick('F');chk('Ahsoka (Deflect) vs ataque melee, defensa todo Surge: heridas = H (H='+y.na+', motor '+(y.err||y.wounds)+')',!y.err&&y.wounds===y.na);
  const z=run(PF,0,false);tick('F');chk('Rebel Pathfinders (control, sin Deflect) vs a distancia todo Surge: heridas = H (H='+z.na+', motor '+(z.err||z.wounds)+')',!z.err&&z.wounds===z.na)}
 // Nimble
 for(const[dg] of [[0],[1],[2]]){const x=run(RT,dg,false);tick('N');if(x.err){chk('Nimble dodge '+dg+': '+x.err,false);continue}const spent=Math.min(dg,x.na);const left=dg-spent+(spent>0?1:0);chk('Rebel Troopers (Nimble) con '+dg+' Dodge: gastados '+spent+', quedan '+left+' (motor gastados '+x.dodged+', quedan '+x.left+')',x.dodged===spent&&x.left===left)}
 {const x=run(PF,2,false);tick('N');const spent=Math.min(2,x.na);chk('Rebel Pathfinders (sin Nimble) con 2 Dodge: quedan '+(2-spent)+' (motor '+x.left+')',x.left===2-spent)}

 // Block: surges = block solo tras esquivar
 for(const dg of [0,1]){const x=run(SS,dg,false);tick('K');const sp=Math.min(dg,x.na);const want=dg>0?0:x.na;chk('Seventh Sister (Block) con '+dg+' Dodge, defensa todo Surge: heridas '+want+' (motor '+(x.err||x.wounds)+', esquivó '+x.dodged+')',!x.err&&x.wounds===want&&x.dodged===sp)}
 {const x=run(ISF,1,false);tick('K');chk('Imperial Special Forces (control sin Block) con 1 Dodge, todo Surge: heridas = H-1 (motor '+(x.err||x.wounds)+', H '+x.na+')',!x.err&&x.wounds===x.na-1)}
}
chk('cobertura '+JSON.stringify(cnt),cnt.F===3&&cnt.N===4&&cnt.K===3);
console.log('ORÁCULO 583 (Deflect, Nimble): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Immune: Deflect, Deflect con Pierce/Handdefl, Nimble con Outmaneuver, Uncanny Luck, Dodge tokens de aliados (Clones)');
