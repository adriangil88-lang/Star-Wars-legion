// Oráculo 147 (independiente): RESTOS DE OCR en los textos EN de data.json (cartas de mando, mejoras, unidades, armas, palabras clave, batalla)
//  CASE : palabra con mayúsculas intercaladas («ImPeERvious», «THe», «Hotp») que no es siglas ni camelCase conocido (se compara con el vocabulario).
//  NEAR : palabra rara (1 aparición en todo el corpus) a distancia de edición <=1 (o <=2 si longitud>=6) de una palabra frecuente (>=4 apariciones) y que NO es nombre propio:
//         candidato a error de OCR; se confirma a mano la primera vez y las confirmadas como válidas se guardan en OK.
//  JUNK : símbolos de basura OCR (_ | > } { ~ ^ \ ¦) dentro del texto.
// Mutaciones: MUT=case (inyecta «ImPeERvious2» sintético), near, junk sobre una copia en memoria del corpus.
const fs=require('fs'),path=require('path');const D=JSON.parse(fs.readFileSync(path.join(__dirname,'../../data/data.json')));
const OK=new Set(fs.existsSync(path.join(__dirname,'ok.txt'))?fs.readFileSync(path.join(__dirname,'ok.txt'),'utf8').split(/\s+/).filter(Boolean).map(s=>s.toLowerCase()):[]);
const texts=[];
const FIELDS=['txt','text','desc','effect','name','kwtxt','flavor'];
function walk(o,p,pth){if(o==null)return;if(typeof o==='string'){if(/(^|\.)(txt|text|desc|effect|kwtxt|requirement|req|condition|objective)$/.test(pth)&&o.length>3)texts.push({p:pth,s:o});return}
 if(Array.isArray(o)){o.forEach((x,i)=>walk(x,p,pth))}else if(typeof o==='object'){for(const k in o)walk(o[k],p,pth?pth+'.'+k:k)}}
for(const k of ['commands','upgrades','units','weapons','keywords','battle','kw','conditions'])if(D[k])walk(D[k],k,k);
if(process.env.MUT==='case')texts.push({p:'mut',s:'unit gains ImPeERvious2 this Round'});
if(process.env.MUT==='junk')texts.push({p:'mut',s:'it gains 1 Aim token _ and | Dodge'});
if(process.env.MUT==='near')texts.push({p:'mut',s:'The Hotp THe Line of units'});
const tok=s=>s.match(/[A-Za-z][A-Za-z'’\-]*/g)||[];
const freq={};for(const t of texts)for(const w of tok(t.s)){const l=w.toLowerCase();freq[l]=(freq[l]||0)+1}
const dist=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;const m=[];for(let i=0;i<=a.length;i++){m[i]=[i];}for(let j=0;j<=b.length;j++)m[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]};
const common=Object.keys(freq).filter(w=>freq[w]>=4&&w.length>=4);
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<40)V[id].ej.push(m.slice(0,200))};
const seen=new Set();
for(const t of texts){
 if(/[_|}{~\^\\¦>]/.test(t.s.replace(/->|=>|>=| \| /g,' ')))viol('JUNK',t.p+': «'+t.s.replace(/\s+/g,' ').slice(0,110)+'»');
 for(const w of tok(t.s)){const l=w.toLowerCase();if(OK.has(l)||seen.has(w+t.p))continue;
  if(/[a-z][A-Z]/.test(w)&&!/^(Mc|Mac)/.test(w)&&!OK.has(l)){seen.add(w+t.p);viol('CASE',t.p+': «'+w+'»');continue}
  if(w.length>=3&&/^[A-Z][A-Z]+[a-z]+$/.test(w)&&!OK.has(l)){seen.add(w+t.p);viol('CASE',t.p+': «'+w+'»');continue}
  if(process.env.NEAR&&freq[l]===1&&w.length>=4&&!/^[A-Z]/.test(w)){const lim=w.length>=6?2:1;const near=common.find(c=>c!==l&&dist(l,c)<=lim);if(near){seen.add(w+t.p);viol('NEAR',t.p+': «'+w+'» ~ «'+near+'»')}}}}
const ks=Object.keys(V);
console.log('ORÁCULO 147 (restos de OCR en textos EN): '+texts.length+' textos, '+Object.keys(freq).length+' palabras distintas');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
console.log('UNVERIFIED: 1');if(process.env.LIST)console.log('  - NEAR solo detecta palabras raras cercanas a una frecuente: un error de OCR que produzca otra palabra frecuente válida («he»→«the») no se ve');
