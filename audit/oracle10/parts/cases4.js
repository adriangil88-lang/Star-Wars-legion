// ===== K10 Ion al empezar la Activación: 1 dado blanco de defensa por ficha; algún Blank => 1 acción menos (estadístico) =====
// P(blank)=4/6 por dado => P(pierde acción) = 1-(1/3)^n ; 600 activaciones por n con semillas distintas (tolerancia 5 sigma)
for(const n of [0,1,2,3]){let lost=0,N=600,ok=0;for(let s=0;s<N;s++){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0,pre:(T,X)=>{T.units[X].tokens.ion=n;T.units[X].tokens.suppression=0;T.rng=1000+s*7919}});if(!sc)continue;ok++;const a=sc.T.cur.actions;const base=2;if(a<base)lost++}
 const p=n?1-Math.pow(1/3,n):0;const sd=Math.sqrt(p*(1-p)/ok)||0.001;const fr=lost/ok;chk('ION',n===0?lost===0:Math.abs(fr-p)<=5*sd+0.01,'Ion '+n+' fichas: acciones perdidas en '+(fr*100).toFixed(1)+'% de '+ok+' activaciones (esperado '+(p*100).toFixed(1)+'%)')}
// Ion solo quita 1 acción aunque haya muchos blanks (1 fewer action)
{let minA=9;for(let s=0;s<300;s++){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0,pre:(T,X)=>{T.units[X].tokens.ion=6;T.units[X].tokens.suppression=0;T.rng=77+s*31}});if(sc)minA=Math.min(minA,sc.T.cur.actions)}chk('ION',minA===1,'Ion 6 fichas: mínimo de acciones '+minA+' (esperado 1: solo "1 fewer action")')}
// ===== K11 Scatter: sólo contra un Trooper de peana pequeña con >1 miniaturas, tras el ataque (el motor ofrece recolocar) =====
for(const [dty,dsz,nm_] of [['Trooper','small',true],['Trooper','medium',false],['Ground Vehicle','small',false],['Droid Trooper','small',true]])for(const kw of [['Scatter'],[]]){
 const r=shoot({w:{dice:{red:1},kw},atk:['hit'],dtype:dty,dover:{size:dsz},dcol:'white',def:['block']});
 if(!r){V('SCATTER','sin ataque');continue}const ev=r.ev.some(e=>e.t==='scatterOk')||r.S.pend&&r.S.pend.some(q=>/scat/i.test(q.eff||q.kind||''));
 const want=kw.length&&nm_&&dsz==='small';chk('SCATTER',!!ev===!!want,'Scatter '+kw.length+' vs '+dty+'/'+dsz+': esperado '+(want?'oferta':'sin oferta')+', motor '+(ev?'oferta':'sin oferta'))}
// ===== K12 Tow Cable: Vehículo herido => Pivot y 1 ficha de Immobilize =====
for(const [dty,wnd] of [['Ground Vehicle',true],['Ground Vehicle',false],['Trooper',true]]){const r=shoot({w:{dice:{red:2},kw:['Tow Cable']},atk:['hit','hit'],dtype:dty,dcol:'red',def:wnd?[]:['block','block']});if(!r||!r.sum){V('TOW','sin ataque');continue}
 const want=(/Vehicle/.test(dty)&&wnd)?1:0;chk('TOW',tokOf(r,'immobilize')>=want&&(want===1||tokOf(r,'immobilize')===0),'Tow Cable vs '+dty+(wnd?' herido':' sin heridas')+': Immobilize '+tokOf(r,'immobilize')+' (esperado '+want+')')}
// ===== K13 Pierce X contra defensa (p.29: cancela hasta X bloqueos) combinado con Lethal =====
for(const px of [0,1,2,3])for(const bl of [0,1,2,3,4])for(const aim of [0,2]){const r=shoot({w:{dice:{red:4},kw:px?['Pierce '+px,'Lethal 2']:['Lethal 2']},aim,spend:0,atk:['hit','hit','hit','hit'],dcol:'red',def:Array(bl).fill('block')});
 const pc=px+Math.min(2,aim);chk('PIERCE',wd(r)===expectW(4,0,bl,pc),'Pierce '+px+' + Lethal 2 (aim '+aim+') vs '+bl+' bloqueos: esperado '+expectW(4,0,bl,pc)+', motor '+wd(r))}
