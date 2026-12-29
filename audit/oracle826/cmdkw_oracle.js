// ORÁCULO 826 (cartas de mando: keywords concedidos por el texto «gain(s) … KW» vs SPEC de cardcmd.js)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const CC=require(J+'cardcmd.js');const SPEC=CC.SPEC;const fs=require('fs');
const base=k=>String(k).replace(/\s*\((free )?(card )?action\)/i,'').replace(/:.*$/,'').replace(/\s+(\d+|X)$/,'').trim();
const KWS=new Set();D.units.forEach(u=>(u.kw||[]).forEach(k=>KWS.add(base(k).toLowerCase())));D.upgrades.forEach(u=>{for(const m of (u.txt||'').matchAll(/gains? ([A-Z][A-Za-z\- ]+)/g))void m});
const OTHER=['cardfx.js','tfx.js','state.js','attack.js','cardcmd.js'].map(f=>fs.readFileSync(J+f,'utf8').toLowerCase()).join('\n');
const SRC=['cardcmd.js','cardfx.js'].map(f=>fs.readFileSync(J+f,'utf8').toLowerCase()).join('\n');
const near=(marker,kw,w=900)=>{let i=-1;while((i=SRC.indexOf(marker,i+1))>=0){if(SRC.slice(Math.max(0,i-w),i+w).includes(kw))return true}return false};
// código dedicado por carta (verificado a mano): marcador en el código que implementa la carta
const MARK={'Leaders of the 501st':'refreshleaders','Evasive Action':'evasive','Tactical Strike':'tactical strike','We Do What We Do':'bbrefresh','Size Matters Sometimes':'sms',"I'll Do it Myself!":'do it myself','See You In Hell':'unconcerned'};
let n=0,skip=0;
for(const c of D.commands){if(!c||c.retired)continue;const t=String(c.txt||'');
 // frases «gain(s) A, B and C» / «gains A» (sin «token» después): extrae nombres que son keywords conocidos
 const found=new Set();for(const m of t.matchAll(/\bgains?\s+([^.]{0,140})/gi)){const seg=m[1].split(/\bthis Round\b|\buntil\b|\bwhile\b|\bwhen\b/i)[0];for(const part of seg.split(/,| and | or /i)){const w=base(part.replace(/\btokens?\b.*$/i,'').replace(/^\s*(an?|\d+)\s+/i,'').trim()).toLowerCase();if(w&&KWS.has(w))found.add(w)}}
 if(!found.size){skip++;continue}
 const sp=SPEC[c.name];const blob=JSON.stringify(sp||{}).toLowerCase();
 for(const w of found){tick('kw');
  const inSpec=blob.includes(w);const inCode=OTHER.includes(w)&&(OTHER.includes(c.name.toLowerCase().replace(/'/g,"'"))||false);
  const inOther=(!sp&&OTHER.includes(c.name.toLowerCase()))||(MARK[c.name]&&near(MARK[c.name],w));
  chk(c.i+' '+c.name+': keyword «'+w+'» '+(inSpec?'en SPEC':inOther?'en otro módulo':'AUSENTE (SPEC '+(sp?'sin él':'inexistente')+')'),inSpec||inOther)}}
chk('cobertura keywords de cartas ('+cnt.kw+')',(cnt.kw||0)>=15);
console.log('ORÁCULO 826 (keywords concedidos por cartas de mando):',nchk,'comprobaciones',JSON.stringify(cnt),'sin keywords',skip);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,40).forEach(v=>console.log(v))
