// ORÁCULO 388: el ejército del INVITADO en red (hostGotSpec de play.js, extraído del código real) conserva su Battle Force, Creed, rasgos y cartas Paragon al convertirse en spec de partida,
// y su mano se valida con SU Battle Force (cartas exclusivas de BF solo con esa BF) y con las reglas de composición (7 cartas, 2+2+2+SO, sin duplicados, facción).
const fs=require('fs'),vm=require('vm'),path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
global.window=global;const D=require(R0+'data/data.json');const B=require(J+'builder.js'),AI=require(J+'ai.js'),E=require(J+'state.js');
const play=fs.readFileSync(J+'play.js','utf8');const i0=play.indexOf(' function hostGotSpec(m){');let d=0,j=i0,st=false;for(;j<play.length;j++){const c=play[j];if(c==='{'){d++;st=true}else if(c==='}'){d--;if(st&&d===0){j++;break}}}
const FN=play.slice(i0,j);
const MUT=process.env.MUT==='a';let N=0,V=[],unv=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok)V.push(l)};
function run(o,m){const sent=[];const ctx={root:{Builder:B,AI},D,NET:{send:x=>sent.push(x)},netO:o,netTry:()=>{ctx.tried=true},String,Array,Number,Object,Math};vm.createContext(ctx);vm.runInContext(FN+';this.f=hostGotSpec;',ctx);let thr=null;try{ctx.f(m)}catch(e){thr=e}return {thr,sent,o}}
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const CASES=[['Republic','501'],['Republic','212'],['Republic','wookiee'],['Empire','tempest'],['Empire','blizzard'],['Empire','a224'],['Rebel','echo'],['Rebel','brighttree'],['Separatist','sepinv'],['Separatist','expdroids'],['Republic','custclone']];
let armies=0;
for(const [F,bf] of CASES){let army=null;for(let s=1;s<=12&&!army;s++){try{const a=B.gen(D,F,'standard',0,AI.mk(s*31),bf);if(a&&a.battleForce===bf&&B.playable(D,a))army=a}catch(e){}}
 if(!army){unv.push('sin ejército válido para '+F+'/'+bf);continue}armies++;
 const fac=F,defs=army.units.map(e=>e.id);const o0=()=>({factions:['Empire',fac],format:'standard'});
 const hand=AI.buildHand(D,fac,AI.mk(7),defs,bf);const v=AI.validateHand(D,hand,fac,defs,army.pcards||[],undefined,bf);
 if(!v.ok){unv.push('mano automática no válida para '+F+'/'+bf+': '+v.errors.join('|').slice(0,100));continue}
 const spec=h=>({units:army.units.map(e=>({id:e.id})),hand:h});
 let r=run(o0(),{spec:spec(hand),army});const g=r.o._guest;
 chk('G1 '+F+'/'+bf+': mano y ejército legales aceptados ('+JSON.stringify(r.sent).slice(0,120)+')',!!g&&!r.thr);
 if(g){chk('G2 '+F+'/'+bf+': el spec del invitado conserva su Battle Force ('+g.bf+')',g.bf===bf);
  chk('G3 '+F+'/'+bf+': conserva creed/rasgos/traitRec si el ejército los tiene',JSON.stringify(g.traits||null)===JSON.stringify(army.traits||null)&&JSON.stringify(g.creed||null)===JSON.stringify(army.creedless||null)&&JSON.stringify(g.traitRec||null)===JSON.stringify(army.traitRec||null));
  chk('G4 '+F+'/'+bf+': conserva cartas Paragon',JSON.stringify(g.pcards||[])===JSON.stringify(army.pcards||[]));
  chk('G5 '+F+'/'+bf+': mano y unidades intactas',JSON.stringify(g.hand)===JSON.stringify(hand)&&g.units.length===army.units.length)}
 // manos ilegales
 const ill=(name,h,army2)=>{const r2=run(o0(),{spec:spec(h),army:army2||army});chk('I '+F+'/'+bf+': '+name+' rechazada',!r2.o._guest&&r2.sent.some(x=>x.t==='err'))};
 ill('8 cartas',hand.concat([hand[1]]));ill('6 cartas',hand.slice(0,6));ill('duplicada',[hand[0],hand[1],hand[1]].concat(hand.slice(3)));
 ill('sin Standing Orders',hand.filter(i=>i!==so).concat([hand[1]]));
 const oth=D.commands.find(c=>!c.retired&&c.faction!==fac&&c.faction!=='Generic'&&c.faction!=='Paragon'&&!(c.factions||[]).includes(fac));ill('carta de otra facción «'+oth.name+'»',[hand[0],oth.i].concat(hand.slice(2)));
 // carta exclusiva de otra Battle Force
 const BFC=D.commands.find(c=>!c.retired&&E.reqBfOf(c.req)&&E.reqBfOf(c.req)!==bf&&(c.faction===fac||c.faction==='Generic'||(c.factions||[]).includes(fac)));
 if(BFC)ill('carta de otra Battle Force «'+BFC.name+'» ('+BFC.req+')',[hand[0],BFC.i].concat(hand.slice(2)));
 // el invitado declara OTRA Battle Force en army.battleForce pero su ejército no la cumple: Builder.check lo rechaza
}
// sin ejército (demo): ninguna BF
{const F='Rebel';const def=D.units.map((u,i)=>[u,i]).filter(([u,i])=>u.faction==='REBEL'&&!u.dup_of&&u.rank==='Corps').slice(0,2).map(x=>x[1]);const h=AI.buildHand(D,F,AI.mk(3),def,null);
 const r=run({factions:['Empire',F],format:'demo'},{spec:{units:def.map(id=>({id})),hand:h},army:{battleForce:'echo'}});chk('D1 demo: una BF declarada se ignora en spec (bf null)',!!r.o._guest&&r.o._guest.bf===null)}
console.log('ORÁCULO 388 (ejército y mano del invitado en red: '+armies+' ejércitos de Battle Force) : '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+(unv.length+1)+' (newGame/apply no re-validan la mano: la validación es del anfitrión; '+unv.join(' ; ').slice(0,300)+')');
