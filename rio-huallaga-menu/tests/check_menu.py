from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'data/menu.json').read_text())
expected=[9,10,4,2,8,5,2,5,3,3,3,11,8,7,2]
assert [len(c['dishes']) for c in data['categories']]==expected
dishes=[d for c in data['categories'] for d in c['dishes']]
assert len(dishes)==len({d['id'] for d in dishes})==82
assert sum(d.get('priceReferential',False) for d in dishes)==17
assert sum(d.get('featured',False) for d in dishes)==6
for d in dishes:
    assert d['price']>0 and isinstance(d['price'],(int,float))
    assert all(d['name'][l] for l in ('es','en'))
    if not d.get('priceReferential'):
        assert (root/'images/carta'/d['source']).is_file()
    if d.get('featured'):
        assert d.get('imageReferential') and (root/d['image']).is_file()
    assert all(v['es'] and v['en'] for v in d['variants'])
assert (root/'documents/carta-original.pdf').read_bytes().startswith(b'%PDF')
print('OK: 82 opciones, 65 originales y 17 bebidas referenciales, 15 categorías, identificadores, traducciones y archivos correctos.')
