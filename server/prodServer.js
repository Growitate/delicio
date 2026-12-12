import { execSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import { createStoreApiMiddleware } from './storePlugin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const STORE_FILE = path.join(ROOT_DIR, 'data', 'store.json');
const PORT = Number(process.env.PORT || 2811);
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.svg',
  '.txt',
  '.xml',
  '.webmanifest',
]);

// Ensure production bundle exists even after a clean checkout
if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.log('[dellicio] dist/index.html not found — building production bundle...');
  execSync('npm run build', { cwd: ROOT_DIR, stdio: 'inherit' });
}

const assetCache = new Map();

function buildAssetCache(dir, urlPrefix = '') {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const urlPath = `${urlPrefix}/${entry.name}`;
    if (entry.isDirectory()) {
      buildAssetCache(fullPath, urlPath);
      continue;
    }
    if (!entry.isFile()) continue;

    const stat = fs.statSync(fullPath);
    if (stat.size > 5 * 1024 * 1024) continue;

    const raw = fs.readFileSync(fullPath);
    const ext = path.extname(entry.name).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const hash = crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16);
    const etag = `"${hash}"`;
    const isImmutable = urlPath.startsWith('/assets/');
    const cacheControl =
      urlPath === '/index.html'
        ? 'public, max-age=0, must-revalidate'
        : isImmutable
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=86400';

    let br = null;
    let gzip = null;
    const compressible = COMPRESSIBLE_EXTS.has(ext) && raw.length >= 256;

    if (compressible) {
      const compressedBr = zlib.brotliCompressSync(raw, {
        params: {
          [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
          [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length,
        },
      });
      if (compressedBr.length < raw.length) br = compressedBr;

      const compressedGzip = zlib.gzipSync(raw, { level: 9 });
      if (compressedGzip.length < raw.length) gzip = compressedGzip;
    }

    assetCache.set(urlPath, {
      raw,
      br,
      gzip,
      compressible,
      contentType,
      etag,
      cacheControl,
    });
  }
}

buildAssetCache(DIST_DIR);

// Enhance cached index.html with early <link rel="preload" as="image"> hints & live product bootstrap
let baseIndexHtml = '';
let cachedDynamicIndex = null;
let cachedStoreMtimeMs = -1;

(() => {
  const indexEntry = assetCache.get('/index.html');
  if (!indexEntry) return;
  const assetUrls = Array.from(assetCache.keys());
  const heroPackUrl =
    assetUrls.find(
      (u) =>
        (u.startsWith('/assets/salty-') || u.startsWith('/assets/dellicio-slightly-salty-pack-')) &&
        u.endsWith('.webp')
    ) ||
    assetUrls.find(
      (u) => u.startsWith('/assets/salty-') || u.startsWith('/assets/dellicio-slightly-salty-pack-')
    );
  const logoUrl =
    assetUrls.find((u) => u.startsWith('/assets/dellicio-logo-') && u.endsWith('.webp')) ||
    assetUrls.find((u) => u.startsWith('/assets/dellicio-logo-'));
  const heroMime = heroPackUrl?.endsWith('.webp') ? 'image/webp' : 'image/png';
  const logoMime = logoUrl?.endsWith('.webp') ? 'image/webp' : 'image/png';
  const preloadTags = [
    heroPackUrl
      ? `<link rel="preload" as="image" href="${heroPackUrl}" type="${heroMime}" fetchpriority="high" />`
      : '',
    logoUrl
      ? `<link rel="preload" as="image" href="${logoUrl}" type="${logoMime}" fetchpriority="high" />`
      : '',
  ]
    .filter(Boolean)
    .join('');

  const rawHtml = indexEntry.raw.toString('utf8');
  if (preloadTags && rawHtml.includes('<script type="module"')) {
    baseIndexHtml = rawHtml
      .replace('<script type="module"', `${preloadTags}<script type="module"`)
      .replace('</head>', '<!--__DELLICIO_DATA__--></head>');
  } else if (preloadTags) {
    baseIndexHtml = rawHtml.replace('</head>', `${preloadTags}<!--__DELLICIO_DATA__--></head>`);
  } else {
    baseIndexHtml = rawHtml.replace('</head>', '<!--__DELLICIO_DATA__--></head>');
  }
})();

