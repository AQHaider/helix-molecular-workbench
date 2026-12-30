#!/usr/bin/env node
/*
 * Helix local server
 * - Serves the static workbench from ./public
 * - Optionally relays copilot chat requests to an OpenAI-compatible provider
 *   so browser keys are never exposed to third-party pages and CORS is avoided.
 *
 * No dependencies. Run with: npm start
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, 'public');
const HOST = process.env.HOST || '127.0.0.1';
const BASE_PORT = Number(process.env.PORT) || 4173;
const MAX_BODY = 1.6 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 100000;

/* Load an optional .env file without overwriting already-set variables. */
function loadDotEnv() {
  try {
    const text = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      let value = m[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = value;
    }
  } catch (e) { /* no .env file */ }
}
loadDotEnv();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json'
};

function sendJson(res, status, obj) {
  if (res.headersSent) { try { res.end(); } catch (e) { /* noop */ } return; }
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readBody(req, max) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > max) {
        const err = new Error('Request body is too large.');
        err.status = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function endpointFor(baseUrl) {
  const trimmed = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return /\/chat\/completions$/.test(trimmed) ? trimmed : trimmed + '/chat/completions';
}

function allowedBaseUrl(raw) {
  let url;
  try { url = new URL(raw); } catch (e) { return null; }
  if (url.protocol === 'https:') return url;
  if (url.protocol === 'http:' && ['localhost', '127.0.0.1', '::1', '[::1]'].includes(url.hostname)) return url;
  return null;
}

function friendlyUpstreamError(status, rawText) {
  let detail = '';
  try {
    const parsed = JSON.parse(rawText);
    detail = (parsed.error && (parsed.error.message || parsed.error)) || parsed.message || '';
    if (typeof detail !== 'string') detail = JSON.stringify(detail);
  } catch (e) {
    detail = rawText;
  }
  detail = String(detail || '').replace(/\s+/g, ' ').slice(0, 320);
  if (status === 401) return 'Authentication failed (401). Check that the API key is valid for this provider.';
  if (status === 402) return 'The provider reports insufficient balance or quota (402). Check your account billing.';
  if (status === 403) return 'The provider refused the request (403). Check model access and account permissions.';
  if (status === 404) return `Endpoint or model not found (404). Check the base URL and model name.${detail ? ' Provider detail: ' + detail : ''}`;
  if (status === 429) return 'Rate limit or quota exceeded (429). Wait a moment or check your provider plan.';
  return `Provider error (${status})${detail ? ': ' + detail : ''}`;
}

async function handleChat(req, res) {
  let body;
  try {
    const raw = await readBody(req, MAX_BODY);
    body = JSON.parse(raw || '{}');
  } catch (err) {
    if (err && err.status === 413) { sendJson(res, 413, { error: 'Request body is too large.' }); return; }
    sendJson(res, 400, { error: 'Invalid JSON request body.' });
    return;
  }

  const settings = body && typeof body.settings === 'object' && body.settings ? body.settings : {};
  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages = rawMessages
    .filter((m) => m && ['system', 'user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 24000) }))
    .slice(-24);
  if (!messages.some((m) => m.role === 'user')) { sendJson(res, 400, { error: 'At least one user message is required.' }); return; }
  const totalChars = messages.reduce((n, m) => n + m.content.length, 0);
  if (totalChars > 140000) { sendJson(res, 413, { error: 'Conversation context is too large. Start a new conversation.' }); return; }

  const browserKey = typeof settings.apiKey === 'string' ? settings.apiKey.trim() : '';
  const envKey = (process.env.DEEPSEEK_API_KEY || '').trim();
  const apiKey = browserKey || envKey;
  if (!apiKey) {
    sendJson(res, 503, { error: 'No model API key is configured. Add a key in AI settings, or set DEEPSEEK_API_KEY for the local server.' });
    return;
  }

  let baseUrl;
  let model;
  if (!browserKey && envKey) {
    // A server-side key belongs to DeepSeek unless the browser supplied its own key.
    baseUrl = 'https://api.deepseek.com/v1';
    model = 'deepseek-chat';
  } else {
    baseUrl = String(settings.baseUrl || '').trim();
    model = String(settings.model || '').trim();
    if (!baseUrl && settings.provider === 'deepseek') baseUrl = 'https://api.deepseek.com/v1';
    if (!model && baseUrl.includes('deepseek')) model = 'deepseek-chat';
  }

  const validated = allowedBaseUrl(baseUrl);
  if (!validated) {
    sendJson(res, 400, { error: 'Invalid base URL. Use an https:// endpoint (http:// is only allowed for localhost/Ollama).' });
    return;
  }
  if (!model) { sendJson(res, 400, { error: 'No model name is set. Add one in AI settings.' }); return; }

  const upstreamUrl = endpointFor(baseUrl);
  const payload = {
    model,
    messages,
    stream: true,
    temperature: 0.3,
    max_tokens: 1400
  };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let clientGone = false;
  res.on('close', () => { if (!res.writableEnded) { clientGone = true; controller.abort(); } });

  let upstream;
  try {
    upstream = await fetch(upstreamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
        'Authorization': 'Bearer ' + apiKey,
        'X-Title': 'Helix Workbench'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
  } catch (err) {
    clearTimeout(timeout);
    if (clientGone) return;
    const msg = err && err.name === 'AbortError'
      ? 'The model request timed out. Try a shorter prompt or a faster model.'
      : 'Could not reach the model provider. Check the base URL and your network connection.';
    sendJson(res, 502, { error: msg });
    return;
  }

  if (!upstream.ok) {
    clearTimeout(timeout);
    let text = '';
    try { text = await upstream.text(); } catch (e) { /* noop */ }
    const message = friendlyUpstreamError(upstream.status, text);
    console.warn(`[helix] upstream ${upstream.status}: ${message}`);
    sendJson(res, 502, { error: message });
    return;
  }

  try {
    res.writeHead(200, {
      'Content-Type': upstream.headers.get('content-type') || 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    if (!upstream.body) { res.end(); return; }
    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!res.write(Buffer.from(value))) {
        await new Promise((resolve) => res.once('drain', resolve));
      }
    }
    res.end();
  } catch (err) {
    if (!clientGone && !res.writableEnded) {
      console.warn('[helix] streaming interrupted:', err && err.name === 'AbortError' ? 'timeout/abort' : String(err && err.message || err).slice(0, 160));
      try { res.end(); } catch (e) { /* noop */ }
    }
  } finally {
    clearTimeout(timeout);
  }
}

function serveStatic(req, res, pathname) {
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch (e) { res.writeHead(400); res.end('Bad request'); return; }
  let relative = decoded === '/' ? '/index.html' : decoded;
  relative = relative.replace(/\\/g, '/');
  const target = path.resolve(PUBLIC_DIR, '.' + relative);
  if (target !== PUBLIC_DIR && !target.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  fs.stat(target, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(target).toLowerCase();
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'Content-Length': stat.size,
      'X-Content-Type-Options': 'nosniff'
    };
    res.writeHead(200, headers);
    if (req.method === 'HEAD') { res.end(); return; }
    const stream = fs.createReadStream(target);
    stream.on('error', () => { try { res.end(); } catch (e) { /* noop */ } });
    stream.pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const pathname = url.pathname;
    if (pathname === '/api/health' && req.method === 'GET') {
      sendJson(res, 200, {
        ok: true,
        serverKey: Boolean((process.env.DEEPSEEK_API_KEY || '').trim()),
        serverModel: 'deepseek-chat',
        version: '1.0.0'
      });
      return;
    }
    if (pathname === '/api/chat') {
      if (req.method !== 'POST') { sendJson(res, 405, { error: 'Method not allowed.' }); return; }
      await handleChat(req, res);
      return;
    }
    if (pathname.startsWith('/api/')) { sendJson(res, 404, { error: 'Unknown API endpoint.' }); return; }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Method not allowed'); return; }
    serveStatic(req, res, pathname);
  } catch (err) {
    console.error('[helix] unexpected error:', String(err && err.message || err).slice(0, 200));
    if (!res.headersSent) sendJson(res, 500, { error: 'Unexpected server error.' });
    else { try { res.end(); } catch (e) { /* noop */ } }
  }
});

function listen(port, attemptsLeft) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attemptsLeft > 0) {
      console.log(`[helix] port ${port} is busy, trying ${port + 1}…`);
      setTimeout(() => listen(port + 1, attemptsLeft - 1), 60);
    } else {
      console.error('[helix] failed to start:', err.message);
      process.exit(1);
    }
  });
  server.listen(port, HOST, () => {
    const keyState = (process.env.DEEPSEEK_API_KEY || '').trim() ? 'server key detected' : 'no server key (browser BYOK only)';
    console.log(`\n  Helix molecular workbench`);
    console.log(`  → http://localhost:${port}`);
    console.log(`  AI relay: ${keyState}\n`);
  });
}
listen(BASE_PORT, 20);
