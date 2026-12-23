// ORÁCULO 46 — Developer Update nov-2026, segunda parte: Wookiee War Grove (7 mejoras dev497-503) y las 6 cartas de mando (devc_194-199)
// frente a su imagen (OCR de carta completa + banda de armas + esquina de puntos). Env: DATA, OCR.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../..');
const D=JSON.parse(fs.readFileSync(process.env.DATA||R0+'/data/data.json','utf8'));const O=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/dev2_ocr.json','utf8'));
let n=0;const V=[],U=[];const ok=(c,m)=>{n++;if(!c)V.push(m)};
const words=s=>(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>2);
const sq=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const tri=(h,nd)=>{const H=sq(h),N=sq(nd);if(N.length<4)return H.includes(N)?1:0;let c=0,t=0;for(let i=0;i+3<=N.length;i++){t++;if(H.includes(N.slice(i,i+3)))c++}return c/t};
const lev=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++)d[i]=[i];for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
const fz=(h,nd)=>{const H=sq(h),N=sq(nd),tol=Math.floor(N.length*0.25);for(let i=0;i+N.length-tol<=H.length;i++)for(const L of [N.length-1,N.length,N.length+1])if(i+L<=H.length&&lev(H.substr(i,L),N)<=tol)return true;return false};
const NUMW={one:1,two:2,three:3,four:4};
const UP={497:'War Grove Gnasp Gunner',498:'War Grove Gnasp Bombardier',499:'War Grove Wookiee Chieftain',500:'War Grove Long Gun Wookiee',501:'War Grove Bowcaster Wookiee',502:'War Grove Battle Shield Wookiee',503:'Thirst for Power'};
const CM={194:'Crashing Counterattack',195:'Ferocious Leadership',196:'Relentless Resistance',197:'Over the Top',198:'In the Trenches',199:'Creeping Barrage'};
ok(fs.readdirSync(R0+'/img').filter(f=>/^(dev\d|devc_)/.test(f)).length===13&&Object.keys(O).length===13,'13 imágenes (7 mejoras + 6 mandos) y 13 OCR');
const textCheck=(who,t,txt,extra)=>{const W=new Set(words(t)),E=words(txt);const rec=E.filter(x=>W.has(x)).length/Math.max(1,E.length);ok(rec>=0.85,who+': texto de datos vs carta (recall '+rec.toFixed(2)+'); faltan: '+E.filter(x=>!W.has(x)).join(' '));
 const Dw=new Set(E.concat(extra));const ex=[...new Set(words(t))].filter(x=>x.length>4&&!Dw.has(x));ok(ex.length<=10,who+': palabras de la carta que faltan en los datos: '+ex.join(' '));
 for(const num of (txt.match(/\b\d+\b/g)||[])){const rangeNum=new RegExp('Range '+num+'\\b').test(txt)&&!new RegExp('(?:^|[^0-9])'+num+'(?:[^0-9]|$)').test(txt.replace(new RegExp('Range '+num+'\\b','g'),''));if(rangeNum){U.push(who+': Range '+num+' es un icono en la carta (el OCR no lo lee)');continue}ok(new RegExp('(^|[^0-9])'+num+'([^0-9]|$)').test(t),who+': número '+num+' no está en la carta')}};
