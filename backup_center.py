from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json,hashlib
d=Path('game/dev-center')
rows=json.loads((d/'data.js').read_text().split('=',1)[1].split(';\nconst bots')[0])
out=d/'base-zero-dev-center.zip'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for f in d.rglob('*'):
  if f.is_file() and f!=out:z.write(f,f.relative_to(d))
 for row in rows:
  name=Path(row['url']).name
  src=Path('game')/name
  if not src.exists():src=Path('archive/mira-v43-v47')/name
  assert hashlib.sha256(src.read_bytes()).hexdigest()==row['hash']
  z.write(src,'originais/'+name)
 for src in list(Path('game').glob('*.js'))+[Path('game/LICENSE')]:z.write(src,'originais/'+src.name)
with ZipFile(out) as z:assert z.testzip() is None
