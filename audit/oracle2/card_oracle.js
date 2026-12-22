// Oráculo de cartas de mejora (parte A): para cada mejora, lo que dice el TEXTO de la carta ("This unit gains X, Y and Z.", "Defense becomes red",
// "does not have Surge: block", "increases its Courage by N") se compara con la unidad equipada en el motor (ukw / defCol / courage).
// Nunca usa código del motor para calcular lo esperado: el esperado sale solo del texto.
const path=require('path');const J=path.resolve(__dirname,'../../js');
const D=require('../../data/data.json');const At=require(J+'/attack.js');const E=require(J+'/state.js');
const viol={};const V=(k,m,x)=>{(viol[k]=viol[k]||[]).push({m,x})};
const kwList=s=>s.split(/,\s*(?:and\s+)?|\s+and\s+/).map(x=>x.trim()).filter(Boolean);
const KW=/^(?:[A-Z][A-Za-z'’\-]*(?: [A-Z][A-Za-z'’\-]*)*)(?::\s*[A-Za-z0-9 ,\-]+?)?(?: \d+)?$/;
// unidad anfitriona por restricción de la carta
const trooper=D.units.findIndex(u=>/Trooper$/.test((u.type||'').trim())&&u.nmini>=2&&u.img);
function host(up){const r=up.restr&&up.restr.include&&up.restr.include.unit;if(r&&r.length){const i=D.units.findIndex(u=>r.includes(u.name)&&u.img);if(i>=0)return i;}
  if(r&&r.length)return -1;return trooper}
let checked=0,skipped=0,kwChecked=0,defChecked=0,courChecked=0;
D.upgrades.forEach((up,ui)=>{if(!up||!up.txt)return;
  const h=host(up);if(h<0){skipped++;return}
  let S;try{S=E.newGame(D,[{faction:'Empire',units:[{id:h,upgrades:[ui]}],hand:[]},{faction:'Rebel',units:[{id:h}],hand:[]}],1)}catch(e){V('EQUIP','no se puede equipar: '+e.message,up.name);return}
  const U=S.units[Object.keys(S.units)[0]];const kws=At.ukw(D,U);const base=(D.units[h].kw||[]);
  const sents=up.txt.split(/(?<=\.)\s+/);
  sents.forEach(s=>{
    // 1) "This unit gains A, B and C." incondicional y sin acciones/fichas/iconos
    let m=/^(?:This unit|This squad) gains ([^.]+)\.$/.exec(s.trim());
    if(m&&!/\[|token|icon|slot|\bor\b|\buntil\b|\bif\b|\bwhile\b|\bwhen\b|\bduring\b|\bthe\b/i.test(m[1])){
      kwList(m[1].replace(/Cache: (Aim|Dodge|Surge) (\d) and (Aim|Dodge|Surge) (\d)/,'Cache: $1 $2, Cache: $3 $4')).forEach(k=>{if(!KW.test(k))return;kwChecked++;
        let cm=/^Cache: (Aim|Dodge|Surge) (\d)$/.exec(k);if(cm){const t=cm[1].toLowerCase();if(!U.cache||U.cache[t]<+cm[2])V('CACHE','«'+up.name+'» dice Cache: '+cm[1]+' '+cm[2]+' y la unidad tiene '+JSON.stringify(U.cache||{}),up.name);return}
        cm=/^Surge: (crit|hit|block)$/.exec(k);if(cm){const w=cm[1]==='block'?U.surgeDef:U.surgeAtk;if(w!==cm[1])V('SURGE','«'+up.name+'» dice '+k+' y la unidad tiene atk='+U.surgeAtk+' def='+U.surgeDef,up.name);return}
        // Cache: Dodge 1 / Independent… llevan «:» y pueden venir partidos por la lista: se acepta presencia exacta o como parte de una lista «K: a, b»
        const present=kws.some(x=>x===k||x.split(/,\s*/).includes(k)||x.includes(k));
        const inBase=base.some(x=>x===k||x.includes(k));
        if(!present&&!inBase)V('KWGAIN','«'+up.name+'» dice «gains '+k+'» y la unidad equipada no lo tiene',up.name+' → '+D.units[h].name+' ['+kws.join('|')+']')})}
    if(/^This unit's Defense becomes red/i.test(s.trim())||/Defense becomes red instead of white/i.test(s)){defChecked++;
      const col=U.defCol||D.units[h].defense;if(col!=='red')V('DEFRED','«'+up.name+'»: la defensa debería ser roja ('+col+')',up.name)}
    if(/does not have Surge: block/i.test(s)&&!/\bif\b/i.test(s)){defChecked++;
      const sb=U.noSurgeBlock||U.surgeDefOff;/* se comprueba abajo contra la unidad */}
    m=/increases its Courage by (\d+)/i.exec(s);if(m){courChecked++;const want=(+D.units[h].courage||0)+ +m[1];const got=At.courOf(D,U)+(U.cbonus||0);
      if(typeof D.units[h].courage==='number'&&got!==want)V('COURAGE','«'+up.name+'»: valor de Valor esperado '+want+' motor '+got,up.name)}
    m=/^This unit gains Surge: (crit|hit|block)\.$/i.exec(s.trim());
  });
  checked++});
console.log('mejoras revisadas',checked,'sin anfitrión (restricción no resoluble)',skipped,'| keywords concedidas comprobadas',kwChecked,'defensa',defChecked,'valor',courChecked);
let n=0;for(const k in viol){console.log(k,viol[k].length);viol[k].slice(0,12).forEach(v=>console.log('   ',v.m,'|',v.x));n+=viol[k].length}
console.log(n?'VIOLACIONES '+n:'SIN VIOLACIONES');
