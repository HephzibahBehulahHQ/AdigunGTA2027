"""Run after fetch-region.py using the same four tile files, from the project root."""
import hashlib
import json
import runpy
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

tiles = Path(sys.argv[1] if len(sys.argv) > 1 else 'test-results/potsdam')
out = Path('docs/geography')
sys.argv = ['scripts/import-region.py', '--tiles', str(tiles), '--config',
            str(out / 'potsdam-config.json'), '--output', str(tiles)]
source = runpy.run_path(sys.argv[0])
data, receipt = source['data'], source['provenance']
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
(out / 'potsdam-map.json').write_bytes(payload)
(out / 'potsdam-source.json').write_bytes((json.dumps(receipt, indent=2) + '\n').encode())
