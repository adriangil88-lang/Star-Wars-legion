// Oráculo 362: Builder.gen de Custom Clone Battalion con rasgos elegidos por la IA (AI2.traitPick): llamadas, claves de aprendizaje, ejército legal y mando/otros
const fs=require('fs'),path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),Ar=require(J+'/army.js'),A2=require(J+'/ai2.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%59===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||362;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const calls=[];global.AI2={traitPick:(lv,r,base,cl)=>{const rr=()=>0.999;const t=A2.traitPick(lv,rr,base,cl);calls.push({lv,base,cl:cl.slice(),t});return t}};const B=require(J+'/builder.js');
const mkr=s=>{let x=s>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}};
const CT=Ar.CLONE_TRAITS;chk('P0 listas de rasgos',CT.bat.length>=2&&CT.jedi.length>=2&&CT.vet.length>=2);
const score=(DEC,base,c,ctx,tot)=>{const g=DEC[base+'|'+c]||[0,0],x=DEC[base+'|'+ctx+'|'+c]||[0,0];const gm=(g[0]+1)/(g[1]+2);const m=(x[0]+2*gm)/(x[1]+2);return m+0.5*Math.sqrt(Math.log(tot+1)/(x[1]+1))};
const st={army:0,nul:0,var:{}};
for(let i=0;i<240;i++){
 const lv=['easy','medium','hard'][i%3],fmt=['standard','skirmish','recon'][ri(0,2)];
 // tabla aprendida aleatoria
 const DEC={};for(const k of ['bat','jedi','vet'])for(const c of CT[k]){if(rnd()<.6){const g=ri(0,40);DEC['cttrait|'+k+'|'+c]=[ri(0,g),g]}if(rnd()<.6){const g=ri(0,30);DEC['cttrait|'+k+'|r1|-|'+c]=[ri(0,g),g]}}
 A2.use(lv);A2.setDec(DEC);calls.length=0;
 const a=B.gen(D,'Republic',fmt,0,mkr(i*131+7),'custclone',{p:1,level:lv});
 if(!a){st.nul++;chk('N0 #'+i+' gen custclone devuelve ejército',false);continue}st.army++;
 chk('T0 #'+i+' ejército legal y jugable',Ar.validate(D,a).ok&&B.playable(D,a));
 chk('T1 #'+i+' traits con bat/jedi/vet dentro de las listas',a.traits&&CT.bat.includes(a.traits.bat)&&CT.jedi.includes(a.traits.jedi)&&CT.vet.includes(a.traits.vet));
 // última tanda de 3 llamadas = intento que dio el ejército
 const last=calls.slice(-3);
 chk('T2 #'+i+' traitPick llamado por bat, jedi, vet con el nivel de la IA y su lista de clases',last.length===3&&last.map(c=>c.base).join()==='cttrait|bat,cttrait|jedi,cttrait|vet'&&last.every((c,j)=>c.lv===lv&&JSON.stringify(c.cl)===JSON.stringify(CT[['bat','jedi','vet'][j]])));
 chk('T3 #'+i+' traits = resultados de traitPick',last.length===3&&a.traits.bat===last[0].t.ch&&a.traits.jedi===last[1].t.ch&&a.traits.vet===last[2].t.ch);
 chk('T4 #'+i+' traitRec = claves de las 3 elecciones en orden (6 claves)',last.length===3&&JSON.stringify(a.traitRec)===JSON.stringify([].concat(...last.map(c=>c.t.keys)))&&a.traitRec.length===6);
 // codicioso: con r=0.999 la clase elegida = mejor UCB (salvo r()<eps que con 0.999 no ocurre)
 for(let j=0;j<3;j++){const k=['bat','jedi','vet'][j],base='cttrait|'+k;let tot=1;for(const c of CT[k]){const e=DEC[base+'|r1|-|'+c];if(e)tot+=e[1]}let best=null,bs=-1e9,tie=false;for(const c of CT[k]){const s=score(DEC,base,c,'r1|-',tot);if(s>bs+1e-12){bs=s;best=c;tie=false}else if(Math.abs(s-bs)<=1e-12)tie=true}
  if(!tie)chk('T5 #'+i+' '+k+' elige la mejor clase UCB ('+best+')',last[j]&&last[j].t.ch===best);
  chk('T6 #'+i+' claves de aprendizaje '+k+' = base|ch y base|ctx|ch',last[j]&&JSON.stringify(last[j].t.keys)===JSON.stringify([base+'|'+last[j].t.ch,base+'|r1|-|'+last[j].t.ch]))}
 // sin IA: rasgos aleatorios válidos y sin traitRec
 if(i%6===0){const b=B.gen(D,'Republic',fmt,0,mkr(i*17+3),'custclone');chk('T7 #'+i+' sin IA: traits válidos y legal, sin traitRec',!!b&&!b.traitRec&&CT.bat.includes(b.traits.bat)&&Ar.validate(D,b).ok)}
 const key=JSON.stringify(a.traits);st.var[key]=1;
}
U.push('generados '+st.army+', sin ejército '+st.nul+'; combinaciones de rasgos distintas vistas: '+Object.keys(st.var).length);
U.push('no cubierto: la exploración ε y la actualización posterior de DEC con traitRec (las cubren los oráculos 339/348); Creedless de Mando no se genera');
console.log('ORÁCULO 362 (Custom Clone: rasgos elegidos por la IA en el generador): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x.slice(0,250)));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
