// ORÁCULO 219: dados. Caras oficiales (reglamento: Dice) frente a js/dice.js y a rollRedDef/rollWhiteDef de state.js.
// D1 caras exactas por color (ataque/defensa) · D2 8 caras ataque, 6 defensa · D3 1ª–2ª: 100k tiradas por dado, frecuencia dentro de 4σ (semilla fija) · D4 subir/bajar color: rojo→rojo, blanco↔negro↔rojo · D5 state.js rollRedDef/rollWhiteDef: 3/1/2 y 1/1/4 (ejecutando la función extraída de la fuente) · D6 PRNG del motor uniforme (chi²) · D7 rollPool conserva color/longitud.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');const Dice=require(R0+'js/dice.js');
let N=0,V=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%5===0)ok=!ok;if(!ok)V.push(l)};
const OFF={atk:{red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}},def:{red:{block:3,surge:1,blank:2},white:{block:1,surge:1,blank:4}}};
const cnt=a=>a.reduce((m,f)=>(m[f]=(m[f]||0)+1,m),{});
for(const k of ['atk','def'])for(const c of Object.keys(OFF[k])){const f=Dice[k.toUpperCase()][c];const o=OFF[k][c];const n=Object.values(o).reduce((a,b)=>a+b,0);
 chk('D2 '+k+c+' nº caras',f.length===n);const cc=cnt(f);for(const x of new Set([...Object.keys(o),...Object.keys(cc)]))chk('D1 '+k+' '+c+' '+x,(cc[x]||0)===(o[x]||0))}
function lcg(s){let x=s>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
for(const k of ['atk','def'])for(const c of Object.keys(OFF[k])){const r=lcg(7),M=100000,got={};for(let i=0;i<M;i++){const f=Dice.rollDie(r,k,c).face;got[f]=(got[f]||0)+1}
 const o=OFF[k][c],n=Object.values(o).reduce((a,b)=>a+b,0);for(const f of Object.keys(o)){const p=o[f]/n,sd=Math.sqrt(M*p*(1-p));chk('D3 '+k+' '+c+' '+f+' frec '+got[f],Math.abs((got[f]||0)-M*p)<4*sd)}
 chk('D3 '+k+' '+c+' sin caras ajenas',Object.keys(got).every(f=>f in o))}
chk('D4 subir',Dice.UP.white==='black'&&Dice.UP.black==='red'&&Dice.UP.red==='red');chk('D4 bajar',Dice.DOWN.red==='black'&&Dice.DOWN.black==='white'&&Dice.DOWN.white==='white');
const st=fs.readFileSync(R0+'js/state.js','utf8');
for(const [nm,o] of [['rollRedDef',{block:3,surge:1,blank:2}],['rollWhiteDef',{block:1,surge:1,blank:4}]]){const m=st.match(new RegExp('function '+nm+'\\(S\\)\\{[^\\n]*?\\}\\s*(?=//|\\n)'));chk('D5 '+nm+' localizada',!!m);if(!m)continue;const rnd=eval('(function(){const rnd=S=>S.next();'+m[0]+';return '+nm+'})()');
 const lst=Object.entries(o).flatMap(([f,n])=>Array(n).fill(f));for(let t=0;t<6;t++)chk('D5 '+nm+' cara '+t,rnd({next:()=>(t+0.5)/6})===lst[t]);
 const got={};const r=lcg(11),M=60000;for(let i=0;i<M;i++){const f=rnd({next:r});got[f]=(got[f]||0)+1}
 for(const f of Object.keys(o)){const p=o[f]/6,sd=Math.sqrt(M*p*(1-p));chk('D5 '+nm+' '+f+' frec '+got[f],Math.abs((got[f]||0)-M*p)<4*sd)}}
{const m=st.match(/function rnd\(S\)\{[^\n]*\}/);chk('D6 rnd localizada',!!m);if(m){const rn=eval('('+m[0].replace('function rnd','function')+')');const S={rng:12345},K=20,M=200000,b=Array(K).fill(0);for(let i=0;i<M;i++)b[Math.floor(rn(S)*K)]++;let x2=0;b.forEach(c=>x2+=(c-M/K)**2/(M/K));chk('D6 chi² uniforme '+x2.toFixed(1),x2<43.8)}}
const P=Dice.rollPool(lcg(3),'atk',['red','black','white','red']);chk('D7 rollPool',P.length===4&&P.map(d=>d.color).join()==='red,black,white,red');
console.log('ORÁCULO 219 (dados): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: 1');if(process.env.LIST)console.log('  - las caras oficiales se toman del reglamento de memoria de diseño (no hay OCR de dados en los PDFs)');
