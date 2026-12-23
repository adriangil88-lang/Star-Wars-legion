import json,stats62 as s
from concurrent.futures import ThreadPoolExecutor
D=json.load(open(s.P+'data/data.json'))
paths=sorted({u['img'] for u in D['units'] if u.get('img')})
with ThreadPoolExecutor(2) as ex:out=dict(zip(paths,ex.map(s.stats,paths)))
json.dump(out,open('stats62_raw.json','w'));print(len(out))
