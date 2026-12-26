// Oráculo 348: ai2.decide (decisiones opcionales por clase aprendida: choice y place opcional) recalculado de forma independiente
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const A=require(J+'/ai2.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%67===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||348;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const EPS={easy:.35,medium:.12,hard:.04};
const score=(DEC,base,c,ctx,tot)=>{const g=DEC[base+'|'+c]||[0,0],x=DEC[base+'|'+ctx+'|'+c]||[0,0];const gm=(g[0]+1)/(g[1]+2);const m=(x[0]+2*gm)/(x[1]+2);return m+0.5*Math.sqrt(Math.log(tot+1)/(x[1]+1))};
const cls=o=>{if(o===true||o===false||o==null)return String(o);return String(o).replace(/\bu\d+\b/g,'U')};
const OPTS=['me','them','u3','u12','unit:u4','skip','yes','no',true,false,'u7','x'];
const KINDS=['dmg','cover1','cover2_','rally','atkAsk','strain'];
for(let i=0;i<1200;i++){
 const lv=['easy','medium','hard'][i%3];A.use(lv);const round=ri(1,6);const S={round,units:{}};const rb=round<=2?'r1':round<=4?'r2':'r3';let ctx=rb+'|-';
 const kind=KINDS[ri(0,KINDS.length-1)];const atk=kind==='atkAsk';const data={kind:rnd()<.5?kind:undefined};const hits=ri(0,6),crits=ri(0,3),tokens=ri(0,5);
 const pd={k:'choice',opts:[],eff:atk?'atkAsk':kind,data:rnd()<.5?data:{}};if(atk){pd.eff='atkAsk';pd.data={hits,crits,tokens,kind:undefined};ctx+='|h'+Math.min(hits,4)+'c'+Math.min(crits,2)+'t'+Math.min(tokens,3)}
 const n=ri(2,6);for(let k=0;k<n;k++)pd.opts.push(OPTS[ri(0,OPTS.length-1)]);
 const base=String((pd.data&&pd.data.kind)||pd.eff||'?').replace(/\d+_?$/,'').replace(/\bu\d+\b/g,'U');
 const groups=new Map();for(const o of pd.opts){const c=cls(o);if(!groups.has(c))groups.set(c,[]);groups.get(c).push(o)}const keys=[...groups.keys()];
 const DEC={};for(const c of keys){if(rnd()<.7){const g=ri(0,40);DEC[base+'|'+c]=[ri(0,g),g]}if(rnd()<.7){const g=ri(0,30);DEC[base+'|'+ctx+'|'+c]=[ri(0,g),g]}}
 A.setDec(DEC);A.resetDec();
 const ans={choice:pd.opts[ri(0,pd.opts.length-1)]};
 const got=A.decide(S,pd,ans,lv,()=>0.999,0);
 if(keys.length<2){chk('C0 #'+i+': con <2 clases devuelve la respuesta por defecto',got===ans)}
 else{let tot=1;for(const c of keys){const e=DEC[base+'|'+ctx+'|'+c];if(e)tot+=e[1]}let best=null,bs=-1e9,tie=false;for(const c of keys){const s=score(DEC,base,c,ctx,tot);if(s>bs+1e-12){bs=s;best=c;tie=false}else if(Math.abs(s-bs)<=1e-12)tie=true}
  chk('C1 #'+i+' ('+lv+'): el resultado es una de las opciones',got&&pd.opts.includes(got.choice));
  if(!tie){chk('C2 #'+i+': codicioso elige la clase de mayor puntuación UCB ('+best+')',cls(got.choice)===best);
   if(cls(ans.choice)===best)chk('C3 #'+i+': si la clase elegida contiene la respuesta por defecto, se mantiene',got.choice===ans.choice)}
  // exploración: r()=0 → primera clase en orden de aparición
  A.resetDec();const gx=A.decide(S,pd,ans,lv,()=>0,0);chk('C4 #'+i+': r()=0 explora la primera clase',cls(gx.choice)===keys[0]);
  // registro: learnDec suma 1 partida (ganador) a las claves base|clase y base|ctx|clase de la clase elegida
  A.setDec({});const D2=A.brain(lv).DEC;A.resetDec();const gg=A.decide(S,pd,ans,lv,()=>0.999,0);A.learnDec(0);const c=cls(gg.choice);
  chk('C5 #'+i+': learnDec registra [1,1] en las dos claves de la clase elegida',JSON.stringify(D2[base+'|'+c])==='[1,1]'&&JSON.stringify(D2[base+'|'+ctx+'|'+c])==='[1,1]'&&Object.keys(D2).length===2)}
 // decisiones que no son de clase: se devuelven sin tocar
 const other={k:'units',opts:['a','b'],eff:'zz'};const o2=A.decide(S,other,ans,lv,()=>0.5,0);chk('N1 #'+i+': k≠choice/place devuelve ans intacto',o2===ans);
 const one={k:'choice',opts:['only'],eff:'zz'};chk('N2 #'+i+': una sola opción devuelve ans',A.decide(S,one,ans,lv,()=>0.5,0)===ans);
 // colocación opcional: place/skip por UCB
 const pp={k:'place',optional:true,eff:'pl'+ri(0,3)};const b2=pp.eff;const D3={};for(const c of['place','skip']){if(rnd()<.7){const g=ri(0,40);D3[b2+'|'+c]=[ri(0,g),g]}if(rnd()<.7){const g=ri(0,30);D3[b2+'|'+rb+'|-|'+c]=[ri(0,g),g]}}
 A.setDec(D3);A.resetDec();const pa=rnd()<.5?{x:5,y:6}:{skip:true};const pr=A.decide(S,pp,pa,lv,()=>0.999,0);
 const cx=rb+'|-';const tt=1+((D3[b2+'|'+cx+'|place']||[0,1])[1])+((D3[b2+'|'+cx+'|skip']||[0,1])[1]);const sp=score(D3,b2,'place',cx,tt),ss=score(D3,b2,'skip',cx,tt);
 if(Math.abs(sp-ss)>1e-12){const wantPlace=sp>=ss;const isSkip=!!pr.skip;chk('L1 #'+i+': colocación opcional: '+(wantPlace?'coloca':'omite')+' según UCB (sin colocación del motor ⇒ omite)',isSkip===(!wantPlace||!!pa.skip));if(wantPlace&&!pa.skip)chk('L2 #'+i+': si coloca, mantiene la colocación del motor',pr===pa)}}
U.push('no se verifica el aprendizaje a largo plazo (convergencia a mejor política) ni refine (elección por simulación con pesos W)');
console.log('ORÁCULO 348 (ai2.decide: choice y place opcional): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);
