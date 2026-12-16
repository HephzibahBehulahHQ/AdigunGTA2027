"""Fetch four bounded OSM API tiles for an import-region.py configuration."""
import argparse,json,urllib.request
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--config',required=True);p.add_argument('--output',type=Path,required=True);args=p.parse_args();config=json.loads(Path(args.config).read_text());west,south,east,north=config['bounds'];middle_x=(west+east)/2;middle_y=(south+north)/2
args.output.mkdir(parents=True,exist_ok=True)
for i,bounds in enumerate([(west,south,middle_x,middle_y),(middle_x,south,east,middle_y),(west,middle_y,middle_x,north),(middle_x,middle_y,east,north)]):
 url='https://api.openstreetmap.org/api/0.6/map?bbox='+','.join(str(round(v,7)) for v in bounds)
 request=urllib.request.Request(url,headers={'User-Agent':'AdigunGTA2027 geographic importer / ODbL attribution retained'})
 with urllib.request.urlopen(request,timeout=60) as response:data=response.read()
 if b'<osm' not in data[:1000]:raise ValueError('OSM API did not return map XML')
 (args.output/(str(i)+'.osm')).write_bytes(data);print(i,len(data),url,flush=True)
