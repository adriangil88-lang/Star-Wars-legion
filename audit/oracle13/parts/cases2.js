// ===== G Guardian X (p.53): tropa aliada a Range 1 y LOS del Guardian, ataque a distancia =====
const COU=u=>+D.units[u.def].courage;
function guard(o){o=o||{};let GID=null;
 const r=rng(Object.assign({},o,{pre:(T,X,EN)=>{const f=T.units[X].owner,e=1-f;GID=ids(T,e).find(id=>id!==EN&&!T.units[id].defeated&&/Trooper$/.test(D.units[T.units[id].def].type.trim()));if(GID==null)return;
  T.units[GID].def=synthD({kw:o.gkw||['Guardian '+(o.g||1)],defense:'white'});T.units[GID].deployed=true;T.units[GID].defeated=false;
  T.units[GID].minis.forEach((m,j)=>{m.dead=false;m.x=10+(o.dx||(6+2*R_SMALL))+(o.gdx||0);m.y=22+j*1.15;m.ang=0});
  T.units[GID].tokens.suppression=o.gsup||0;if(o.gpre)o.gpre(T,GID,EN);if(o.pre2)o.pre2(T,X,EN)}}));
 if(r)r.GID=GID;return r}
const lostU=(r,id)=>{const U=r.S.units[id];const w=D.units[U.def].wounds||1;return U.minis.reduce((t,m)=>t+(m.dead?w:(m.wounds||0)),0)};
for(const g of [1,2,3])for(const H of [1,2,4])for(const gd of [['blank','blank','blank','blank'],['block','block','block','block'],['block','blank','block','blank']]){
 const r=guard({g,atk:Array(H).fill('hit'),w:{dice:{red:H},kw:[]},def:gd.slice(0,Math.min(g,H)).concat(['blank','blank','blank','blank','blank','blank','blank','blank'])});if(!r||!r.sum||r.GID==null){V('GUARDIAN','sin resultado');continue}
 const n=Math.min(g,H);const gb=gd.slice(0,n).filter(f=>f==='blank').length;const rest=H-n;
 chk('GUARDIAN',wd(r)===rest&&lostU(r,r.GID)===gb&&(r.S.units[r.GID].tokens.suppression||0)===1,'Guardian '+g+' contra '+H+' impactos, dados del guardián '+gd.slice(0,n).join(',')+': esperado '+rest+' Heridas al defensor, '+gb+' al Guardian y 1 Supresión; motor '+wd(r)+'/'+lostU(r,r.GID)+'/'+(r.S.units[r.GID].tokens.suppression||0))}
