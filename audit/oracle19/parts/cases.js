const BL=n=>Array(n).fill("blank");
const UP=n=>{const i=D.upgrades.findIndex(u=>u.name===n);if(i<0)throw new Error('sin mejora '+n);return i};
const BASE_I=D.units.indexOf(bE);
// coloca una unidad (de la lista 'owner') con la mejora 'upName' con su miniatura 0 a 'gap' pulgadas (borde a borde) de la última miniatura de 'ref'
function holder(T,owner,not,ref,gap,upName,o){o=o||{};const id=ids(T,owner).find(i=>!not.includes(i)&&!T.units[i].defeated&&!T.units[i].order)||ids(T,owner).find(i=>!not.includes(i)&&!T.units[i].defeated);if(!id)return null;const U=T.units[id];U.def=BASE_I;U.deployed=true;U.defeated=false;U.upgrades=[UP(upName)];U.upx={};U.tokens=Object.assign({},U.tokens,{suppression:0});
 const rm=T.units[ref].minis.filter(m=>!m.dead);const last=rm[rm.length-1];U.minis.forEach((m,j)=>{m.dead=j>0;m.old=j>0;m.x=last.x+(o.dxx||0);m.y=o.above?rm[0].y-2*R_SMALL-gap:last.y+2*R_SMALL+gap;if(o.above)m.x=rm[0].x;m.ang=0});if(o.exh)U.upx[upName]='x';return id}
const upxOf=(r,id,n)=>(r.S.units[id].upx||{})[n];
const pickTxt=(re,val)=>q=>{if(re.test((q.data&&q.data.txt)||''))return typeof val==='function'?val(q):val;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
function equip(upName,unitName){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(unitName||'Luke Skywalker'),upgrades:[UP(upName)]}],hand:GEN.slice()},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:GEN.slice()}],3);const id=Object.keys(S.units).find(k=>S.units[k].owner===0);return S.units[id]}
const baseCols=pool=>{const b=[];['red','black','white'].forEach(k=>{for(let i=0;i<(pool[k]||0);i++)b.push(k)});return b};
const cnt=(a)=>{const m={};a.forEach(x=>m[x]=(m[x]||0)+1);return JSON.stringify(Object.keys(m).sort().map(k=>k+m[k]))};
