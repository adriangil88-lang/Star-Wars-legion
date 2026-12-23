function mkA(kw,dx,pre,over){D.units.length=BASEN;const sc=scene(0,dx,{token:0,noAct:true,pre:(T,X,EN)=>{const ia=synthA({},Object.assign({kw:kw||[]},over||{}));T.units[X].def=ia;if(pre)pre(T,X,EN)}});return sc}
const drv=(S,pick)=>{let g=0,r={state:S,events:[]};while(S.pend&&S.pend[0]&&g++<30){const q=S.pend[0];r=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:pick?pick(q):(q.opts&&q.opts[0])});if(r.error)return r;S=r.state}return {state:S}};
// ===== U5 Inconspicuous (Rally): puede no quitar ninguna cantidad de fichas (incl. 0); sin la palabra clave el Rally es automático =====
{let seen=0,withOpt=0,okOpts=0,keep0=0,keepAll=0,tot=0,noKwPend=0;
 for(let s=0;s<80;s++){const mk_=(kw)=>mkA([],8,(T,X)=>{T.units[X].tokens.suppression=3;T.rng=500+s*37},{kw});
  const sc=mk_(['Inconspicuous']);const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('INCONSP','activate '+r.error);continue}tot++;
  const rl=r.events.find(e=>e.t==='rally');const rem=rl?rl.removed:0;const q=(r.state.pend||[]).find(x=>x.eff==='inconsp');
  if(rem>0){seen++;if(q){withOpt++;const want=[];for(let n=rem;n>=0;n--)want.push('rm'+n);if(q.opts.join()===want.join())okOpts++;
    const a0=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='inconsp'?'rm0':x.opts[0]);if(a0.state.units[sc.X].tokens.suppression===3)keep0++;
    const a1=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='inconsp'?'rm'+rem:x.opts[0]);if(a1.state.units[sc.X].tokens.suppression===3-rem)keepAll++}}
  else chk('INCONSP',!q,'Inconspicuous: se ofrece elegir con 0 fichas quitadas');
  const sn=mkA([],8,(T,X)=>{T.units[X].tokens.suppression=3;T.rng=500+s*37},{kw:[]});const rn=ap(sn.T,{t:'activate',p:sn.f,uid:sn.X});if((rn.state.pend||[]).some(x=>x.eff==='inconsp'))noKwPend++}
 chk('INCONSP',seen>10,'muestras con Rally>0: '+seen);chk('INCONSP',withOpt===seen,'Inconspicuous: pregunta en '+withOpt+' de '+seen+' Rallies con fichas quitadas');chk('INCONSP',okOpts===withOpt,'opciones 0..N incorrectas en '+(withOpt-okOpts)+' casos');
 chk('INCONSP',keep0===withOpt,'elegir 0 debe conservar las 3 fichas ('+keep0+'/'+withOpt+')');chk('INCONSP',keepAll===withOpt,'elegir N debe quitar N ('+keepAll+'/'+withOpt+')');chk('INCONSP',noKwPend===0,'sin Inconspicuous no debe preguntar')}
// ===== U6 Inconspicuous (blanco): Suprimida, el atacante debe elegir OTRA unidad si puede =====
for(const supp of [0,1,3])for(const other of [false,true])for(const inc of [true,false]){
 const sc=scene(0,6+2*R_SMALL,{token:0,pre:(T,X,EN)=>{const f=T.units[X].owner;const o=Object.keys(T.units).find(id=>T.units[id].owner!==f&&id!==EN&&!T.units[id].defeated);const ia=synthA({},{});T.units[X].def=ia;const id=synthD({defense:'white',kw:inc?['Inconspicuous']:[]});T.units[EN].def=id;T.units[EN].tokens.suppression=supp;
  T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true});if(other&&o){T.units[o].minis.forEach((m,j)=>{m.dead=false;m.x=10+6+2*R_SMALL;m.y=18+j*1.15;m.ang=0})}}});
 if(!sc){V('INCONSP','sin escena');continue}const {T,X,EN,f}=sc;const ch=AT.autoChoices(D,T,X,EN,true);const r=ap(T,{t:'attack',p:f,uid:X,target:EN,choices:ch});
 const o2=Object.keys(T.units).filter(id=>T.units[id].owner!==f&&id!==EN&&T.units[id].minis.some(m=>!m.dead&&m.x<30));
 const canOther=other&&o2.some(id=>AT.autoChoices(D,T,X,id));const mustOther=inc&&supp>0&&canOther;
 chk('INCONSP',mustOther?!!r.error:!r.error,'Inconspicuous='+inc+' Supresión='+supp+' otra unidad atacable='+canOther+': '+(r.error?'rechazado':'permitido')+' (esperado '+(mustOther?'rechazado':'permitido')+')')}
