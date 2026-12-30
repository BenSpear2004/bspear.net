# bspear.net

My portfolio, live at [bspear.net](https://bspear.net). Built with React, TypeScript and Vite, with Motion for animation.

## Try it

- **Command guard** (`/ai`): type a shell command and see if my coding agents would be allowed to run it. A smaller version of the guard in Central Command.
- **Table search** (`/ai`): keyword ranking (BM25), rank fusion and join lookup running in the browser. A port of the search I wrote for AQUA. The meaning ranking is sample data.
- **Project demos** (`/work`): recreations of Central Command, AQUA and my wall calendar, all with made-up data.
- **Data page** (`/data`): a query builder, a clean-up walkthrough and a coin-flip simulation.

## Run it

```bash
npm install
npm run dev
```

`npm test` runs the guard and search tests, `npm run lint` checks the code and `npm run build` writes the site to `dist/`.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data/` | Text, projects and work history |
| `src/lib/` | Command guard and table search, with tests |
| `src/components/ParticleField.tsx` | Hero particles: motion on the CPU, drawing in WebGL |
| `src/components/` | Demos and page sections |
| `deploy/` | Release script, nginx config and containers |

The site runs on a server at my house. nginx serves it behind a Cloudflare Tunnel, so no router ports are open. Each release gets its own folder, and going back is one command.
