"""Run after updating the Dev Center builds, before committing to main."""
import json,hashlib,re
from pathlib import Path
d=Path('game/dev-center')
entries=json.loads((d/'data.js').read_text().split('=',1)[1].split(';')[0])
files=[d/'data.js',*sorted(p for p in (d/'builds').iterdir() if p.suffix in ['.html','.js'])]
assets={str(p.relative_to(d)):hashlib.sha256(p.read_bytes()).hexdigest() for p in files}
assert all(e['url'].split('?')[0] in assets for e in entries)
assert all(re.fullmatch(r'(data\.js|builds/[a-zA-Z0-9_.-]+\.(js|html))',f) for f in assets)
(d/'catalog.json').write_text(json.dumps({'format':1,'assets':assets},indent=2)+'\n')
