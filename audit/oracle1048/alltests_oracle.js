// ORÁCULO 1048: guardia de regresión de TODOS los js/*.test.js (83 ficheros): cada test (salvo los 8 de simulación pesada: bases, caught, combos, fuzz, fuzz2, newfx, sim, aivar, que superan 60 s y se comprueban aparte) debe terminar con código 0 y sin líneas «FALLO». Detecta tests obsoletos tras refactors (despair, dev3, mando lo estaban). Ejecución en paralelo (8).
const {spawn}=require('child_process');const fs=require('fs');const path=require('path');
const J=path.resolve(__dirname,'../../js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const HEAVY=new Set(['bases','caught','combos','fuzz','fuzz2','newfx','sim','aivar']);
const files=fs.readdirSync(J).filter(f=>/\.test\.js$/.test(f)&&!HEAVY.has(f.replace('.test.js','')));
let idx=0,running=0;
const next=()=>{while(running<8&&idx<files.length){const f=files[idx++];running++;let out='';const p=spawn('node',[f],{cwd:J});const t=setTimeout(()=>p.kill('SIGKILL'),90000);p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('close',c=>{clearTimeout(t);running--;chk(f+': código '+c+(/FALLO/.test(out)?' con FALLO':''),c===0&&!/FALLO/.test(out));if(idx>=files.length&&running===0)done();else next()})}};
const done=()=>{console.log('ORÁCULO 1048 (todos los js/*.test.js salvo simulaciones pesadas): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES')};
next();
