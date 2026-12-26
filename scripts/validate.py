#!/usr/bin/env python3
import json, glob, os, collections, sys
out=os.path.join(os.path.dirname(__file__),'..','data')
idx=json.load(open(os.path.join(out,'search_index.json')))
ids=[c[0] for c in idx['cards']]
errors=[]
if len(ids)!=len(set(ids)): errors.append('id duplicado no indice')
pos={'GK','LB','CB','RB','DMF','LMF','CMF','RMF','AMF','LWF','RWF','SS','CF'}
bad=[c for c in idx['cards'] if c[3] not in pos]
if bad: errors.append(f'posicao desconhecida: {len(bad)}')
shard_ids=set()
for f in glob.glob(os.path.join(out,'cards','*.json')):
    d=json.load(open(f))
    if len(d['attrs'])!=26: errors.append(f'{f}: attrs != 26')
    for k,v in d['cards'].items():
        shard_ids.add(k)
        if len(v)!=10 or len(v[0])!=26: errors.append(f'{k}: registro fora do formato')
        if any(not isinstance(a,int) or a<38 or a>99 for a in v[0]): errors.append(f'{k}: atributo fora de 38-99')
if set(ids)!=shard_ids: errors.append(f'indice x shards divergem: {len(set(ids)^shard_ids)}')
print('ERROS:',errors[:10] if errors else 'nenhum', '| total erros',len(errors))
sys.exit(1 if errors else 0)
