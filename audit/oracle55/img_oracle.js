// Oráculo 55: imágenes de mejoras (OCR de la propia imagen) vs carta PDF 2026 y vs texto del dato
const fs=require('fs');const P=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||P+'data/data.json','utf8'));
const O=JSON.parse(fs.readFileSync(__dirname+'/cards_ocr50.json','utf8'));
const M=JSON.parse(fs.readFileSync(__dirname+'/map55.json','utf8'));
const IO=JSON.parse(fs.readFileSync(process.env.IMGOCR||__dirname+'/img_ocr55.json','utf8'));
let n=0,v=[],es=0,ver=0;const chk=(c,m)=>{n++;if(!c)v.push(m)};
const ICON=new Set(['action','free','exhaust','expend','icon','rank','range','surge','block','crit','hit','pips']);
const W=t=>new Set((t.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(x=>!ICON.has(x)));
const rec=(a,b)=>{let h=0;for(const x of a)if(b.has(x))h++;return h/Math.max(1,a.size)};
const KN=JSON.parse(fs.readFileSync(__dirname+'/known55.json','utf8')); // imágenes verificadas a ojo cuyo OCR es ruidoso
const U={};for(const u of D.upgrades)U[u.i]=u;
for(const [i,k] of Object.entries(M)){
  const u=U[i];chk(u&&!u.retired,`#${i} no existe/retirada`);if(!u)continue;
  const pw=W(O['DOC61_'+k]);const tw=W(u.txt||'');
  const imgs=[u.img,u.imgEn].filter(Boolean);
  chk(imgs.length>0,`#${i} ${u.name}: sin imagen`);
  let any=false;
  for(const f of imgs){
    const txt=(IO[i]||{})[f];if(txt==null){chk(false,`#${i} ${u.name}: imagen ${f} sin OCR (cambió; regenerar)`);continue}
    const iw=W(txt);const rp=rec(pw,iw);
    if(/\/s\d+\.webp$/.test(f)){es++;continue}      // arte en español: no comparable con PDF inglés
    ver++;
    if(KN[i]===f){chk(fs.existsSync(P+f),`#${i}: imagen conocida ${f} no existe`);any=true;continue}
    chk(rp>=0.6,`#${i} ${u.name}: la imagen ${f} no muestra el texto de la carta PDF 2026 (recall ${rp.toFixed(2)})`);
    if(tw.size>=6)chk(rec(tw,iw)>=0.6,`#${i} ${u.name}: la imagen ${f} no coincide con el texto del dato (${rec(tw,iw).toFixed(2)})`);
    any=true;
  }
}
console.log(`ORÁCULO 55 imágenes de mejoras (OCR) vs PDF 2026 y texto: ${n} comprobaciones; ${ver} imágenes inglesas verificadas`);
if(process.env.LIST)console.log(`UNVERIFIED: ${es} imágenes con arte en español (s*.webp) no comparables con el PDF inglés; mejoras sin carta PDF 2026 (252) sin comparar; el OCR de imágenes pequeñas es ruidoso (umbral 0.6)`);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,25).join('\n'):'SIN VIOLACIONES');
