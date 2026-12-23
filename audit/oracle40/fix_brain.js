// Regenera js/aibrain.js (cerebro incrustado en la app) desde data/ai_brain.json con el mismo formato "slim" que selfplay.js save()
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..');
const B=JSON.parse(fs.readFileSync(R+'/data/ai_brain.json','utf8'));
const slim=JSON.parse(JSON.stringify(B));
for(const l of Object.keys(slim.b)){const d=slim.b[l].DEC;for(const k in d){if(d[k][1]<2)delete d[k];else d[k]=[Math.round(d[k][0]*100)/100,Math.round(d[k][1]*100)/100]}slim.b[l].W=slim.b[l].W.map(x=>Math.round(x*1e4)/1e4)}
for(const k in slim.opp){slim.opp[k]=Math.round(slim.opp[k]*100)/100;if(slim.opp[k]<0.5)delete slim.opp[k]}
fs.writeFileSync(R+'/js/aibrain.js','// Cerebro de la IA (easy/medium/hard) preentrenado por autojuego: selfplay.js train. Se carga en AI2.loadAll().\n(function(r){r.AIBRAIN='+JSON.stringify(slim)+';if(typeof module!=="undefined")module.exports=r.AIBRAIN})(typeof window!=="undefined"?window:this);\n');
console.log('aibrain.js regenerado');
