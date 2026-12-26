// ORÁCULO 322: manifest.webmanifest + iconos + registro del service worker (independiente del motor)
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');
let n=0,V=0,U=0;const k=+(process.env.MUT?7:0);
function chk(id,ok,msg){n++;if(k&&n%k===0)ok=!ok;if(!ok){V++;console.log('VIOL',id,msg)}}
const m=JSON.parse(fs.readFileSync(R+'/manifest.webmanifest','utf8'));
chk('M1',typeof m.name==='string'&&m.name.length>0,'name');
chk('M2',typeof m.short_name==='string'&&m.short_name.length<=12,'short_name ≤12');
chk('M3',m.display==='standalone'||m.display==='fullscreen','display');
chk('M4',fs.existsSync(path.join(R,m.start_url)),'start_url existe '+m.start_url);
chk('M5',/^#[0-9a-f]{6}$/i.test(m.theme_color)&&/^#[0-9a-f]{6}$/i.test(m.background_color),'colores hex');
const idx=fs.readFileSync(R+'/index.html','utf8');
const tc=(idx.match(/name="theme-color" content="(#[0-9a-fA-F]{6})"/)||[])[1];
chk('M6',!tc||tc.toLowerCase()===m.theme_color.toLowerCase(),'theme-color index = manifest');
chk('M7',/rel="manifest" href="manifest.webmanifest"/.test(idx),'index enlaza manifest');
chk('M8',/apple-touch-icon/.test(idx),'apple-touch-icon');
let has192=0,has512=0;
for(const i of m.icons){
 const f=path.join(R,i.src);chk('I1',fs.existsSync(f),'icono '+i.src);if(!fs.existsSync(f))continue;
 const b=fs.readFileSync(f);chk('I2',b.slice(0,8).toString('hex')==='89504e470d0a1a0a','PNG '+i.src);
 const w=b.readUInt32BE(16),h=b.readUInt32BE(20);chk('I3',i.sizes===w+'x'+h,'tamaño declarado '+i.sizes+' vs '+w+'x'+h);
 chk('I4',w===h,'cuadrado');if(w===192)has192++;if(w===512)has512++;
 chk('I5',i.type==='image/png','type');
}
chk('I6',has192>=1&&has512>=1,'iconos 192 y 512 (requisito instalable)');
chk('I7',m.icons.some(i=>/maskable/.test(i.purpose||'')),'icono maskable');
// sw: registro y precache
const sw=fs.readFileSync(R+'/sw.js','utf8');
chk('S1',/manifest\.webmanifest/.test(sw),'sw precachea manifest');
chk('S2',/icons\/icon-192\.png/.test(sw)&&/icons\/icon-512\.png/.test(sw),'sw precachea iconos');
chk('S3',/updateViaCache:'none'/.test(idx),'registro sin caché HTTP del sw');
chk('S4',/skipWaiting|SKIP_WAITING/.test(sw),'sw maneja actualización');
chk('S5',/start_url|index\.html/.test(sw)||/'\.\/'/.test(sw),'sw precachea la página de inicio');
if(!m.scope)U++;if(!m.shortcuts)U++;if(!m.id)U++;
console.log('ORÁCULO 322 (manifest/iconos/SW): '+n+' comprobaciones');
console.log(V?'VIOLACIONES '+V:'SIN VIOLACIONES');console.log('UNVERIFIED: '+U+' (sin scope/shortcuts/id en el manifest: opcionales)');
