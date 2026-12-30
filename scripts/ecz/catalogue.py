"""Read ECZ-labelled catalogue links; store provenance, never claim cover verification."""
import csv,json,re,sys
from urllib.parse import urlparse,parse_qs
from bs4 import BeautifulSoup
source='https://eczstudytool.com/grade12-past-papers'
html=open(sys.argv[1]).read(); seen=set(); rows=[]
for a in BeautifulSoup(html,'html.parser').select('a[href]'):
 title=re.sub(r'\s+',' ',a.get_text(' ',strip=True));url=a['href'];m=re.fullmatch(r'G12\s+(?:ECZ\s+)?(.+?)\s+((?:19|20)\d{2})\s+(.*)',title)
 if not m or urlparse(url).hostname!='drive.google.com':continue
 if int(m.group(2))>2026:
  m=re.fullmatch(r'G12\s+(?:ECZ\s+)?(.+?\s+20\d{2})\s+((?:19|20)\d{2})\s*(.*)',title)
  if not m:continue
 key=parse_qs(urlparse(url).query).get('id',[''])[0]
 if not key or key in seen:continue
 seen.add(key);subject,year,paper=m.groups();label=re.search(r'P([1-9])',paper)
 rows.append({'source_key':key,'title':title,'subject':subject.strip(),'year':year,'grade':'Grade 12','paper':f'Paper {label.group(1)}' if label else paper,'external_url':url,'catalogue_url':source,'permission_basis':'User-confirmed ECZ copying permission; third-party catalogue; not independently verified licence documentation.','index_status':'catalogued','gap_note':'Catalogue metadata only. Cover, file availability, questions and marking scheme not yet verified.'})
with open(sys.argv[2],'w') as f:json.dump(rows,f,indent=2)
with open(sys.argv[3],'w') as f:
 w=csv.writer(f);w.writerow(['kind','payload']);w.writerows(('paper',json.dumps(r)) for r in rows)
print(f'{len(rows)} unique labelled ECZ catalogue records; no completeness claim')
