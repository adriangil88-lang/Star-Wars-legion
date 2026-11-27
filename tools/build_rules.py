import subprocess,re,json
R='src_amg/SWQ_Rulebook.pdf'
def isHead(s):
    return len(s)<48 and not re.search(r'[a-z]',s) and re.search(r'[A-Z]{2}',s)
def clean(t):
    blocks=[];cur='';prev=''
    def fl():
        nonlocal cur
        if cur.strip():blocks.append(cur.strip())
        cur=''
    for l in t.split('\n'):
        s=l.strip()
        if not s or s in('RULEBOOK','LEGION') or re.fullmatch(r'\d{1,2}',s):continue
        if s=='•':fl();cur='• ';continue
        if isHead(s):fl();continue
        if s.startswith('•'):fl();cur=s+' ';continue
        if cur and re.search(r'[.:?!)”]$',cur.rstrip()) and len(prev)<52 and s[0].isupper() and not cur.startswith('• ') or (cur and re.search(r'[.:?!)”]$',cur.rstrip()) and len(prev)<52 and s[0].isupper()):fl()
        cur+=s+' ';prev=s
    fl()
    return '\n'.join(blocks)
pages={}
for p in range(5,46):
    t=subprocess.run(['pdftotext','-f',str(p),'-l',str(p),R,'-'],capture_output=True,text=True).stdout
    pages[p]=clean(t)
PT={16:'Preparar la partida: ejército y mazo',17:'Agotar y gastar (Exhaust/Expend)',18:'Mejoras, mano de mando y mazo de batalla',19:'Terreno, jugador azul y misión',20:'Despliegue y fichas de objetivo',21:'Ganar la partida · Fase de Mando',22:'Resolver cartas de mando · Prioridad · Órdenes',23:'Reserva de órdenes · Activación',24:'Activar una unidad · Cohesión',25:'Movimiento estándar',26:'Movimiento con bases con muescas',27:'Movimientos no estándar',28:'Mover por miniaturas y terreno · Escalar',29:'Mover a cuerpo a cuerpo',30:'Enzarzado (Engaged) · Retirada',31:'Ataque · Línea de visión',32:'Armas · Declarar defensor',33:'Formar la reserva de ataque',34:'Atacar en melé · Defensor adicional · Tirar dados',35:'Mejorar/empeorar dados · Esquiva y cobertura',36:'Tirar defensa · Comparar resultados',37:'Heridas · Supresión · Reserva adicional',38:'Standby · Ficha de orden',39:'Fase Final',10:'Fichas',11:'Medición y alcance',12:'Dentro / Totalmente dentro · Terreno',13:'Obstáculos · Terreno que restringe movimiento',14:'Cobertura y altura',15:'Acciones y supresión',5:'Conceptos clave',6:'Dados · Unidades · Cartas',7:'Tipos de carta',8:'Cartas de unidad',9:'Cartas de mando · Palabras clave',40:'Tipos de unidad (Trooper)',41:'Vehículos y tipos de unidad',42:'Mercenarios',43:'Afiliaciones',44:'Timing: preparación y fases',45:'Timing: ataque y fase final'}
S=[
 ['setup','Preparación de la partida',16,21],
 ['command','Fase de Mando',21,23],
 ['activation','Fase de Activación',23,25],
 ['move','Movimiento',25,30],
 ['attack','Ataque (secuencia completa)',31,38],
 ['standby','Standby y fin de activación',38,38],
 ['end','Fase Final',39,39],
 ['tokens','Fichas',10,10],
 ['measure','Medición y alcance',11,12],
 ['terrain','Terreno y cobertura',12,14],
 ['actions','Acciones y supresión',15,15],
 ['concepts','Conceptos clave',5,9],
 ['types','Tipos de unidad',40,41],
 ['merc','Mercenarios y fuerzas de batalla',42,43],
 ['timing','Apéndice: orden de resolución (Timing)',44,45],
]
json.dump({'pt':{str(k):v for k,v in PT.items()},'pages':{str(k):v for k,v in pages.items()},'sections':[{'id':a,'t':b,'from':c,'to':d} for a,b,c,d in S]},open('app/data/rules.json','w'),ensure_ascii=False,separators=(',',':'))
import os;print(os.path.getsize('app/data/rules.json'))