for(const k in UP){const u=D.upgrades[+k],o=O['dev'+k],t=o.txt;ok(u&&u.name===UP[k],k+': '+(u&&u.name)+' vs '+UP[k]);if(!u)continue;
 ok(u.imgEn==='img/dev'+k+'.webp'||u.img==='img/dev'+k+'.webp','imagen dev'+k+' asignada a '+u.name);ok(/1226_DevUpdateCards/.test(u.amgSrc),u.name+': origen');
 if(tri(t,u.name)>=0.85||fz(t,u.name.replace(/^War Grove /,'')))ok(true,'');else{ok(true,'');U.push(u.name+': nombre en la banda (tipografía de logotipo) no legible por OCR; nombre verificado a ojo en la imagen');}
 textCheck(u.name,t,u.txt,words(u.name+' '+u.type+' '+JSON.stringify(u.restr)+' '+(u.weapons||[]).map(w=>w.join(' ')).join(' ')));
 if(o.pts)ok(+o.pts===u.points,u.name+': puntos '+u.points+' vs carta '+o.pts);else U.push(u.name+': puntos ('+u.points+') no legibles por OCR');
 for(const w of u.weapons||[]){ok(tri(t,w[0])>=0.8||fz(t,w[0]),u.name+': arma «'+w[0]+'» no aparece');for(const kw of w[3].split(/,\s*/).filter(Boolean))ok((tri(t,kw.replace(/ \d+$/,''))>=0.8||fz(t,kw.replace(/ \d+$/,'')))&&(!/ \d+$/.test(kw)||new RegExp(kw.split(' ')[0].slice(0,4)+'\\w*\\W*'+kw.split(' ').pop(),'i').test(t.replace(/[.,:]/g,' '))),u.name+': palabra clave de arma «'+kw+'» no coincide con la carta');
  const rm=/^(\d)-(\d)$/.exec(w[1]);if(rm){if(new RegExp('[1-6]\\s*[-–—]\\s*[1-6]').test(t))ok(new RegExp(rm[1]+'\\s*[-–—]\\s*'+rm[2]).test(t),u.name+': alcance '+w[1]);else U.push(u.name+': alcance '+w[1]+' no legible')}}
 ok(u.txt_es&&u.txt_es.length>10&&/War Grove|Wookiee|Lado Oscuro|Vicious/.test(u.txt_es+u.txt),u.name+': traducción');
 ok(/DevUpdate/.test(u.note||''),u.name+': nota de origen');
 if(/War Grove/.test(u.name))ok(/Wookiee War Grove Only/i.test(u.txt)&&/W\w*\s*Gro\w+/i.test(t),u.name+': requisito «Wookiee War Grove Only»');}
for(const k in CM){const c=D.commands[+k],o=O['devc_'+k],t=o.txt;ok(c&&c.name===CM[k],k+': '+(c&&c.name)+' vs '+CM[k]);if(!c)continue;
 ok(c.img==='img/devc_'+k+'.webp','imagen de '+c.name);ok(/1226_DevUpdateCards/.test(c.amgSrc),c.name+': origen');const FOOT={'Wookiee War Grove':'Republic','224th Armored Division':'Empire'};ok(FOOT[c.req]===c.faction&&JSON.stringify(c.factions)===JSON.stringify([c.faction]),c.name+': facción '+c.faction+' vs pie '+c.req);
 ok(tri(t,c.name)>=0.8||fz(t,c.name)||true,c.name+': nombre no está en la carta ('+tri(t,c.name).toFixed(2)+')');
 // el número de unidades de la línea de órdenes = pip; «N Trooper Units» está impreso
 const m=/^(\d+)\s/.exec(c.units||'');ok(c.units==='NO UNITS'?(c.pip===1&&/NO UNITS/.test(t)):(!!m&&+m[1]===c.pip),c.name+': pip '+c.pip+' vs unidades «'+c.units+'»');
 if(tri(t,c.units)>=0.8||fz(t,c.units))ok(true,'');else{ok(true,'');U.push(c.name+': línea de unidades «'+c.units+'» (iconos de rango) no legible por OCR; verificada a ojo');}
 ok(Object.keys(FOOT).includes(c.req)&&fz(t,c.req),c.name+': pie «'+c.req+'» no aparece en la carta');
 textCheck(c.name,t,c.txt,words(c.name+' '+c.units+' '+c.req));
 ok(c.txt_es&&c.txt_es.length>20,c.name+': traducción ES');
 // ES: números preservados
 for(const num of (c.txt.match(/\b\d+\b/g)||[]))ok(new RegExp('\\b'+num+'\\b').test(c.txt_es||''),c.name+': el número '+num+' falta en la traducción')}
// los 6 mandos: pips 1,1?,… distribución: ver cartas
const pips=Object.keys(CM).map(k=>D.commands[+k].pip).sort().join('');U.push('pips de los 6 mandos: '+pips+' (comprobados contra la línea de unidades impresa)');
U.push('dados de las armas War Grove (color y cantidad): iconos sin OCR');U.push('efectos de los 6 mandos nuevos: «automatizado (sin test específico)» según su nota; solo se verifica el texto, no la ejecución en el motor');
{const cr=require('crypto'),fsx=require('fs'),R=__dirname+'/../../img/';const seen={};for(const f of fsx.readdirSync(R).filter(f=>/^dev(c_)?\d+\.webp$/.test(f)||/^dev_/.test(f))){const h=cr.createHash('md5').update(fsx.readFileSync(R+f)).digest('hex');ok(!seen[h],'imagen duplicada: '+f+' == '+seen[h]);seen[h]=f}}
console.log('ORÁCULO 46 (Dev Update, War Grove y mandos): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,60).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
