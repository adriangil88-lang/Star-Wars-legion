// ORÁCULO 1066: Contratiempo «Scrambled» (Tours of Duty): Trooper puede estar Suprimida aunque sea Droid Trooper (Coraje 1; los Droid Troopers siguen sin hacer 1 acción menos por Suprimidos, rulebook p.39, pero sí Pánico); Trooper no Droide tira 1 dado menos al Rally; Vehículo con ficha de Daño de Vehículo no tira el dado blanco al activar y hace 1 acción menos.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),Mi=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const run=(nm,fa,scr,dsc,s0,seed,vdmg)=>{const d=D.units[ui(nm)];const S=E.newGame(D,[{faction:fa,units:[{id:ui(nm)}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[]}],seed,{});
 const [a]=S.players[0].units,[e]=S.players[1].units;place(S,a,10,10);place(S,e,10,60);S.units[e].order={rank:'Corps',faceup:true};
 if(scr)S.units[a].tours={sb:['Scrambled'],dsc:dsc?1:0};S.units[a].tokens.suppression=s0;if(vdmg)S.units[a].tokens.vdmg=1;
 S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:d.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
 const r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error)return null;let st=r.state;{let g=0;while(st.pend&&st.pend.length&&st.pend[0].eff==='inconsp'&&g++<3){const pp=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:pp.p,choice:pp.opts[0]});if(rr.error)break;st=rr.state}}
 return {st,a,u:st.units[a],cur:st.cur}};
// A: Droid Trooper sin Coraje (Imperial Dark Troopers) con Scrambled: Coraje 1 ⇒ Pánico con Supresión ≥ 2; nunca pierde 1 acción por Suprimida
for(const scr of [true,false])for(const s0 of [0,1,2,3,4])for(const seed of [1,2,3]){
 const x=run('Imperial Dark Troopers','Empire',scr,true,s0,seed);if(!x||!x.cur){chk('Dark Troopers activar',false);continue}
 const s1=x.u.tokens.suppression,pan=scr&&s1>=2;
 chk('Dark Troopers '+(scr?'con':'sin')+' Scrambled sup '+s0+'→'+s1+': Pánico '+pan,!!x.cur.panicked===pan&&Mi.panicked(D,x.u,x.st)===pan);
 chk('Dark Troopers '+(scr?'con':'sin')+' Scrambled sup '+s0+'→'+s1+': acciones '+(pan?0:2)+' (Droid Trooper no pierde acción por Suprimida)',x.cur.actions===(pan?0:2))}
// B: Rally del Trooper no Droide con Scrambled tira 1 dado menos
{let rem1s=0,rem1c=0,maxScr=0;for(let seed=1;seed<=16;seed++){const a=run('Rebel Troopers','Rebel',true,false,1,seed),b=run('Rebel Troopers','Rebel',false,false,1,seed);
 if(a)rem1s+=1-a.u.tokens.suppression;if(b)rem1c+=1-b.u.tokens.suppression;const c=run('Rebel Troopers','Rebel',true,false,6,seed);if(c)maxScr=Math.max(maxScr,6-c.u.tokens.suppression)}
 chk('Rally con 1 ficha y Scrambled: 0 dados ⇒ nunca quita ficha (16 semillas)',rem1s===0);
 chk('Control sin Scrambled: 1 dado blanco ⇒ alguna vez la quita (16 semillas)',rem1c>0);
 chk('Rally con 6 fichas y Scrambled: tira 5 dados ⇒ como mucho quita 5',maxScr<=5)}
// B2: el Droid Trooper con Scrambled NO tira 1 dado menos (la penalización es solo para Trooper no Droide)
{let rem=0;for(let seed=1;seed<=16;seed++){const a=run('Imperial Dark Troopers','Empire',true,true,1,seed);if(a)rem+=1-a.u.tokens.suppression}chk('Rally del Droid Trooper con Scrambled y 1 ficha: tira 1 dado ⇒ alguna vez la quita (16 semillas)',rem>0)}
// C: Vehículo con Daño de Vehículo y Scrambled: 1 acción menos siempre; sin Scrambled depende del dado blanco; sin ficha no pierde acción
{const base=run('TX-225 GAVw Occupier Tank','Empire',false,false,0,1,false).cur.actions;let loseS=0,loseC=0,N=16;for(let seed=1;seed<=N;seed++){const a=run('TX-225 GAVw Occupier Tank','Empire',true,false,0,seed,true),b=run('TX-225 GAVw Occupier Tank','Empire',false,false,0,seed,true);if(a&&a.cur.actions===base-1)loseS++;if(b&&b.cur.actions===base-1)loseC++;
  const c=run('TX-225 GAVw Occupier Tank','Empire',true,false,0,seed,false);chk('Vehículo Scrambled sin ficha de Daño no pierde acción (semilla '+seed+')',!!c&&c.cur.actions===base)}
 chk('Vehículo con ficha de Daño y Scrambled: 1 acción menos en las '+N+' semillas',loseS===N);
 chk('Control sin Scrambled: pierde acción solo si el dado blanco sale en blanco (ni siempre ni nunca en '+N+' semillas)',loseC>0&&loseC<N)}
console.log('ORÁCULO 1066 (Scrambled): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
