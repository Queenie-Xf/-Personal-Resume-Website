# Xiang Fang · Applied AI Portfolio

[Explore the live portfolio](https://queenie-xf.github.io/resume/) · [English résumé](https://queenie-xf.github.io/resume/resume-en.pdf) · [中文简历](https://queenie-xf.github.io/resume/resume-zh.pdf)

I build AI tools that help people ask questions about data and make plans together. This bilingual portfolio brings two of those projects into the browser and uses a bouldering route to navigate my work.

## Try it

- **[ChatDB](https://queenie-xf.github.io/resume/#chatdb)** — Open the project title and adjust the nightly budget. Watch the SQL condition, price chart and matching hotels change together.
- **[TrailMind](https://queenie-xf.github.io/resume/#trailmind)** — Open the project title and change the hiking distance to explore the elevation profile and estimated hiking time.
- **Climbing navigation** — Select a mint hold to jump to a section, or scroll to follow the climber. Replay a move at a stop. On phones, the camera follows the climber and the next section is one tap away.

The demos run locally with illustrative data. The SQL is a preview, and the trail profile is generated for the demo. Neither requires an API key or a running model.

## How the wall works

The route planner uses A* to connect candidate body positions between fixed waypoints. Each section has a scroll range that gives the climber time to perform a move. The animation calculates joint positions from hand and foot targets, then renders the figure on a depth-buffered canvas over an SVG wall. The route also respects the browser’s reduced-motion preference.

## Run locally

Use Node.js 22 and npm.

```sh
git clone https://github.com/Queenie-Xf/resume.git
cd resume
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) or the URL printed by Vite.

## Where to make changes

| File | Responsibility |
| --- | --- |
| [src/content.ts](src/content.ts) | English and Chinese portfolio content, experience and contact links |
| [src/pages/Home.tsx](src/pages/Home.tsx) | Page layout, language selection, project dialogs and navigation |
| [src/features/projects/ProjectDemos.tsx](src/features/projects/ProjectDemos.tsx) | Interactive charts, sliders and example queries |
| [src/features/climbing/route.ts](src/features/climbing/route.ts) | Waypoints, hold shapes, route planning and contact positions |
| [src/features/climbing/Ascent.tsx](src/features/climbing/Ascent.tsx) | SVG wall, scroll tracking, mobile camera and replay controls |
| [src/features/climbing/Figure.tsx](src/features/climbing/Figure.tsx) | Move timing, limb positions and chalk effects |
| [src/features/climbing/Avatar.tsx](src/features/climbing/Avatar.tsx) | Canvas rendering, depth and lighting |
| [src/index.css](src/index.css) | Typography, responsive layout and visual styling |
| [public/](public/) | Downloadable résumé PDFs. Keep the existing filenames when replacing them. |

## Verify and deploy

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

Before publishing, check both languages, open both project dialogs, test the sliders and follow the route through Contact on a narrow screen.

A push to `main` triggers the [GitHub Pages workflow](.github/workflows/deploy.yml). It builds with `SITE_BASE_PATH=/resume/` and publishes `dist/`. For a domain served from its root, leave `SITE_BASE_PATH` unset.
