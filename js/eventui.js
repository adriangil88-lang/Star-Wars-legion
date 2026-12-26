// Interfaz del Evento Conquista Galáctica (suizo contra rivales simulados + IA en tu mesa). Estado en localStorage.
(function(){
const V=window.GCEvent,K='legion_event';let box=null,E=null;
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=()=>{try{const s=JSON.parse(localStorage.getItem(K));E=s&&s.players&&!V.migrate(s)?s:null}catch(e){E=null}};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(E))}catch(e){}try{window.Persist&&window.Persist.save&&window.Persist.save()}catch(e){}};
const NAMES=['Cmdr. Vale','Gen. Okoro','Capt. Rhee','Lt. Brandt','Cmdr. Isola','Gen. Tarn','Capt. Maro','Lt. Sevik','Cmdr. Dray','Gen. Hale','Capt. Ioris','Lt. Quill','Cmdr. Zane','Gen. Pike','Capt. Nolan'];
function ensure(){if(box)return;box=document.createElement('div');box.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:9999;display:none;align-items:center;justify-content:center';document.body.append(box)}
const btn=(t,f,x)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='margin:3px;padding:10px 14px;border-radius:9px;border:1px solid #445;background:'+(x?'#e0a02a':'#26354a')+';color:'+(x?'#111':'#eee')+';font:600 14px system-ui';b.onclick=f;return b};
function frame(title,html,btns){ensure();box.innerHTML='';const p=document.createElement('div');p.style.cssText='background:#16202d;color:#eee;width:min(96vw,640px);max-height:90vh;overflow:auto;border-radius:12px;padding:14px;font:14px system-ui';
 p.innerHTML='<b style="font-size:17px">'+esc(title)+'</b><div style="margin:10px 0">'+html+'</div>';const r=document.createElement('div');btns.forEach(b=>r.append(b));p.append(r);box.append(p);box.style.display='flex'}
const close=()=>{if(box)box.style.display='none'};
function table(){const st=V.standings(E);return '<table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="color:#9ab"><td>#</td><td>Jugador</td><td>PE</td><td>SoS</td><td>PD</td><td>VT</td></tr>'+st.map(s=>'<tr'+(s.id===0?' style="color:#e0a02a;font-weight:700"':'')+'><td>'+s.rank+'</td><td>'+esc(s.name)+'</td><td>'+s.ep+'</td><td>'+s.sos+'</td><td>'+s.pd+'</td><td>'+s.vt+'</td></tr>').join('')+'</table>'}
function open(){load();if(!E)return setup();view()}
function setup(){let n=8;const h='<p>Evento <b>Conquista Galáctica</b> (reglas DOC28): emparejamiento suizo, Victoria 3 PE, Empate 1, Derrota 0; bye = victoria + 900 Puntos Derrotados. Tú juegas tu mesa contra la IA; el resto de mesas se simulan.</p><label>Jugadores: <input id="gcn" type="number" min="4" max="16" value="8" style="width:60px"></label>';
 frame('Evento Conquista Galáctica',h,[btn('Empezar evento',()=>{n=Math.max(4,Math.min(16,+box.querySelector('#gcn').value||8));E=V.create(['Tú'].concat(NAMES.slice(0,n-1)),(Math.random()*2**32)>>>0);save();view()},1),btn('Cerrar',close)])}