// Guardian no puede usarse si el defensor también tiene Guardian, si el protector está Suppressed (>= Coraje), si no es Trooper o si está lejos
{const r=guard({g:2,dkw:['Guardian 1'],atk:Array(3).fill('hit'),w:{dice:{red:3},kw:[]}});chk('GUARDIAN',r&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Un defensor con Guardian X no puede recibir Guardian X')}
{const r=guard({g:2,atk:Array(3).fill('hit'),w:{dice:{red:3},kw:[]},gpre:(T,G)=>{T.units[G].tokens.suppression=COU(T.units[G])}});chk('GUARDIAN',r&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Un Guardian con Supresión >= Coraje no puede usar Guardian X')}
{const r=guard({g:2,atk:Array(3).fill('hit'),w:{dice:{red:3},kw:[]},gdx:20});chk('GUARDIAN',r&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Un Guardian a más de Range 1 no puede usar Guardian X')}
{const r=guard({g:2,atk:Array(3).fill('hit'),w:{dice:{red:3},kw:[]},dtype:'Ground Vehicle'});chk('GUARDIAN',r&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Guardian X solo protege a unidades Trooper')}
// Pierce X cancela bloqueos de los dados del Guardian; el sobrante sigue valiendo contra el defensor
for(const P of [1,2,3]){const r=guard({g:1,atk:Array(3).fill('hit'),w:{dice:{red:3},kw:['Pierce '+P]},def:['block','block','block','block','block','blank','blank','blank']});if(!r||!r.sum){V('GUARDIAN','sin resultado Pierce');continue}
 // Guardian cancela 1 impacto y tira 1 dado (block); se usa Pierce en el dado (máx. 1) si ayuda; el defensor tira 2 dados (block,block) con el Pierce restante
 const pG=Math.min(P,1);const gBl=1-pG;const pRest=P-pG;const dBl=Math.max(0,2-pRest);const wantD=2-dBl;
 chk('GUARDIAN',wd(r)===wantD&&lostU(r,r.GID)===(1-gBl),'Guardian 1 con Pierce '+P+': esperado defensor '+wantD+' Heridas y Guardian '+(1-gBl)+', motor '+wd(r)+'/'+lostU(r,r.GID))}
// Deflect + Guardian X: el atacante sufre 1 Herida si alguno de los dados del Guardian es e (antes de convertir)
for(const gd of [['surge','surge'],['blank','blank'],['surge','blank']]){const r=guard({g:2,gkw:['Guardian 2','Deflect'],atk:Array(2).fill('hit'),keep:true,choices:[{mini:0,weapon:1}],w:{dice:{red:2},kw:[]},def:gd.concat(BL(8))});if(!r||!r.sum){V('GUARDIAN','sin resultado Deflect');continue}
 const sg=gd.filter(f=>f==='surge').length;chk('GUARDIAN',deadA(r)===(sg>0?1:0)&&wd(r)===0&&lostU(r,r.GID)===(gd.filter(f=>f==='blank').length),'Guardian con Deflect dados '+gd.join(',')+': esperado '+(sg>0?1:0)+' Herida al atacante, motor '+deadA(r)+' (Heridas del Guardian '+lostU(r,r.GID)+')')}
// ===== W Weak Point X: Front/Rear/Sides — si el líder atacante está en el arco, el pool gana Impact X (convierte hasta X impactos en críticos contra Armor) =====
for(const X of [1,2])for(const arc of ['Front','Rear','Sides'])for(const face of [0,30,60,90,120,150,180,210,240,270,300,330]){
 // el defensor mira a «face»; el atacante está al oeste (rumbo 180° desde el defensor)
 const phi=((180-face)+540)%360-180;const ap_=Math.abs(phi);const inArc=arc==='Front'?ap_<=45:arc==='Rear'?ap_>=135:(ap_>45&&ap_<135);
 if(Math.abs(ap_-45)<12||Math.abs(ap_-135)<12)continue;
 const r=rng({atk:Array(4).fill('hit'),dkw:['Armor 4','Weak Point '+X+': '+arc],dtype:'Ground Vehicle',w:{dice:{red:4},kw:[]},pre:(T,Xu,EN)=>{T.units[EN].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[EN].minis[0].ang=face*Math.PI/180}});if(!r||!r.sum){V('WEAKPT','sin resultado');continue}
 const want=inArc?Math.min(X,4):0;chk('WEAKPT',wd(r)===want,'Weak Point '+X+': '+arc+' defensor mirando a '+face+'° (atacante a '+phi+'° de su frente): esperado '+want+' Heridas, motor '+wd(r))}
// ===== SH Shielded X: voltear fichas activas cancela 1 impacto o 1 crítico cada una (solo a distancia); Ion X las voltea; Recharge X las recupera =====
for(const X of [1,2,3])for(const atk of [['hit','hit','hit','hit'],['crit','crit','hit','hit'],['crit','hit']])for(const kind of ['rng','mel']){
 const o={atk,dkw:['Shielded '+X],w:{dice:{red:atk.length},kw:[]},def:BL(10)};const r=kind==='rng'?rng(o):melS(o);if(!r||!r.sum){V('SHIELD','sin resultado');continue}
 const tot=atk.length;const n=kind==='rng'?Math.min(X,tot):0;chk('SHIELD',wd(r)===tot-n,'Shielded '+X+' '+kind+' dados '+atk.join(',')+': esperado '+(tot-n)+' Heridas, motor '+wd(r));
 if(kind==='rng')chk('SHIELD',(r.defU.sh===undefined?X:r.defU.sh)===X-n,'Shielded '+X+': fichas activas restantes esperadas '+(X-n)+', motor '+r.defU.sh)}
for(const X of [1,2,3])for(const S_ of [1,2,3]){ // Ion X: el defensor voltea 1 ficha activa por cada impacto/crítico, máx. X
 const r=rng({atk:['hit','hit','hit'],dkw:['Shielded '+S_],w:{dice:{red:3},kw:['Ion '+X]},def:BL(10)});if(!r||!r.sum){V('SHIELD','sin resultado Ion');continue}
 const flip=Math.min(X,3,S_);const left=S_-flip;const canc=Math.min(left,3);chk('SHIELD',wd(r)===3-canc,'Shielded '+S_+' contra Ion '+X+': esperado '+(3-canc)+' Heridas, motor '+wd(r))}
for(const [X,sh0] of [[1,0],[2,0],[2,1],[3,1],[1,3]]){const IA=synthA({},{kw:['Shielded 3','Recharge '+X]});const sc=scene(0,10,{token:0});if(!sc){V('RECHARGE','sin escena');continue}
 const {T,X:Xu,f}=sc;T.units[Xu].def=IA;T.units[Xu].tokens.suppression=0;T.units[Xu].sh=sh0;let R=ap(T,{t:'recover',p:f,uid:Xu});if(R.error){V('RECHARGE',R.error);continue}let S=settle(R.state);
 chk('RECHARGE',S.units[Xu].sh===Math.min(3,sh0+X),'Recharge '+X+' con '+sh0+' fichas activas de 3 tras Recover: esperado '+Math.min(3,sh0+X)+', motor '+S.units[Xu].sh)}
// Guardian X solo actúa contra ataques a distancia (p.53): en cuerpo a cuerpo no
for(const g of [1,2]){let GID=null;const r=melS({atk:Array(3).fill('hit'),def:BL(10),w:{dice:{red:3},kw:[]},pre:(T,X,EN)=>{const e=1-T.units[X].owner;GID=ids(T,e).find(id=>id!==EN&&!T.units[id].defeated&&/Trooper$/.test(D.units[T.units[id].def].type.trim()));if(GID==null)return;
  T.units[GID].def=synthD({kw:['Guardian '+g],defense:'white'});T.units[GID].deployed=true;T.units[GID].minis.forEach((m,j)=>{m.dead=false;m.x=10+2*R_SMALL+2;m.y=22+j*1.15;m.ang=0})}});
 chk('GUARDIAN',r&&r.sum&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Guardian '+g+' no debe actuar contra un ataque cuerpo a cuerpo (motor: '+(r&&r.sum?wd(r)+' Heridas, '+r.ev.filter(e=>e.t==='guardian').length+' usos':'sin resultado')+')')}
// ===== BA Barrage (p.50): 2 acciones de Ataque en la activación en vez de 1 =====
for(const bar of [false,true]){const r=rng({atk:BL(10),aover:{kw:bar?['Barrage']:[]},keep:false,w:{dice:{red:2},kw:[]},choices:[{mini:0,weapon:1}]});if(!r||!r.S){V('BARRAGE','sin resultado');continue}
 const r2=ap(r.S,{t:'attack',p:r.f,uid:r.X,target:r.EN,choices:[{mini:0,weapon:1}]});const okk=!r2.error;
 chk('BARRAGE',okk===bar,'Barrage='+bar+': la 2ª acción de Ataque '+(okk?'se permite':'se rechaza ('+r2.error+')')+' y debía '+(bar?'permitirse':'rechazarse'))}
// ===== RD Danger Sense X: al quitar Supresión en el Rally puede conservar hasta X fichas =====
function mkA(kw,dx,pre){D.units.length=BASEN;return scene(0,dx,{token:0,noAct:true,pre:(T,X,EN)=>{T.units[X].def=synthA({},{kw});if(pre)pre(T,X,EN)}})}
const drv=(S,pick)=>{let g=0,r={state:S};while(S.pend&&S.pend[0]&&g++<30){const q=S.pend[0];r=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:pick?pick(q):(q.opts&&q.opts[0])});if(r.error)return r;S=r.state}return {state:S}};
for(const DS of [1,2,3]){let seen=0,okOpts=0,keepMax=0,keep0=0,noKw=0;
 for(let s=0;s<60;s++){const sc=mkA(['Danger Sense '+DS],8,(T,X)=>{T.units[X].tokens.suppression=4;T.rng=900+s*41});const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('DANGERSENSE','activate '+r.error);continue}
  const rl=r.events.find(e=>e.t==='rally');const rem=rl?rl.removed:0;const q=(r.state.pend||[]).find(x=>x.eff==='inconsp');
  if(rem>0){seen++;const lo=Math.max(0,rem-DS);const want=[];for(let n=rem;n>=lo;n--)want.push('rm'+n);if(q&&q.opts.join()===want.join()){okOpts++;
   const a=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='inconsp'?'rm'+lo:x.opts[0]);if(a.state.units[sc.X].tokens.suppression===4-lo)keepMax++;
   const b=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='inconsp'?'rm'+rem:x.opts[0]);if(b.state.units[sc.X].tokens.suppression===4-rem)keep0++}}
  else chk('DANGERSENSE',!q,'Danger Sense: se ofrece elegir con 0 fichas quitadas');
  const sn=mkA([],8,(T,X)=>{T.units[X].tokens.suppression=4;T.rng=900+s*41});const rn=ap(sn.T,{t:'activate',p:sn.f,uid:sn.X});if((rn.state.pend||[]).some(x=>x.eff==='inconsp'))noKw++}
 chk('DANGERSENSE',seen>10,'Danger Sense '+DS+': muestras con Rally>0 '+seen);chk('DANGERSENSE',okOpts===seen,'Danger Sense '+DS+': opciones incorrectas en '+(seen-okOpts)+' de '+seen);
 chk('DANGERSENSE',keepMax===seen&&keep0===seen,'Danger Sense '+DS+': conservar hasta X / quitar todas falla ('+keepMax+','+keep0+'/'+seen+')');chk('DANGERSENSE',noKw===0,'sin Danger Sense no debe preguntar')}
// Shielded X: el jugador elige cuántos de los cancelados son críticos y cuántos impactos (1 impacto o 1 crítico por ficha)
for(const cs of [0,1,2]){const r=rng({atk:['crit','crit','hit','hit'],dkw:['Shielded 2'],w:{dice:{red:4},kw:[]},def:BL(10),pick:q=>q.eff==='shieldsplit'||(q.opts&&q.opts.some(o=>/^c\d$/.test(o)))?'c'+cs:(q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0]))});if(!r||!r.sum){V('SHIELD','sin resultado reparto');continue}
 chk('SHIELD',wd(r)===2&&r.sum.crits===2-cs&&r.sum.hits===2-(2-cs),'Shielded 2 con 2 críticos y 2 impactos eligiendo cancelar '+cs+' críticos: esperado '+(2-cs)+' críticos y '+cs+' impactos restantes... motor crit '+r.sum.crits+' hit '+r.sum.hits)}
// Deflect del Guardian no tiene efecto si el ataque solo usa armas High Velocity: ni Herida al atacante ni conversión e->d
for(const hv of [false,true]){const r=guard({g:2,gkw:['Guardian 2','Deflect'],atk:['hit','hit'],keep:true,choices:[{mini:0,weapon:1}],w:{dice:{red:2},kw:hv?['High Velocity']:[]},def:['surge','surge'].concat(BL(8))});if(!r||!r.sum){V('GUARDIAN','sin resultado HV');continue}
 chk('GUARDIAN',deadA(r)===(hv?0:1)&&lostU(r,r.GID)===(hv?2:0),'Guardian con Deflect y arma High Velocity='+hv+': esperado '+(hv?0:1)+' Herida al atacante y '+(hv?2:0)+' al Guardian, motor '+deadA(r)+'/'+lostU(r,r.GID))}
// Dados de Guardian X con e sin conversión (p.34): se convierten en Blank y cuentan como Heridas del Guardian; con Surge tokens se convierten en d
for(const gd of [['surge','block'],['surge','surge'],['block','block']])for(const tk of [0,1]){const r=guard({g:2,atk:['hit','hit'],w:{dice:{red:2},kw:[]},def:gd.concat(BL(8)),gpre:(T,G)=>{T.units[G].tokens.surge=tk}});if(!r||!r.sum){V('GUARDIAN','sin resultado surge');continue}
 const sg=gd.filter(f=>f==='surge').length;const want=Math.max(0,sg-tk);chk('GUARDIAN',lostU(r,r.GID)===want,'Guardian: dados '+gd.join(',')+' con '+tk+' ficha(s) Surge: esperado '+want+' Heridas al Guardian, motor '+lostU(r,r.GID))}
