#!/usr/bin/env python3
"""Oráculo de Fliers: compara, por Battle Force, el tope de Flier (estándar/skirmish) y los Fliers permitidos del PDF con los datos.
Las cartas de unidad Flier NO existen en ninguna fuente entregada (los PDF de cartas 2026 no las incluyen): se informa como hueco."""
import json,sys
b=json.load(open('/tmp/bf.json'));D=json.load(open('../../data/data.json'))
bad=0;names=set()
for f in D['battleforces']:
    p=b.get(f['id']);want=(p['std'].get('fl'),p['recon'].get('fl'),p['units'].get('fl')) if p else (None,None,None)
    got=(f['ranks_std'].get('fl'),f['ranks_skirmish'].get('fl'),f.get('fliers_en'))
    if want!=got:bad+=1;print('DIF',f['id'],want,got)
    for n in want[2] or []:names.add(n)
have={u['name'] for u in D['units']}
print('Battle Forces con diferencias:',bad)
print('Fliers citados por las Battle Forces:',sorted(names))
print('Fliers con carta en los datos:',sorted(n for n in names if n in have),'| SIN carta (fuente no entregada):',sorted(n for n in names if n not in have))
