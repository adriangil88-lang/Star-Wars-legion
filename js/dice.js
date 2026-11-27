(function(root){
// Caras (8 en ataque, 6 en defensa). Distribución estándar de Star Wars: Legion.
const ATK={red:['hit','hit','hit','hit','hit','crit','surge','blank'],black:['hit','hit','hit','crit','surge','blank','blank','blank'],white:['hit','crit','surge','blank','blank','blank','blank','blank']};
const DEF={red:['block','block','block','surge','blank','blank'],white:['block','surge','blank','blank','blank','blank']};
const UP={white:'black',black:'red',red:'red'},DOWN={red:'black',black:'white',white:'white'};
function rollDie(rnd,kind,color){const f=(kind==='atk'?ATK:DEF)[color];return {color,face:f[Math.floor(rnd()*f.length)]}}
function rollPool(rnd,kind,colors){return colors.map(c=>rollDie(rnd,kind,c))}
const API={ATK,DEF,UP,DOWN,rollDie,rollPool};
if(typeof module!=='undefined')module.exports=API;else root.Dice=API;
})(this);
