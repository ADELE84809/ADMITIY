"""Rebuild college analysis inputs from NCES IPEDS ZIPs in the supplied directory.
Use C2022_A, C2023_A, C2024_A and ADM2023 from the NCES data center.
"""
from pathlib import Path
import sys, json, csv, io, zipfile, collections

def rows(name):
    with zipfile.ZipFile(Path(sys.argv[1])/(name+'.zip')) as archive:
        member = sorted((f for f in archive.namelist() if f.lower().endswith('.csv')), key=lambda f: '_rv' in f.lower())[-1]
        with io.TextIOWrapper(archive.open(member), encoding='utf-8-sig') as stream:
            yield from csv.DictReader(stream)

schools = {s['id'][3:]:s for s in json.loads(Path('public/data/institutions.json').read_text(encoding='utf8')) if s['id'].startswith('us-')}
def completions(year):
    table = collections.defaultdict(collections.Counter)
    for r in rows('C'+str(year)+'_A'):
        if r['UNITID'] in schools and int(r['AWLEVEL'])==5 and r['MAJORNUM']=='1':
            table[r['UNITID']][r['CIPCODE'][:2]]+=int(r['CTOTALT'])
    for counts in table.values():
        assert counts['99']*2==sum(counts.values())
    return table
years=[completions(y) for y in (2022,2023,2024)]
data=[]
for row in rows('ADM2023'):
    school=row['UNITID']
    if school not in schools or not all(t[school]['99']>=100 for t in years):continue
    if any(row['X'+k].strip()!='R' for k in ('APPLCN','ADMSSN','ENRLT')): continue
    a,b,c=(int(row[k]) for k in ('APPLCN','ADMSSN','ENRLT'))
    if not 0<c<=b<=a:continue
    counts=[dict(sorted((k,v) for k,v in t[school].items() if v)) for t in years]
    if len(counts[-1])<6:continue
    data.append(dict(id='us-'+school,admissions=[a,b,c],degrees=counts))
# Include smaller campuses as well as those with high application volumes.
data.sort(key=lambda s:-s['admissions'][0])
initial=data[:365]
more=sorted(data[365:],key=lambda s:s['admissions'][1]/s['admissions'][0])[:85]
result=initial+more
assert len(result)==450
Path('scripts/degreeData.json').write_bytes(('[\n'+',\n'.join(json.dumps(s,separators=(',',':')) for s in result)+'\n]\n').encode())
print(len(data),len(result),sorted(set(k for s in result for y in s['degrees'] for k in y)))
