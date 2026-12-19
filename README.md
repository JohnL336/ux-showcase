# UX / UI practice portfolio

A UX / UI practice portfolio: clickable prototypes built with React, Vite and MUI (Material UI). All the people, companies and data in them are invented.

## Open it online

**<https://johnl336.github.io/ux-showcase/>**

The start page shows all 16 pieces. Each one has a prototype and a brief page with the scenario, the task, the deliverable and short instructions. The pages fit both desktop and phone screens.

## Run on your computer

```
npm install
npm run dev
```

Then open <http://localhost:5173/>.

## Where things are

| Folder | What it holds |
|---|---|
| `pages/` | One folder per prototype |
| `src/home/` | The start page and brief pages |
| `public/previews/` | The pictures on the start page (remade with `scripts/update-previews.ps1`) |

## How it is put online

Every upload to the `main` branch builds the site and publishes it with GitHub Pages (see `.github/workflows/deploy.yml`).
