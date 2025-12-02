## Global Streaming Trends

An interactive, Netflix‑style data storytelling experience built with Vite + React + TypeScript. Explore world viewership by country, time, and genre with a polished dark UI and smooth interactions.

### Features
- Landing page with bold typography and animated dark theme
- Dashboard with:
  - World map (D3) bubble overlay for country viewership
  - Time‑series chart (Chart.js) of hours watched
  - Genre breakdown (Chart.js) doughnut
  - Narrative insights that update with interactions
- Interactive controls: Year slider, Genre filter, Region filter
- TMDB API enrichment with graceful fallback to mock data
- Accessible semantics and high contrast Netflix‑like palette (#141414, red accents)

### Tech
- React 18, TypeScript, React Router
- Vite 5 with `vite-tsconfig-paths`
- D3 + TopoJSON (map), Chart.js + react-chartjs-2 (charts)

### Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: add TMDB API key for enrichment
   - Create `.env` in project root:
     ```
     VITE_TMDB_API_KEY=YOUR_TMDB_API_KEY
     ```
3. Run the app:
   ```bash
   npm run dev
   ```
   Open the browser at the URL printed by Vite (defaults to `http://localhost:5173`).

### Build
```bash
npm run build
npm run preview
```

### Notes
- The world map fetches a world TopoJSON file from a CDN; if unavailable, the app gracefully falls back to regional blocks. Country viewership is displayed using a bubble overlay for reliable, legible mapping.
- Mock data is deterministic per selected year to support consistent demos.


