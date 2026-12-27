// ORÁCULO 483: GUARDIAN X — calificadores y alcance (FAQ de keywords + cartas).
//  «Cuando una unidad Trooper aliada a Range 1 y LOS de una unidad con Guardian X defiende contra un ataque a distancia…»; «Guardian 2: Commander unit» solo protege a unidades Commander; «Guardian 2: Separatist unit» solo a unidades Separatist; sin calificador, a cualquier Trooper aliado; «una unidad no puede usar Guardian X si el defensor también tiene Guardian X».
//  Q1 para cada Guardian (Chewbacca Republic [Commander], IG-100 MagnaGuard [Separatist], Imperial Royal Guards [todos], Chewbacca Rebel 3 [todos], Obi-Wan Republic 3 [todos]) y cada unidad candidata de su facción: protegida ⇔ es Trooper (tipo acabado en «Trooper») ∧ no tiene Guardian ∧ cumple el calificador (rango / facción);
//  Q2 el valor X devuelto = X de la carta; Q3 a >Range 1 (gap >6") nunca; Q4 un Guardian enemigo nunca protege; Q5 un Guardian derrotado o sin desplegar nunca protege; Q6 no se protege a sí mismo.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%37===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const un=(n,f,kw)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase()&&(!kw||(u.kw||[]).some(x=>kw.test(x))));
const st=un('Stormtroopers','Empire'),rt=un('Rebel Troopers','Rebel');
const GU=[['Chewbacca','Republic','Republic',/^Guardian 2: Commander/,2,'Commander',null],['IG-100 MagnaGuard','Separatist','Separatist',/^Guardian 2: Separatist/,2,null,'SEPARATIST'],['Imperial Royal Guards','Empire','Empire',/^Guardian 2$/,2,null,null],['Chewbacca','Rebel','Rebel',/^Guardian 3$/,3,null,null],['Obi-Wan Kenobi','Republic','Republic',/^Guardian 3$/,3,null,null]];
const isTr=u=>/Trooper$/.test(u.type.trim()),hasG=u=>(u.kw||[]).some(x=>/^Guardian/.test(x));
let tested=0,prot=0,notprot=0;
for(const [gn,gf,army,re,X,rank,fac] of GU){const gi=un(gn,gf,re);chk(gn+' '+gf+' existe',gi>=0);if(gi<0)continue;
 const enemyF=army==='Empire'?'Rebel':'Empire',eu=army==='Empire'?rt:st;const seen=new Set();
 const cands=D.units.map((u,i)=>[u,i]).filter(([u,i])=>(String(u.faction).toUpperCase()===army.toUpperCase()||(army==='Separatist'&&u.faction==='MERCENARY'))&&u.img&&!u.dup_of&&i!==gi&&isTr(u));
 for(const [cu,ci] of cands){
  const setup=(dist,mods)=>{const S=E.newGame(D,[{faction:enemyF,units:[{id:eu}],hand:[]},{faction:army,units:[{id:ci},{id:gi}],hand:[]}],4);S.pend=[];S.adv=[null,null];const a=S.players[0].units[0],[b,g]=S.players[1].units;[a,b,g].forEach(i=>S.units[i].deployed=true);
   S.units[a].minis.forEach((m,i)=>{m.x=8+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false;m.ang=0});S.units[b].minis.forEach((m,i)=>{m.x=17+(i%3)*1.2;m.y=17+Math.floor(i/3)*1.2;m.dead=false;m.ang=Math.PI});S.units[g].minis.forEach((m,i)=>{m.x=17+dist+(i%3)*1.2;m.y=21.5;m.dead=false;m.ang=Math.PI});if(mods)mods(S,a,b,g);return {S,a,b,g}};
  const probe=c=>{const po=At.poolOptions(D,c.S,c.a,c.b,false);if(!po.ok)return null;return At.guardians(D,c.S,c.b,po,false)};
  const near=setup(1,null),r=probe(near);if(r===null)continue;tested++;
  const q=!rank||String(cu.rank).toLowerCase()===rank.toLowerCase(),f=!fac||String(cu.faction).toUpperCase()===fac;const exp=isTr(cu)&&!hasG(cu)&&q&&f;const T=gn+' ('+gf+') ↔ '+cu.name+(cu.rank?' ['+cu.rank+']':'')+': ';
  const got=r.filter(x=>x.id===near.g);chk(T+'Q1 protegido='+exp+' (motor '+(got.length>0)+')',(got.length>0)===exp);
  if(exp){prot++;const xe=X+((cu.kw||[]).includes('Divine Influence')?2:0);chk(T+'Q2 X = '+xe+(xe!==X?' (Guardian 2: C-3PO por Divine Influence)':'')+' (motor '+(got[0]&&got[0].x)+')',!!got[0]&&got[0].x===xe);
   const far=setup(14,null),rf=probe(far);chk(T+'Q3 a >Range 1 no protege',rf!==null&&!rf.some(x=>x.id===far.g));
   const en=setup(1,(S,a,b,g)=>{S.units[g].owner=0}),re_=probe(en);chk(T+'Q4 Guardian enemigo no protege',re_===null||!re_.some(x=>x.id===en.g));
   const df=setup(1,(S,a,b,g)=>{S.units[g].defeated=true}),rd=probe(df);chk(T+'Q5 Guardian derrotado no protege',rd!==null&&!rd.some(x=>x.id===df.g));
   const nd=setup(1,(S,a,b,g)=>{S.units[g].deployed=false}),rn=probe(nd);chk(T+'Q5 Guardian sin desplegar no protege',rn!==null&&!rn.some(x=>x.id===nd.g));
   chk(T+'Q6 no se protege a sí mismo',!r.some(x=>x.id===near.b))}else notprot++}}
chk('cobertura ('+tested+' pares, protegidos '+prot+', no protegidos '+notprot+')',tested>=120&&prot>=40&&notprot>=15);
console.log('ORÁCULO 483 (Guardian X: calificadores y alcance) : '+N+' comprobaciones, '+tested+' pares');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,14).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Guardian 2: Clan Wren; C-3PO Divine Influence como Guardian prestado; LOS bloqueada por terreno entre Guardian y defensor)');
