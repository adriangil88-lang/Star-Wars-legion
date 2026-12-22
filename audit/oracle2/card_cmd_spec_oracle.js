// Oráculo de cartas de mando (parte D): contrasta la tabla declarativa SPEC del motor con el TEXTO de la carta.
// Fichas (Aim/Dodge/Surge/Standby/Observation/Supresión) que concede cada cláusula, su cantidad, y las palabras clave (kw) que da la carta.
const J=require('path').resolve(__dirname,'../../js');const D=require('../../data/data.json');const CC=require(J+'/cardcmd.js');
const N={a:1,an:1,one:1,two:2,three:3,1:1,2:2,3:3,4:4};const T={aim:'Aim',dodge:'Dodge',surge:'Surge',standby:'Standby',observation:'Observation',suppression:'Suppression'};
const viol=[];let n=0,toks=0,kws=0;
for(const c of D.commands){const sp=CC.SPEC[c.name];if(!sp)continue;n++;const txt=c.txt;
 const clauses=[].concat(sp.issued||[],sp.reveal||[]);
 for(const cl of clauses){
  if(cl.tok)for(const t in cl.tok){toks++;const re=new RegExp('(\\d+|an?|one|two|three)\\s+'+T[t]+'\\b(?=[^.]*tokens?)','ig');const m=[...txt.matchAll(re)].map(x=>N[x[1].toLowerCase()]);
   if(!m.length)viol.push(['TOKEN','«'+c.name+'»: SPEC da '+cl.tok[t]+' '+T[t]+' pero el texto no menciona fichas de '+T[t],txt.slice(0,120)]);
   else if(!m.includes(cl.tok[t]))viol.push(['CANTIDAD','«'+c.name+'»: SPEC da '+cl.tok[t]+' '+T[t]+'; el texto dice '+m.join('/'),txt.slice(0,120)])}
  (cl.choose||[]).filter(x=>T[x]&&x!=='suppression').forEach(t=>{toks++;if(!new RegExp(T[t]+'\\s+tokens?','i').test(txt))viol.push(['ELECCION','«'+c.name+'»: SPEC ofrece '+T[t]+' que el texto no menciona',txt.slice(0,120)])});
  const norm=x=>x.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]/g,'');const lev=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};const fuzzy=(h,k)=>{const nh=norm(h),nk=norm(k);if(nh.includes(nk))return true;for(let i=0;i+nk.length<=nh.length+2;i++){if(lev(nh.slice(i,i+nk.length),nk)<=Math.max(2,Math.floor(nk.length/5)))return true}return false};
  (cl.kw||[]).forEach(k=>{kws++;if(!fuzzy(txt,k)&&!(k==='Double Attack'&&/2 Attack actions/i.test(txt)))viol.push(['KW','«'+c.name+'»: SPEC concede '+k+' y el texto no lo nombra',txt.slice(0,120)])});
 }}
console.log('cartas con SPEC revisadas',n,'fichas comprobadas',toks,'keywords',kws);
const by={};viol.forEach(v=>(by[v[0]]=by[v[0]]||[]).push(v));for(const k in by){console.log(k,by[k].length);by[k].slice(0,10).forEach(v=>console.log('   ',v[1],'|',v[2]))}
console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');
