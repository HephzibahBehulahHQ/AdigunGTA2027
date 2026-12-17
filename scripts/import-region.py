"""Import a configured bounded OSM region; retain source hashes and ODbL attribution."""
import xml.etree.ElementTree as ET,json,math,glob,hashlib
from pathlib import Path
import argparse,datetime
parser=argparse.ArgumentParser();parser.add_argument('--config',required=True);parser.add_argument('--tiles',required=True);parser.add_argument('--output',type=Path,default=Path('public/maps'));parser.add_argument('--provenance',type=Path,default=Path('docs/geography'));args=parser.parse_args();args.output.mkdir(parents=True,exist_ok=True);args.provenance.mkdir(parents=True,exist_ok=True);config=json.loads(Path(args.config).read_text());bounds=config['bounds'];region=config['id']
nodes={};ways={};relations={};node_tags={}
for path in sorted(glob.glob(str(Path(args.tiles)/'*.osm'))):
 for event,e in ET.iterparse(path,events=('end',)):
  if e.tag=='node':
   nodes[e.attrib['id']]=(float(e.attrib['lon']),float(e.attrib['lat']));tags={t.attrib['k']:t.attrib['v'] for t in e.findall('tag')};
   if tags.get('natural')=='tree' or tags.get('highway') in ['street_lamp','crossing','traffic_signals','stop','give_way'] or tags.get('amenity')=='bench':node_tags[e.attrib['id']]=tags
   e.clear()
  elif e.tag=='way':
   ways[e.attrib['id']]={'refs':[n.attrib['ref'] for n in e.findall('nd')],'tags':{t.attrib['k']:t.attrib['v'] for t in e.findall('tag')}};e.clear()
  elif e.tag=='relation':
   relations[e.attrib['id']]={'members':[(m.attrib.get('type'),m.attrib.get('ref'),m.attrib.get('role')) for m in e.findall('member')],'tags':{t.attrib['k']:t.attrib['v'] for t in e.findall('tag')}};e.clear()