function mine(){return E.pairings.find(p=>!p.done&&(p.a===0||p.b===0))}
function view(){
 if(E.stage==='done'){const st=V.standings(E);frame('Evento terminado',(E.champion!==undefined?'<p>Campeón: <b>'+esc(E.players[E.champion].name)+'</b></p>':'<p>Clasificación final — puesto <b>'+st.find(s=>s.id===0).rank+'</b></p>')+table(),[btn('Nuevo evento',()=>{E=null;save();setup()}),btn('Cerrar',close)]);return}
 if(E.stage==='bracket'){const r=E.bracket[E.bracket.length-1];const mi=r.findIndex(m=>m.w===null&&(m.a===0||m.b===0));const h='<p>Eliminación directa sembrada (ronda de '+r.length*2+').</p>'+r.map(m=>'<div>'+esc(E.players[m.a].name)+' vs '+esc(E.players[m.b].name)+(m.w!==null?' → <b>'+esc(E.players[m.w].name)+'</b>':'')+'</div>').join('');
  if(mi<0){r.forEach((m,i)=>{if(m.w===null){m.w=Math.random()<.5?m.a:m.b}});const rr=E.bracket[E.bracket.length-1];V.bracketReport(E,0,rr[0].w);save();return view()}
  const m=r[mi],opp=m.a===0?m.b:m.a;frame('Eliminación directa',h,[btn('Jugar contra '+E.players[opp].name,()=>playRound(opp),1),btn('Cerrar',close)]);return}
 if(!E.pairings.length||E.pairings.every(p=>p.done)){if(E.round>=E.rounds){V.finishSwiss(E);save();return view()}V.pair(E);save()}
 const m=mine();if(!m){ // sólo queda simulado
  for(const p of V.pending(E))V.report(E,p.a,p.b,V.simulate(E,p.a,p.b));save();return view()}
 const opp=m.a===0?m.b:m.a;
 frame('Ronda '+E.round+' de '+E.rounds,'<p>Tu mesa: contra <b>'+esc(E.players[opp].name)+'</b></p>'+table(),[btn('Jugar la ronda ▶',()=>playRound(opp),1),btn('Cerrar',close)])}
function playRound(opp){close();E.playing=opp;save();let MY=null;try{MY=JSON.parse(localStorage.getItem('legion_army')||'null')}catch(e){}
 const facs=['Empire','Rebel','Republic','Separatist','Mercenary'];const mine=MY&&MY.faction?(MY.faction==='Mercenary'&&MY.battleForce==='mando'?'Mandalorian':MY.faction):facs[Math.floor(Math.random()*5)];
 const ok=MY&&MY.units&&MY.units.length&&window.Builder&&window.Builder.playable(typeof D!=='undefined'?D:window.D,MY);
 const go=()=>{if(!window.PlayAPI){alert('Crea primero un ejército válido y abre «Jugar» una vez para empezar la ronda.');return}window.PlayAPI.start({level:'medium',mission:true,secondary:true,factions:[mine,facs[Math.floor(Math.random()*5)]],format:'standard',terr:'preset',bf:ok?MY.battleForce||null:null,armies:[ok?MY:null,null],event:true})};
 if(window.PlayAPI)go();else{const b=document.getElementById('tabP');if(b)b.click();setTimeout(go,400)}}
// puntos derrotados de un jugador: puntos de las unidades rivales completamente derrotadas (con mejoras)
function pdOf(D,S,p){let t=0;for(const id of S.players[1-p].units){const u=S.units[id];if(!u.defeated)continue;t+=(D.units[u.def].points||0)+(u.upgrades||[]).reduce((s,i)=>s+((D.upgrades[i]||{}).points||0),0)}return t}
function onOver(D,S,H){load();if(!E||E.playing===undefined||E.playing===null||S._evDone)return;S._evDone=true;const opp=E.playing;E.playing=null;
 const w=S.winner===null||S.winner===undefined?null:(S.winner===H?0:opp);
 const res={winner:w,pdA:pdOf(D,S,H),pdB:pdOf(D,S,1-H),vtA:S.vp?S.vp[H]:0,vtB:S.vp?S.vp[1-H]:0};
 if(E.stage==='bracket'){const r=E.bracket[E.bracket.length-1];const mi=r.findIndex(m=>m.w===null&&(m.a===0||m.b===0));if(mi>=0)V.bracketReport(E,mi,w===null?(Math.random()<.5?0:opp):w)}
 else{const m=mine();if(m){V.report(E,m.a,m.b,m.a===0?res:{winner:res.winner,pdA:res.pdB,pdB:res.pdA,vtA:res.vtB,vtB:res.vtA});for(const p of V.pending(E))V.report(E,p.a,p.b,V.simulate(E,p.a,p.b))}}
 save()}
window.EventUI={open,onOver,active:()=>{load();return !!(E&&E.playing!==undefined&&E.playing!==null)}};
})();
