from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'data/menu.json').read_text())
expected=[9,10,4,2,8,5,2,5,3,3,3,11]
assert [len(c['dishes']) for c in data['categories']]==expected
dishes=[d for c in data['categories'] for d in c['dishes']]
assert len(dishes)==len({d['id'] for d in dishes})==65
assert min(d['price'] for d in dishes)==6 and max(d['price'] for d in dishes)==55
for d in dishes:
    assert d['price']>0 and isinstance(d['price'],(int,float))
    assert all(d['name'][l] for l in ('es','en'))
    assert (root/'images/carta'/d['source']).is_file()
    assert all(v['es'] and v['en'] for v in d['variants'])
print('OK: 65 entradas, 12 categorías, precios entre S/ 6 y S/ 55; identificadores, traducciones y archivos correctos.')
