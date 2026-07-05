# ALGO // SCOPE

A browser-based visualizer for data structures & algorithms — sorting, trees, graphs, pointer-based patterns, and classic algorithmic paradigms — rendered as live, step-by-step animations with a trace log, stats, and short explanatory notes for each algorithm.

No build step, no framework. Open the HTML file and it runs. An optional tiny Node/Express server adds server-side caching for the algorithm descriptions.

---

## What's included

| File | Purpose |
|---|---|
| `algo-scope-unified.html` | The visualizer itself. Single self-contained file — HTML, CSS, and JS. |
| `server.js` | Optional Express server that caches algorithm descriptions in memory. |
| `descriptions.json` | The short (4–5 line) description text for each algorithm, read by `server.js`. |
| `package.json` | Dependencies for the server (just `express`). |

---

## Quick start

**Just the visualizer, no server:**

Open `algo-scope-unified.html` in any modern browser. Everything works — the description panel falls back to a bundled copy of the same text when it can't reach the caching server.

**With the description cache server:**

```bash
npm install
node server.js
```

Then open `algo-scope-unified.html`. The app calls `http://localhost:4000/api/description/:id` and the notes panel will show `Served from server cache` (with an age in seconds) once an algorithm has been requested more than once.

---

## Features

- **One menu, four categories** — a Category dropdown filters the Algorithm dropdown:
  - **Sorting** — Bubble, Selection, Insertion, Merge, Quick
  - **Trees & Graphs** — Breadth-First Search, Depth-First Search, Binary Search Tree (insert + search)
  - **Linear & Pointer-Based Patterns** — Two Pointers (pair with target sum), Sliding Window (max subarray sum)
  - **Advanced Algorithmic Paradigms** — Dynamic Programming (Fibonacci), Backtracking (N-Queens)
- **Adaptive stage** — the visualization surface switches between bar charts, SVG graphs/trees, a DP table, or a chessboard grid depending on the selected algorithm.
- **Step controls** — Run, Pause/Resume, Reset, plus a speed slider.
- **Live stats** — two algorithm-specific counters (e.g. comparisons/swaps, nodes visited/edges used, attempts/backtracks) and an elapsed-time clock.
- **Trace log** — a scrolling, color-coded log of every comparison, swap, visit, insert, or backtrack as it happens.
- **Algorithm notes** — a short, plain-language description and a Big-O complexity table for whichever algorithm is selected.
- **Adjustable parameters per algorithm** — array size, start node, search target, window size, board size, etc. — rendered dynamically based on what the selected algorithm needs.

---

## How the caching works

`server.js` reads `descriptions.json` once per algorithm and stores the result in an in-memory `Map` along with a timestamp. The first request for a given algorithm is a cache miss (`cached: false`); every request after that is served directly from memory and the response reports how many seconds ago it was cached.

This is intentionally simple — the "source" step is just reading a JSON file — but the same cache layer would work unchanged if that source were swapped for something slower, like a database query, an external API call, or an LLM-generated summary. The frontend doesn't need to know the difference; it just calls `GET /api/description/:id`.

Two endpoints are exposed:
- `GET /api/description/:id` — returns `{ id, title, description, cached, ageSeconds }`
- `GET /api/cache-status` — returns which algorithm ids are currently warm in the cache

---

## Project structure (frontend)

The visualizer is organized as small self-contained modules, one per category, each exposing the same shape:

```js
{
  params(),   // which input fields this algorithm needs (array size, target, N, etc.)
  init(),     // builds the initial visualization + resets stats/legend/notes
  run()       // the async, step-by-step animated algorithm itself
}
```

A router (`moduleFor(id)`) maps the selected algorithm to its module, so the Run/Pause/Reset buttons and the stats/log panels stay generic and don't need to know which algorithm is active.

---

## Extending it

**Add a new algorithm to an existing category:**
1. Add its id to the category's `algos` list and a label in `ALGO_LABEL`.
2. Add a Big-O entry in `COMPLEXITY` and a short description in `FALLBACK_NOTES` (and `descriptions.json` for the server copy).
3. Implement `run()` (and `params()`/`init()` if it needs its own inputs) inside the matching module (`Sorting`, `GraphModule`, `BSTModule`, `LinearModule`, or `AdvancedModule`).

**Add a new category:**
1. Add an entry to `CATEGORIES`.
2. Build a new module following the same `{ params, init, run }` shape.
3. Register it in `moduleFor()`.

---

## Tech stack

- **Frontend:** vanilla HTML/CSS/JS (no framework, no build step), inline SVG for graphs/trees, native `fetch` for the description cache call.
- **Backend (optional):** Node.js + Express, in-memory `Map` cache.
- **Fonts:** IBM Plex Mono via Google Fonts CDN.

No external algorithm APIs are used — the descriptions are original short summaries written for this project, so the app works fully offline once the page and (optionally) the server are running locally.