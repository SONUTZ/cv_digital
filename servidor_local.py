"""Editor CV local. Los datos personales se cargan de un JSON fuera del sitio."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import argparse,json,threading,webbrowser

parser=argparse.ArgumentParser()
parser.add_argument('--port',type=int,default=8510)
parser.add_argument('--datos',type=Path)
parser.add_argument('--abrir',action='store_true',help='Abrir la interfaz en el navegador predeterminado.')
args=parser.parse_args()
root=Path(__file__).resolve().parent/'dist'
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        super().end_headers()
    def do_GET(self):
        if self.path=='/api/seed':
            if not args.datos or not args.datos.is_file():self.send_error(404);return
            content=args.datos.read_bytes()
            self.send_response(200);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(content)));self.end_headers();self.wfile.write(content)
        else:super().do_GET()
print(f'CV Estudio listo en http://127.0.0.1:{args.port}',flush=True)
server=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
if args.abrir:threading.Timer(.5,lambda:webbrowser.open(f'http://127.0.0.1:{args.port}')).start()
server.serve_forever()
