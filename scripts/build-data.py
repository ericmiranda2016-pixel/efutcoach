#!/usr/bin/env python3
"""Pipeline Pacote 2: catalogo bruto (fora do repo) -> indice de busca + shards + manifesto.
Uso: python3 scripts/build-data.py <pasta-data-bruta>"""
import json, glob, sys, os, unicodedata, gzip, collections
src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', 'data')
idx = json.load(open(os.path.join(src, 'catalog_index.json')))
cards = idx['cards']
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
search = [[c[0], c[1], norm(c[1]), c[2], c[3], c[4]] for c in cards]
os.makedirs(os.path.join(out, 'cards'), exist_ok=True)
json.dump({'schema_version':'1.0.0','count':len(search),'columns':['id','name','search_key','position','card_type','overall_max_estimado'],'cards':search},
          open(os.path.join(out,'search_index.json'),'w'), ensure_ascii=False, separators=(',',':'))
total=0; sizes=[]
for f in sorted(glob.glob(os.path.join(src,'cards','*.json'))):
    d=json.load(open(f)); total+=len(d['cards'])
    p=os.path.join(out,'cards',os.path.basename(f))
    json.dump(d, open(p,'w'), ensure_ascii=False, separators=(',',':'))
    sizes.append(len(gzip.compress(open(p,'rb').read())))
manifest={'schema_version':'1.0.0','data_version':'2026-12-25.1','count':len(search),'shards':len(sizes),
 'overall_note':'overall_max_estimado: maximo com tecnico de referencia, selo estimado obrigatorio',
 'source':'catalogo bruto fora do repo, fonte declarada nos arquivos de origem'}
json.dump(manifest, open(os.path.join(out,'manifest.json'),'w'), ensure_ascii=False, indent=1)
si=len(gzip.compress(open(os.path.join(out,'search_index.json'),'rb').read()))
print(f"cartas={len(search)} shards={len(sizes)} total_shards={total}")
print(f"search_index gzip={si//1024}KB shard gzip min={min(sizes)//1024}KB max={max(sizes)//1024}KB")
assert len(search)==total==15658
