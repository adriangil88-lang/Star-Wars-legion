/* ORÁCULO 1083: zonas de despliegue de las cartas de Despliegue (data.battle): rejilla rectangular 6x12, simetría por rotación de 180° con colores intercambiados (r<->b), igual nº de casillas por bando; las cartas Blitz (sin fuente oficial) se registran como LÍMITE si son asimétricas. */
const D=require(require('path').resolve(__dirname,'../../data/data.json'));
const MUT=process.env.MUT==='a';let n=0;const viol=[],lim=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const sw={r:'b',b:'r'};
for(const x of D.battle){if(x.kind!=='deployment'||!Array.isArray(x.zone))continue;const z=x.zone,R=z.length,C=z[0].length,L=x.name+' #'+x.i+' ('+x.mode+')';
 const blitz=x.mode==='blitz';const c=(i,j)=>(z[i][j]||' ')[0];
 const res=[];res.push(['rectangular',z.every(r=>r.length===C)]);res.push(['6x12',R===6&&C===12]);
 let asim=0,r=0,b=0;for(let i=0;i<R;i++)for(let j=0;j<C;j++){const a=c(i,j),o=c(R-1-i,C-1-j);if(a==='r')r++;if(a==='b')b++;if(a!==' '&&o!==(sw[a]||a))asim++}
 res.push(['mismo nº de casillas r/b',r===b]);res.push(['simétrica 180° r<->b',asim===0]);
 for(const [k,ok] of res){if(blitz&&!ok&&k!=='rectangular'){lim.push(L+': '+k+' (Blitz sin fuente oficial)');n++;continue}chk(L+': '+k,ok)}}
console.log('ORÁCULO 1083 (zonas de despliegue): '+n+' comprobaciones');if(lim.length)console.log('LÍMITES: '+lim.join('; '));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
