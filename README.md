# APM Technology Landscape 2026

A hosted interactive technology landscape for enterprise Application Portfolio Management.

## Deploy to Vercel (2 minutes)

### Option A — Vercel Dashboard (easiest, no CLI needed)
1. Go to vercel.com → New Project → "Deploy from a ZIP or folder"  
2. Drag and drop the `dist/` folder directly → instant deploy

### Option B — Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

### Option C — GitHub + Vercel Auto-Deploy
```bash
git init && git add . && git commit -m "APM Landscape v1"
# Push to GitHub, then connect repo in Vercel dashboard
# Every git push = auto-redeploy
```

## Local Development
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # build to dist/
```

## Project Structure
```
src/
  App.jsx         ← All data + all UI in one file (for easy iteration)
dist/             ← Built static site — drag this to Vercel
vercel.json       ← Vercel config (auto-detected)
```

## Updating Content
All data lives at the top of `src/App.jsx`:
- `CATEGORIES` — the 9 APM value chain categories
- `VENDORS` — 121 vendors with financial + profile data
- `CAPABILITIES` — 45 capabilities with vendor scores (0-100)

Edit → `npm run build` → redeploy `dist/`
