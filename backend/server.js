// server.js
// Minimal Express server that serves short algorithm descriptions
// and caches them in memory so repeat requests are instant.
//
// Run:
//   npm install
//   node server.js
// Then open algo-scope-unified.html in a browser (or serve it statically) —
// it will call this server at http://localhost:4000/api/description/:id
// and fall back to a bundled copy if the server isn't running.

const express = require('express');
const descriptions = require('./descriptions.json');

const app = express();
const PORT = process.env.PORT || 4000;

// Very small in-memory cache: { [id]: { description, cachedAt } }
// In a real app you'd swap the "source" step (currently just reading
// descriptions.json) for something slower — a database call, an external
// API, an LLM request — and this cache layer would still make repeat
// requests instant without changing anything else.
const cache = new Map();

// CORS: allow the static HTML file (opened from anywhere) to call this API.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});

function getDescription(id) {
  if (cache.has(id)) {
    return { ...cache.get(id), cached: true };
  }
  const entry = descriptions[id];
  if (!entry) return null;
  const record = { title: entry.title, description: entry.description, cachedAt: Date.now() };
  cache.set(id, record);
  return { ...record, cached: false };
}

app.get('/api/description/:id', (req, res) => {
  const result = getDescription(req.params.id);
  if (!result) return res.status(404).json({ error: 'Unknown algorithm id' });

  const ageSeconds = Math.round((Date.now() - result.cachedAt) / 1000);
  res.json({
    id: req.params.id,
    title: result.title,
    description: result.description,
    cached: result.cached,
    ageSeconds,
  });
});

// Lists every cached entry — handy for checking what's warm.
app.get('/api/cache-status', (req, res) => {
  res.json({
    cachedIds: [...cache.keys()],
    totalAvailable: Object.keys(descriptions).length,
  });
});

app.listen(PORT, () => {
  console.log(`ALGO // SCOPE description cache running at http://localhost:${PORT}`);
});