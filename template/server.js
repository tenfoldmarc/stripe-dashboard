// Stripe Revenue Dashboard — Local Server
// Run:  node template/server.js
// Open: http://localhost:3002

const http  = require('http');
const https = require('https');
const fs    = require('fs');
const path  = require('path');

const PORT = 3002;

// ── Load .env ────────────────────────────────────────────────────────────────

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  const vars = {};
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
      const m = line.match(/^([A-Z_]+)\s*=\s*(.+)/);
      if (m) vars[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
    });
  }
  return vars;
}

const env = loadEnv();
const STRIPE_KEY = env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY || '';

if (STRIPE_KEY) console.log('  \u2713 Stripe key loaded');
else             console.log('  \u26a0 No Stripe key \u2014 dashboard will show demo data');

// ── Cache ────────────────────────────────────────────────────────────────────

const CACHE = {};
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached(key) {
  const entry = CACHE[key];
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}

function setCache(key, data) {
  CACHE[key] = { data, ts: Date.now() };
  return data;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const CORS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function sendJSON(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { ...CORS, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function httpsGet(hostname, urlPath, headers) {
  return new Promise((resolve, reject) => {
    const req = https.request({ hostname, path: urlPath, method: 'GET', headers: headers || {} }, res => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) return reject(new Error(parsed.error.message || JSON.stringify(parsed.error)));
          resolve(parsed);
        } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

// ── Stripe ───────────────────────────────────────────────────────────────────

async function stripeGet(stripePath) {
  return httpsGet('api.stripe.com', stripePath, { 'Authorization': `Bearer ${STRIPE_KEY}` });
}

async function fetchAllStripePages(basePath, maxPages = 10) {
  let all = [], startingAfter = null, hasMore = true, pageCount = 0;
  while (hasMore && pageCount < maxPages) {
    const sep = basePath.includes('?') ? '&' : '?';
    const url = startingAfter
      ? `${basePath}${sep}limit=100&starting_after=${startingAfter}`
      : `${basePath}${sep}limit=100`;
    const page = await stripeGet(url);
    all = all.concat(page.data || []);
    hasMore = page.has_more;
    pageCount++;
    if (hasMore && page.data?.length) startingAfter = page.data[page.data.length - 1].id;
  }
  return all;
}

// ── Stripe Endpoints ─────────────────────────────────────────────────────────

async function handleStripeBalance(res) {
  if (!STRIPE_KEY) return sendJSON(res, 200, { available: false });
  const cached = getCached('stripe:balance');
  if (cached) return sendJSON(res, 200, cached);
  try {
    const balance = await stripeGet('/v1/balance');
    sendJSON(res, 200, setCache('stripe:balance', balance));
  } catch (e) { sendJSON(res, 500, { error: e.message }); }
}

async function handleStripeBalanceTxns(res) {
  if (!STRIPE_KEY) return sendJSON(res, 200, { available: false, data: [] });
  const cached = getCached('stripe:txns');
  if (cached) return sendJSON(res, 200, cached);
  try {
    const txns = await fetchAllStripePages('/v1/balance_transactions');
    const result = { data: txns };
    sendJSON(res, 200, setCache('stripe:txns', result));
  } catch (e) { sendJSON(res, 500, { error: e.message }); }
}

async function handleStripeCharges(res) {
  if (!STRIPE_KEY) return sendJSON(res, 200, { available: false, data: [] });
  const cached = getCached('stripe:charges');
  if (cached) return sendJSON(res, 200, cached);
  try {
    const charges = await fetchAllStripePages('/v1/charges?expand[]=data.customer');
    const result = { data: charges };
    sendJSON(res, 200, setCache('stripe:charges', result));
  } catch (e) { sendJSON(res, 500, { error: e.message }); }
}

async function handleStripeDisputes(res) {
  if (!STRIPE_KEY) return sendJSON(res, 200, { available: false, data: [] });
  const cached = getCached('stripe:disputes');
  if (cached) return sendJSON(res, 200, cached);
  try {
    const disputes = await fetchAllStripePages('/v1/disputes');
    const result = { data: disputes };
    sendJSON(res, 200, setCache('stripe:disputes', result));
  } catch (e) { sendJSON(res, 500, { error: e.message }); }
}

async function handleStripeInvoices(res) {
  if (!STRIPE_KEY) return sendJSON(res, 200, { available: false, paid: [], open: [] });
  const cached = getCached('stripe:invoices');
  if (cached) return sendJSON(res, 200, cached);
  try {
    const [paid, open] = await Promise.all([
      fetchAllStripePages('/v1/invoices?status=paid'),
      fetchAllStripePages('/v1/invoices?status=open'),
    ]);
    const result = { paid, open };
    sendJSON(res, 200, setCache('stripe:invoices', result));
  } catch (e) { sendJSON(res, 500, { error: e.message }); }
}

// ── Config & Data ────────────────────────────────────────────────────────────

function handleGetConfig(res) {
  const configPath = path.join(__dirname, '..', 'config.json');
  try {
    const content = fs.readFileSync(configPath, 'utf8');
    sendJSON(res, 200, JSON.parse(content));
  } catch (e) {
    sendJSON(res, 200, {
      business: { name: 'My Business' },
      sections: { overview: true, breakdown: true, charts: true, transactions: true, disputes: true, invoices: true }
    });
  }
}

function handleGetData(res) {
  const dataPath = path.join(__dirname, '..', 'data.json');
  try {
    const content = fs.readFileSync(dataPath, 'utf8');
    sendJSON(res, 200, JSON.parse(content));
  } catch (e) {
    sendJSON(res, 200, { business: { name: 'My Business' } });
  }
}

// ── Static File Server ───────────────────────────────────────────────────────

const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon',
};

function serveStatic(req, res) {
  const urlPath = req.url.split('?')[0];
  const filePath = path.join(__dirname, urlPath === '/' ? '/dashboard.html' : urlPath);
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(data);
  });
}

// ── Server ───────────────────────────────────────────────────────────────────

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); res.end(); return; }

  const urlPath = req.url.split('?')[0];

  try {
    // Config & Data
    if (req.method === 'GET' && urlPath === '/api/config') return handleGetConfig(res);
    if (req.method === 'GET' && urlPath === '/api/data')   return handleGetData(res);

    // Stripe
    if (req.method === 'GET' && urlPath === '/api/stripe/balance')              return await handleStripeBalance(res);
    if (req.method === 'GET' && urlPath === '/api/stripe/balance-transactions') return await handleStripeBalanceTxns(res);
    if (req.method === 'GET' && urlPath === '/api/stripe/charges')              return await handleStripeCharges(res);
    if (req.method === 'GET' && urlPath === '/api/stripe/disputes')             return await handleStripeDisputes(res);
    if (req.method === 'GET' && urlPath === '/api/stripe/invoices')             return await handleStripeInvoices(res);
  } catch (e) {
    return sendJSON(res, 500, { error: e.message });
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`\n  \u25c6 Stripe Revenue Dashboard running`);
  console.log(`  \u2192 http://localhost:${PORT}\n`);
});
