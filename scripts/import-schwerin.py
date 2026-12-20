"""Run after fetch-region.py using the same four tile files, from the project root."""
import hashlib
import json
import runpy
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

tiles = Path(sys.argv[1] if len(sys.argv) > 1 else 'test-results/schwerin')
out = Path('docs/geography')
sys.argv = ['scripts/import-region.py', '--tiles', str(tiles), '--config',
            str(out / 'schwerin-config.json'), '--output', str(tiles)]
source = runpy.run_path(sys.argv[0])
data, receipt = source['data'], source['provenance']
# The shared importer only recognises buildings tagged on the way itself.
# Preserve the actual relation's outer footprint. The runtime has no courtyard holes.
castle = source['relations']['20744']
tags = castle['tags']
outer, = [ref for typ, ref, role in castle['members'] if typ == 'way' and role == 'outer']
way = source['ways'][outer]
if tags['building'] != 'castle' or way['refs'][0] != way['refs'][-1]:
    raise ValueError('Recheck Schwerin castle relation')
if any(b['id'] == outer for b in data['buildings']):
    raise ValueError('Castle already present in primary import')
points = [source['project'](source['nodes'][n]) for n in way['refs'][:-1]]
data['buildings'].append({'id': outer, 'p': points, 'h': float(tags['height']), 'base': 0,
                          'type': tags['building'], 'name': tags['name'], 'heightKnown': True,
                          'heightSource': 'height tag', 'relation': '20744'})
receipt['counts']['buildings'] = len(data['buildings'])
receipt['castle'] = {'relation': '20744', 'outer': outer, 'height': tags['height'],
                     'limit': 'Outer building polygon only. Courtyard, towers and facade details omitted.'}
receipt['tiles'] = {}
for path in sorted(tiles.glob('*.osm')):
    bounds = ET.parse(path).find('bounds')
    bbox = ','.join(bounds.attrib[k] for k in ['minlon','minlat','maxlon','maxlat'])
    receipt['tiles'][path.name] = {
        'url': receipt['tileSource'] + '?bbox=' + bbox,
        'fileTimeUTC': datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).isoformat()
    }
payload = (json.dumps(data, separators=(',', ':')) + '\n').encode()
receipt['mapSha256'] = hashlib.sha256(payload).hexdigest()
(out / 'schwerin-map.json').write_bytes(payload)
(out / 'schwerin-source.json').write_bytes((json.dumps(receipt, indent=2) + '\n').encode())
