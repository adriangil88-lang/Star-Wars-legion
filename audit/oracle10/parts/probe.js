let r=shoot({w:{dice:{red:3},kw:['Critical 2']},atk:['surge','surge','surge'],def:[]});
console.log(r&&r.err,JSON.stringify(r&&r.ev).slice(0,900),r&&r.sum);