// ===== U7 Demoralize X: tras el Rally, hasta X Supresión en total a enemigos a Range 2 (12") =====
for(const X of [1,2,3])for(const gap of [11,13]){const sc=mkA(['Demoralize '+X],gap+2*R_SMALL,(T,Xi)=>{T.units[Xi].tokens.suppression=0});const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});const q=(r.state.pend||[]).find(x=>x.eff==='demoralize');
 chk('DEMORAL',gap<12?!!q:!q,'Demoralize '+X+' con enemigo a '+gap+'": '+(q?'ofrece':'no ofrece'));if(!q)continue;
 const before=r.state.units[sc.EN].tokens.suppression||0;const a=drv(r.state,x=>x.eff==='demoralize'?x.opts[0]:x.opts[0]);const got=(a.state.units[sc.EN].tokens.suppression||0)-before;
 chk('DEMORAL',got===X,'Demoralize '+X+' (siempre al mismo enemigo): Supresión añadida '+got+' (esperado '+X+')')}
// ===== U8 Regenerate X: al terminar la Activación tira 1 dado blanco por Herida (máx. X); block o surge quita 1 Herida (estadístico) =====
for(const X of [1,2])for(const W of [1,3]){let rem=0,N=500;for(let s=0;s<N;s++){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0,pre:(T,Xi)=>{T.rng=900+s*13}});const {T,X:Xi,f}=sc;const ia=synthA({},{kw:['Regenerate '+X],nmini:1,wounds:5,rank:'Operative'});T.units[Xi].def=ia;T.units[Xi].tokens.suppression=0;T.units[Xi].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[Xi].minis[0].wounds=W;T.rng=900+s*13;
  const r=ap(T,{t:'endActivation',p:f,uid:Xi});if(r.error){V('REGEN',r.error);break}const a=drv(r.state);rem+=W-(a.state.units[Xi].minis[0].wounds||0)}
 const n=Math.min(X,W),mean=n/3,sd=Math.sqrt(n*(2/9)/N);const got=rem/N;chk('REGEN',Math.abs(got-mean)<=5*sd+0.02,'Regenerate '+X+' con '+W+' heridas: media quitada '+got.toFixed(3)+' (esperada '+mean.toFixed(3)+')')}
// ===== U9 Precise X: cada Aim relanza hasta 2+X dados =====
for(const X of [0,1,2,3])for(const aim of [1,2]){const n=8;const r=shoot({w:{dice:{red:n},kw:[]},aover:{kw:X?['Precise '+X]:[]},aim,spend:aim,atk:Array(n).fill('blank').concat(Array(n).fill('hit')),dx:12});
 if(!r||!r.sum){V('PRECISE','sin resultado');continue}const exp=Math.min(n,aim*(2+X));chk('PRECISE',r.sum.hits===exp,'Precise '+X+' con '+aim+' Aim: relanza '+r.sum.hits+' dados (esperado '+exp+')')}
// ===== U10 Arsenal X: una miniatura aporta X armas (por defecto 1); cada arma solo a una reserva =====
for(const ars of [0,1,2,3])for(const nw of [1,2,3]){D.units.length=BASEN;const sc=scene(0,6+2*R_SMALL,{token:0,pre:(T,Xi)=>{const ia=synthA({},{kw:ars?['Arsenal '+ars]:[]});D.units[ia].weapons=[{n:'Unarmed',rng:'melee',dice:{black:1},kw:[]},{n:'Wa',rng:'1-3',dice:{red:1},kw:[]},{n:'Wb',rng:'1-3',dice:{red:1},kw:[]},{n:'Wc',rng:'1-3',dice:{red:1},kw:[]}];T.units[Xi].def=ia;T.units[Xi].minis.forEach((m,j)=>{if(j>0)m.dead=true})}});
 if(!sc){V('ARSENAL','sin escena');continue}const {T,X,EN,f}=sc;const mi=0;const choices=[];for(let k=1;k<=nw;k++)choices.push({mini:mi,weapon:k});
 const r=ap(T,{t:'attack',p:f,uid:X,target:EN,choices});const lim=Math.max(1,ars);chk('ARSENAL',nw<=lim?!r.error:!!r.error,'Arsenal '+ars+' con '+nw+' armas de 1 miniatura: '+(r.error?'rechazado ('+r.error+')':'permitido')+' (esperado '+(nw<=lim?'permitido':'rechazado')+')')}
