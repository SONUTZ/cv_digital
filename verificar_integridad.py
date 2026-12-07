"""Comprueba los archivos publicados; no lee respaldos personales."""
from pathlib import Path
import hashlib,json
root=Path(__file__).resolve().parent
manifest=json.loads((root/'MANIFEST_SHA256.json').read_text(encoding='utf-8'))
errors=[]
for name,digest in manifest.items():
    path=root/name
    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest()!=digest:errors.append(name)
if errors:raise SystemExit('Faltan archivos o cambiaron: '+', '.join(errors))
print('Integridad correcta:',len(manifest),'archivos verificados.')
