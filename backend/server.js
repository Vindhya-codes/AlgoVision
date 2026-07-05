const express = require('express');
const path = require('path');
const descriptions = require('./descriptions.json');

const app = express();
const PORT = process.env.PORT || 4000;

// In-memory cache
const cache = new Map();

// CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

function getDescription(id) {
  if (cache.has(id)) {
    return { ...cache.get(id), cached: true };
  }

  const entry = descriptions[id];

  if (!entry) {
    return null;
  }

  const record = {
    title: entry.title,
    description: entry.description,
    cachedAt: Date.now()
  };

  cache.set(id, record);

  return {
    ...record,
    cached: false
  };
}

// Root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Algorithm description API
app.get('/api/description/:id', (req, res) => {
  const result = getDescription(req.params.id);

  if (!result) {
    return res.status(404).json({
      error: 'Unknown algorithm id'
    });
  }

  const ageSeconds = Math.round(
    (Date.now() - result.cachedAt) / 1000
  );

  res.json({
    id: req.params.id,
    title: result.title,
    description: result.description,
    cached: result.cached,
    ageSeconds
  });
});

// Cache status API
app.get('/api/cache-status', (req, res) => {
  res.json({
    cachedIds: [...cache.keys()],
    totalAvailable: Object.keys(descriptions).length
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});