# Local east/south meter projection centered on the configured regional origin.
origin=config['origin'];sx=111320*math.cos(math.radians(origin[1]));sz=111320
project=lambda p:[round((p[0]-origin[0])*sx,2),round(-(p[1]-origin[1])*sz+112,2)]
inside=lambda p:bounds[0]<=p[0]<=bounds[2] and bounds[1]<=p[1]<=bounds[3]
roadtypes={'primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','service','unclassified','living_street','pedestrian'}
roads=[];buildings=[];water=[];parks=[];walkways=[];graphnodes={}
for id,w in ways.items():
 tags=w['tags'];refs=[r for r in w['refs'] if r in nodes];points=[nodes[r] for r in refs]
 if not points or not any(inside(p) for p in points):continue
 if tags.get('highway') in roadtypes and len(refs)>1:
  # Keep the bounded district; adjacent endpoints just beyond the extract remain valid.
  for i in range(len(refs)-1):
   if not (inside(points[i]) and inside(points[i+1])):continue
   a,b=refs[i:i+2]
   if a==b:continue
   graphnodes[a]=project(nodes[a]);graphnodes[b]=project(nodes[b]);
   roads.append({'a':a,'b':b,'name':tags.get('name',tags.get('highway','Street')),'width':max(6,min(18,float(tags.get('lanes','2').split(';')[0])*3.3 if tags.get('lanes','2').split(';')[0].isdigit() else 7)),'kind':tags['highway'],'way':id,'oneway':-1 if tags.get('oneway')=='-1' else 1 if tags.get('oneway') in ['yes','1','true'] or tags.get('junction')=='roundabout' and tags.get('oneway') not in ['no','0','false'] else 0,'maxKph':float(tags['maxspeed']) if tags.get('maxspeed','').isdigit() else 7 if tags['highway']=='living_street' else 20 if tags['highway']=='service' else 30 if tags['highway']=='residential' else 50,'drive':tags['highway']!='pedestrian' and tags.get('tunnel') not in ['yes','building_passage'] and tags.get('covered')!='yes' and tags.get('access') not in ['private','no']})
 if tags.get('highway') in ['footway','path','pedestrian'] and tags.get('access') not in ['private','no'] and tags.get('indoor')!='yes' and tags.get('tunnel') not in ['yes','building_passage'] and tags.get('covered')!='yes':
  for a,b in zip(points,points[1:]):
   if inside(a) and inside(b):walkways.append({'a':project(a),'b':project(b),'way':id,'name':tags.get('name',''),'kind':tags['highway']})
 if tags.get('building') and len(points)>=4 and refs[0]==refs[-1]:
  poly=[project(p) for p in points[:-1]]
  if len(poly)>90:poly=poly[::max(1,len(poly)//70)]
  levels=tags.get('building:levels','');height=tags.get('height','').replace(' m','')
  try:h=float(height) if height else float(levels)*3.2 if levels else 13
  except ValueError:h=13
  roof=tags.get('building')=='roof'
  try:base=float(tags.get('min_height','0').replace(' m',''))
  except ValueError:base=0
  if roof and not base:base=4.7;h=5
  buildings.append({'id':id,'p':poly,'h':round(max(3,min(160,h)),1),'base':base,'type':tags.get('building'),'heightKnown':bool(height),'heightSource':'height tag' if height else 'levels × 3.2m' if levels else 'estimated default','name':tags.get('name','')})
 if tags.get('leisure')=='park' and len(refs)>3 and refs[0]==refs[-1] and all(inside(p) for p in points):parks.append({'id':id,'name':tags.get('name','Park'),'p':[project(p) for p in points[:-1]]})
 if tags.get('natural')=='water' and len(refs)>3 and refs[0]==refs[-1]:water.append([project(p) for p in points[:-1]])
for rel in relations.values():
 if rel['tags'].get('natural')!='water':continue
 for typ,ref,role in rel['members']:
  if typ=='way' and role=='outer' and ref in ways:
   refs=ways[ref]['refs']
   if refs and refs[0]==refs[-1] and all(n in nodes for n in refs):
    p=[nodes[r] for r in refs[:-1]]
    if any(inside(n) for n in p):water.append([project(n) for n in p])
# Exclude unmodeled covered passages and source footprints that physically block surface driving.
def pin(p,poly):
 inside=False
 for i,a in enumerate(poly):
  b=poly[i-1]
  if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]:inside=not inside
 return inside
cells={}
for b in buildings:
 if b.get('base',0)>2.3:continue
 xs=[p[0] for p in b['p']];zs=[p[1] for p in b['p']]
 for x in range(math.floor(min(xs)/50),math.floor(max(xs)/50)+1):
  for z in range(math.floor(min(zs)/50),math.floor(max(zs)/50)+1):cells.setdefault((x,z),[]).append(b['p'])
for r in roads:
 if not r['drive']:continue
 a,b=graphnodes[r['a']],graphnodes[r['b']]
 for t in [0,.25,.5,.75,1]:
  p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  nearby=cells.get((math.floor(p[0]/50),math.floor(p[1]/50)),[])
  if any(pin([p[0]+dx,p[1]+dz],poly) for poly in nearby for dx,dz in [(0,0),(.9,0),(-.9,0),(0,.9),(0,-.9)]):r['drive']=False;break
# Choose the largest connected vehicle road component, avoiding disconnected courtyards.
adj={n:[] for n in graphnodes}
for r in roads:
 if r['drive']:adj[r['a']].append(r['b']);adj[r['b']].append(r['a'])
seen=set();components=[]
for n in adj:
 if n in seen:continue
 stack=[n];comp=set([n]);seen.add(n)
 while stack:
  for other in adj[stack.pop()]:
   if other not in seen:seen.add(other);comp.add(other);stack.append(other)
 components.append(comp)
main=max(components,key=len);roads=[r for r in roads if r['a'] in main and r['b'] in main];graphnodes={n:p for n,p in graphnodes.items() if n in main}
hubs={}
for spec in config['hubs']:
 key,label,lon,lat=spec['id'],spec['name'],spec['lon'],spec['lat'];p=project((lon,lat));terms=spec['streets']
 candidates={n for r in roads if r['drive'] and any(t==r['name'] for t in terms) for n in [r['a'],r['b']]}
 id=min(candidates or graphnodes,key=lambda n:math.dist(graphnodes[n],p));hubs[key]={'name':label,'lon':round(origin[0]+graphnodes[id][0]/sx,7),'lat':round(origin[1]-(graphnodes[id][1]-112)/sz,7),'node':id,'point':graphnodes[id],'sourceStreet':next((r['name'] for r in roads if r['drive'] and id in [r['a'],r['b']] and r['name'] in terms),next((r['name'] for r in roads if r['drive'] and id in [r['a'],r['b']]),'')),'distanceToRequestedReference':round(math.dist(graphnodes[id],p),1)}
features=[]
for id,tags in node_tags.items():
 if inside(nodes[id]) and tags.get('indoor')!='yes' and tags.get('highway') not in ['traffic_signals','stop','give_way']:
  kind='tree' if tags.get('natural')=='tree' else 'lamp' if tags.get('highway')=='street_lamp' else 'crossing' if tags.get('highway')=='crossing' else 'bench'
  features.append({'id':id,'kind':kind,'p':project(nodes[id]),'crossing':tags.get('crossing','')})
trafficControls=[{'id':id,'p':project(nodes[id]),'kind':tags['highway']} for id,tags in node_tags.items() if tags.get('highway') in ['traffic_signals','stop','give_way'] and id in graphnodes]
spawn=hubs[config['hubs'][0]['id']]['point'];projected_bounds=[project((bounds[0],bounds[3])),project((bounds[2],bounds[1]))]
data={'id':region,'name':config['name'],'origin':origin,'scale':'local meters, east x / south z','bounds':projected_bounds,'spawn':spawn,'roads':roads,'nodes':graphnodes,'buildings':buildings,'water':water,'parks':parks,'features':features,'walkways':walkways,'trafficControls':trafficControls,'hubs':hubs,'attribution':'© OpenStreetMap contributors','license':'ODbL 1.0','source':'https://api.openstreetmap.org/api/0.6/map','sourceBounds':bounds}
(args.output/(region+'.json')).write_text(json.dumps(data,separators=(',',':'))+'\n')
provenance={'importedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'region':region,'tileSource':'https://api.openstreetmap.org/api/0.6/map','counts':{k:len(data[k]) for k in ['roads','nodes','buildings','water','parks','features','walkways','trafficControls']},'hubs':hubs,'tileHashes':{Path(p).name:hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in glob.glob(str(Path(args.tiles)/'*.osm'))},'bounds':data['sourceBounds'],'license':'https://opendatacommons.org/licenses/odbl/1-0/','attribution':'https://www.openstreetmap.org/copyright','limits':'Bounded district, not the whole city. Heights estimated at 13m when source tags absent. Game rules are fictional and not road-navigation advice.'}
(args.provenance/(region+'-source.json')).write_text(json.dumps(provenance,indent=2)+'\n');print(json.dumps(provenance['counts']));print(json.dumps(hubs))
