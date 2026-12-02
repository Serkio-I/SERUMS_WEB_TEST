// Servidor estático mínimo para pruebas. Uso: node tools/servidor_pruebas.js 8765
// Reemplaza a "python -m http.server": en Windows ese servidor deja colgada a ratos la descarga de index.html (> 3.5 MB)
// y Playwright da "page.goto: Timeout". GitHub Pages no tiene ese problema.
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml" };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end("404"); }
    res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream", "Content-Length": buf.length });
    res.end(buf);
  });
}).listen(parseInt(process.argv[2] || "8766", 10), "127.0.0.1");
