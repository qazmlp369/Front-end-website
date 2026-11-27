/**
 * 前端网站合集大容器 — 统一本地静态预览服务器（端口 4175）
 * 支持访问根目录合集门户 (/) 以及任意子网站 (/sola-showcase/、/pixel-atelier/ 等)。
 * 自动为缺少尾部斜杠的子目录补全 301 重定向，保障子网站内部相对路径 100% 正常解析。
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4175;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  try {
    const rawUrl = req.url || '/';
    const [pathname, query = ''] = rawUrl.split('?');
    const decodedPath = decodeURIComponent(pathname);
    const relativePath = decodedPath.replace(/^\/+/, '');
    let fullPath = path.resolve(__dirname, relativePath);

    if (!fullPath.startsWith(__dirname)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const stat = await fs.stat(fullPath).catch(() => null);
    if (stat && stat.isDirectory()) {
      // 子目录缺少尾部斜杠时 301 补全，防止子站 ./css 相对路径漂移
      if (!decodedPath.endsWith('/')) {
        const target = `${pathname}/${query ? `?${query}` : ''}`;
        res.writeHead(301, { Location: target });
        res.end();
        return;
      }
      fullPath = path.join(fullPath, 'index.html');
    }

    const data = await fs.readFile(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`FRONTEND ARCHIVE 合集容器已启动：http://127.0.0.1:${PORT}`);
});