function getIndexEntry() {
  const fallback = assetCache.get('/index.html');
  if (!baseIndexHtml || !fallback) return fallback;

  let mtimeMs = 0;
  try {
    if (fs.existsSync(STORE_FILE)) {
      mtimeMs = fs.statSync(STORE_FILE).mtimeMs;
    }
  } catch {
    mtimeMs = 0;
  }

  if (cachedDynamicIndex && cachedStoreMtimeMs === mtimeMs) {
    return cachedDynamicIndex;
  }

  let bootstrapTag = '';
  try {
    if (mtimeMs > 0) {
      const store = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
      if (Array.isArray(store?.products) && store.products.length > 0) {
        const normalizedProducts = store.products.map((prod) => ({
          ...prod,
          packs: Array.isArray(prod.packs)
            ? prod.packs.map((pk) => {
                const mrp = Math.max(1, Math.round(Number(pk.mrp) || 480));
                const offerPrice = Math.round(mrp * 0.95);
                return {
                  ...pk,
                  mrp,
                  discountPercent: 5,
                  offerPrice,
                  savings: mrp - offerPrice,
                };
              })
            : prod.packs,
        }));
        const safeJson = JSON.stringify(normalizedProducts).replace(/</g, '\\u003c');
        bootstrapTag = `<script>window.__DELLICIO_PRODUCTS__=${safeJson};</script>`;
      }
    }
  } catch {
    bootstrapTag = '';
  }

  const html = baseIndexHtml.replace('<!--__DELLICIO_DATA__-->', bootstrapTag);
  const raw = Buffer.from(html, 'utf8');
  const hash = crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16);
  const br = zlib.brotliCompressSync(raw, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
      [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length,
    },
  });
  const gzip = zlib.gzipSync(raw, { level: 9 });

  cachedStoreMtimeMs = mtimeMs;
  cachedDynamicIndex = {
    ...fallback,
    raw,
    br,
    gzip,
    etag: `"${hash}"`,
  };
  return cachedDynamicIndex;
}

getIndexEntry();

function sendCachedEntry(req, res, entry) {
  if (req.headers['if-none-match'] === entry.etag) {
    res.statusCode = 304;
    res.setHeader('ETag', entry.etag);
    res.setHeader('Cache-Control', entry.cacheControl);
    res.end();
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', entry.contentType);
  res.setHeader('Cache-Control', entry.cacheControl);
  res.setHeader('ETag', entry.etag);
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (entry.compressible) {
    res.setHeader('Vary', 'Accept-Encoding');
    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    if (entry.br && /\bbr\b/.test(acceptEncoding)) {
      res.setHeader('Content-Encoding', 'br');
      res.setHeader('Content-Length', String(entry.br.length));
      if (req.method === 'HEAD') {
        res.end();
      } else {
        res.end(entry.br);
      }
      return;
    }
    if (entry.gzip && /\bgzip\b/.test(acceptEncoding)) {
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', String(entry.gzip.length));
      if (req.method === 'HEAD') {
        res.end();
      } else {
        res.end(entry.gzip);
      }
      return;
    }
  }

  res.setHeader('Content-Length', String(entry.raw.length));
  if (req.method === 'HEAD') {
    res.end();
  } else {
    res.end(entry.raw);
  }
}

const storeMiddleware = createStoreApiMiddleware(ROOT_DIR);

function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Method Not Allowed');
    return;
  }

  let pathname = '/';
  try {
    const parsed = new URL(req.url || '/', 'http://localhost');
    pathname = decodeURIComponent(parsed.pathname);
  } catch {
    res.statusCode = 400;
    res.end('Bad Request');
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    const indexEntry = getIndexEntry();
    if (indexEntry) {
      sendCachedEntry(req, res, indexEntry);
      return;
    }
  }

  const cached = assetCache.get(pathname);
  if (cached) {
    sendCachedEntry(req, res, cached);
    return;
  }

  const diskPath = path.resolve(DIST_DIR, `.${pathname}`);
  if (
    diskPath.startsWith(`${DIST_DIR}${path.sep}`) &&
    fs.existsSync(diskPath) &&
    fs.statSync(diskPath).isFile()
  ) {
    const ext = path.extname(diskPath).toLowerCase();
    const stat = fs.statSync(diskPath);
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.setHeader('Content-Length', String(stat.size));
    res.setHeader(
      'Cache-Control',
      pathname.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=86400'
    );
    if (req.method === 'HEAD') {
      res.end();
    } else {
      fs.createReadStream(diskPath).pipe(res);
    }
    return;
  }

  if (pathname.startsWith('/assets/') || /\.[a-zA-Z0-9]{2,6}$/.test(pathname)) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not Found');
    return;
  }

  const spaEntry = getIndexEntry();
  if (spaEntry) {
    sendCachedEntry(req, res, spaEntry);
    return;
  }

  res.statusCode = 500;
  res.end('Production build missing index.html');
}

const server = http.createServer((req, res) => {
  storeMiddleware(req, res, () => serveStatic(req, res));
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

server.listen(PORT, HOST, () => {
  console.log(
    `[dellicio] Production server ready on http://${HOST}:${PORT} (${assetCache.size} assets cached in memory with Brotli & Gzip)`
  );
});
