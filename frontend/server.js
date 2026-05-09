import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const port = 80;

function serveFile(res, filePath, contentType = 'text/html; charset=utf-8') {
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('文件未找到');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

function proxyRequest(clientReq, clientRes) {
  const upstream = http.request(
    {
      hostname: 'backend',
      port: 8080,
      path: clientReq.url,
      method: clientReq.method,
      headers: clientReq.headers,
    },
    (upstreamRes) => {
      clientRes.writeHead(upstreamRes.statusCode ?? 500, upstreamRes.headers);
      upstreamRes.pipe(clientRes, { end: true });
    },
  );

  upstream.on('error', () => {
    clientRes.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
    clientRes.end('后端服务暂时不可用');
  });

  clientReq.pipe(upstream, { end: true });
}

http.createServer((req, res) => {
  if (!req.url) {
    res.writeHead(400);
    res.end();
    return;
  }

  if (req.url.startsWith('/api/')) {
    proxyRequest(req, res);
    return;
  }

  const filePath = req.url === '/' ? path.join(distDir, 'index.html') : path.join(distDir, req.url);
  const ext = path.extname(filePath).toLowerCase();
  const mimeMap = {
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.ico': 'image/x-icon',
    '.json': 'application/json; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
  };

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveFile(res, filePath, mimeMap[ext] ?? 'application/octet-stream');
    return;
  }

  serveFile(res, path.join(distDir, 'index.html'));
}).listen(port, () => {
  process.stdout.write(`前端服务已启动，端口：${port}\n`);
});
