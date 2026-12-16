# Xiang Fang · Applied AI Portfolio

[Explore the live portfolio](https://queenie-xf.github.io/-Personal-Resume-Website/) · [English résumé](https://queenie-xf.github.io/-Personal-Resume-Website/resume-en.pdf) · [中文简历](https://queenie-xf.github.io/-Personal-Resume-Website/resume-zh.pdf)

I build AI tools that help people ask questions about data and make plans together. This bilingual portfolio brings two of those projects into the browser and uses a bouldering route to navigate my work.

## Ask Xiang

Open **Ask Xiang** or start from a project dialog. Try “Compare ChatDB and TrailMind”, then “Does TrailMind use live weather?” Each result links to a public repository at a specific revision.

The search covers only ChatDB and TrailMind. It matches bilingual keywords against [curated notes](site/src/features/ask/knowledge.ts). It keeps the project in scope for follow-ups. The notes cover selected implementations, not an exhaustive code index. To update a citation, review the source and change the [revision](site/src/features/ask/revisions.ts) and line range together.

The live site sends the current and previous question to a Cloudflare Worker for Qwen3.8 27B summaries of retrieved notes. Avoid personal information. If the model is unavailable, the notes and citations remain visible.

Visitors with WebGPU can opt into **Qwen3 0.6B** summaries via WebLLM. This loads the runtime and several hundred MB of model assets on demand. Inference runs on the visitor’s device. No API key is required. If loading fails, the source notes remain available. Check generated text against the citations.

## Try it

- **[ChatDB](https://queenie-xf.github.io/-Personal-Resume-Website/#chatdb)** — Open the project title and adjust the nightly budget. Watch the SQL condition, price chart and matching hotels change together.
- **[TrailMind](https://queenie-xf.github.io/-Personal-Resume-Website/#trailmind)** — Open the project title and change the hiking distance to explore the elevation profile and estimated hiking time.
- **Climbing navigation** — Select a mint hold to jump to a section, or scroll to follow the climber. Replay a move at a stop. On phones, the camera follows the climber and the next section is one tap away.

The demos run locally with illustrative data. The SQL is a preview, and the trail profile is generated for the demo. Neither requires an API key or a running model.

## How the wall works

The route planner uses A* to connect candidate body positions between fixed waypoints. Each section has a scroll range that gives the climber time to perform a move. The animation calculates joint positions from hand and foot targets, then renders the figure on a depth-buffered canvas over an SVG wall. The route also respects the browser’s reduced-motion preference.

## Run locally

Use Node.js 22 and npm.

```sh
git clone https://github.com/Queenie-Xf/-Personal-Resume-Website.git
cd ./-Personal-Resume-Website/site
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) or the URL printed by Vite.

## Where to make changes

| File | Responsibility |
| --- | --- |
| [src/content.ts](site/src/content.ts) | English and Chinese portfolio content, experience and contact links |
| [src/pages/Home.tsx](site/src/pages/Home.tsx) | Page layout, language selection, project dialogs and navigation |
| [src/features/projects/ProjectDemos.tsx](site/src/features/projects/ProjectDemos.tsx) | Interactive charts, sliders and example queries |
| [src/features/climbing/route.ts](site/src/features/climbing/route.ts) | Waypoints, hold shapes, route planning and contact positions |
| [src/features/climbing/Ascent.tsx](site/src/features/climbing/Ascent.tsx) | SVG wall, scroll tracking, mobile camera and replay controls |
| [src/features/climbing/Figure.tsx](site/src/features/climbing/Figure.tsx) | Move timing, limb positions and chalk effects |
| [src/features/climbing/Avatar.tsx](site/src/features/climbing/Avatar.tsx) | Canvas rendering, depth and lighting |
| [src/index.css](site/src/index.css) | Typography, responsive layout and visual styling |
| [public/](site/public/) | Downloadable résumé PDFs. Keep the existing filenames when replacing them. |

## Verify and deploy

Run these commands from `site/`.

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

Before publishing, check both languages, open both project dialogs, test the sliders and follow the route through Contact on a narrow screen.

A push to `main` triggers the [GitHub Pages workflow](.github/workflows/deploy.yml). It builds with `SITE_BASE_PATH=/-Personal-Resume-Website/` and publishes `site/dist/`. For a domain served from its root, leave `SITE_BASE_PATH` unset.

## Cloud deployment

From `site/`, run `npx wrangler login` and `npx wrangler deploy` on a Cloudflare Workers Free account. The configuration binds Workers AI and a per-IP rate limiter. No API key belongs in the browser. Set the GitHub Actions repository variable `VITE_ASK_ENDPOINT` to the deployed HTTPS URL ending in `/ask` and rerun Pages. The Worker accepts the portfolio origin and uses its own copy of the project notes. Redeploy it when notes change. The Pages workflow defaults to the deployed Ask Xiang endpoint. Override it when deploying a fork. Local builds without this variable use source search and optional local inference.
