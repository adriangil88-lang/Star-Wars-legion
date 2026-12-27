// ORÁCULO 496: PIPS DE LAS CARTAS DE MANDO Y CONSTRUCCIÓN DE LA MANO — texto («treat this card as though it has N pips») ⇔ datos ⇔ validador de manos (AI.validateHand/handPool).
//  P1 el texto fija los pips «al armar la mano» → handPip == N; las cartas sin ese texto no tienen handPip distinto de su pip impreso y su pip impreso ∈ {1,2,3};
//  P2 handPool asigna a cada carta permitida su pip de mano (handPip||pip);
//  P3 comportamiento: una mano 2/2/2+Standing Orders que contiene la carta es válida si la carta ocupa el hueco de N pips y NO lo es en otro hueco;
//  P4 prioridad: decidePriority usa el pip IMPRESO (no handPip).
global.window=global;const R0=require('path').join(__dirname,'../../'),fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json');const AI=require(R0+'js/ai.js');
const so=D.commands.findIndex(c=>c.name==='Standing Orders');
const STR=/(?:while|when) building a command hand,? treat this card as though it has (\d) pips?/i;
let nt=0,np=0,nh=0;const lst=[];
for(const c of D.commands){if(!c.name||c.retired||c.name.startsWith('Standing Orders'))continue;const m=STR.exec(c.txt||'');
 if(m){nt++;chk('P1 «'+c.name+'»: el texto dice '+m[1]+' pips al armar la mano; handPip='+c.handPip,c.handPip===+m[1]);chk('P1 «'+c.name+'»: pip impreso '+c.pip+' distinto del de mano (no se confunden)',c.pip!==undefined&&c.pip!==null)}
 else{chk('P1 «'+c.name+'»: sin texto de pips → handPip ausente o igual al impreso ('+c.pip+'/'+c.handPip+')',c.handPip===undefined||c.handPip===c.pip);
  chk('P1 «'+c.name+'»: pip impreso '+c.pip+' ∈ {1,2,3}',[1,2,3].includes(c.pip))}}
// P2 / P3 sobre un ejército con TODAS las unidades de cada facción
for(const fac of ['REBEL','EMPIRE','REPUBLIC','SEPARATIST','MERCENARY']){const f1=fac[0]+fac.slice(1).toLowerCase();
 const defs=D.units.map((u,i)=>[u,i]).filter(([u,i])=>u.faction===fac&&u.img&&!u.dup_of).map(([u,i])=>i);const pool=AI.handPool(D,f1,defs,[],[],null);const pm={};pool.forEach(x=>pm[x.i]=x.pip);
 for(const x of pool){const c=D.commands[x.i];np++;const exp=c.handPip||c.pip;chk('P2 ['+f1+'] «'+c.name+'»: handPool le da '+x.pip+' (esperado '+exp+')',x.pip===exp)}
 const by={1:[],2:[],3:[]};pool.forEach(x=>{if(by[x.pip])by[x.pip].push(x.i)});
 const base=[so];for(const p of [1,2,3])base.push(...by[p].filter(i=>!STR.test(D.commands[i].txt||'')).slice(0,2));
 if(base.length===7){const okh=AI.validateHand(D,base,f1,defs,[],[],null);chk('P3 ['+f1+'] mano base 2/2/2+SO válida'+(okh.ok?'':' ('+okh.errors.join('; ')+')'),okh.ok||okh.errors.every(e=>/debe incluirse/.test(e)))}
 for(const i of pool.map(x=>x.i)){const c=D.commands[i],m=STR.exec(c.txt||'');if(!m)continue;const n=+m[1];if(![1,2,3].includes(n)||base.length!==7||base.includes(i))continue;nh++;
  const mk=slotPip=>{const h=base.slice();const idx=h.findIndex((j,q)=>q>0&&(pm[j]||(D.commands[j].handPip||D.commands[j].pip))===slotPip);h[idx]=i;return h};
  const must=AI.mustInclude(D,f1,defs).filter(j=>!base.includes(j));
  const good=AI.validateHand(D,mk(n),f1,defs,[],[],null).errors.filter(e=>!/debe incluirse|duplicad/.test(e));
  chk('P3 ['+f1+'] «'+c.name+'» en un hueco de '+n+' pip(s): sin error de pips'+(good.length?' ('+good.join('; ')+')':''),!good.length);
  const other=[1,2,3].find(q=>q!==n);const bad=AI.validateHand(D,mk(other),f1,defs,[],[],null).errors.filter(e=>/Debes incluir/.test(e));
  chk('P3 ['+f1+'] «'+c.name+'» en un hueco de '+other+' pip(s): error de pips',bad.length>0)}}
// P4 prioridad usa el pip impreso: lectura del motor
{const st=fs.readFileSync(R0+'js/state.js','utf8');const a=st.indexOf('function decidePriority');const body=st.slice(a,a+6000);chk('P4 decidePriority usa D.commands[...].pip y no handPip',/D\.commands\[q\.played\]\.pip/.test(body)&&!/handPip/.test(body))}
chk('cobertura ('+nt+' cartas con texto de pips, '+np+' asignaciones handPool, '+nh+' manos con carta especial)',nt>=9&&np>=150&&nh>=8);
console.log('ORÁCULO 496 (pips y mano de mando) : '+N+' comprobaciones, '+nt+' cartas con texto de pips, '+nh+' manos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: «Sorry About the Mess» tiene pip impreso 0 en los datos (la carta del PDF no muestra la caja de pips en el recorte): prioridad con 0 pips no verificada; Standing Orders/Paragon (4 pips) y cartas retiradas no se prueban.');
