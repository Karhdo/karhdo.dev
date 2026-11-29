<h1 align="center">Karhdo's Coding Adventure</h1>
<p align="center"><i>My desire to practice my skills and share my acquired knowledge fuels my endeavors.</i></p>

<div align="center">
    <a href="https://github.com/Karhdo/karhdo.dev/stargazers"><img src="https://img.shields.io/github/stars/Karhdo/karhdo.dev" alt="Stars Badge"/></a>
    <a href="https://github.com/Karhdo/karhdo.dev/network/members"><img src="https://img.shields.io/github/forks/Karhdo/karhdo.dev" alt="Forks Badge"/></a>
    <a href="https://github.com/Karhdo/karhdo.dev/pulls"><img src="https://img.shields.io/github/issues-pr/Karhdo/karhdo.dev" alt="Pull Requests Badge"/></a>
    <a href="https://github.com/Karhdo/karhdo.dev/issues"><img src="https://img.shields.io/github/issues/Karhdo/karhdo.dev" alt="Issues Badge"/></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/Karhdo/karhdo.dev" alt="License Badge"/></a>
</div>
<br>
<p align="center"><b>v2</b> (Astro × Bun) runs on <a href="https://karhdo.dev">karhdo.dev</a> from <code>main</code> · <b>v1</b> (Next.js) stays on <a href="https://v1.karhdo.dev">v1.karhdo.dev</a> from the <a href="https://github.com/Karhdo/karhdo.dev/tree/v1"><code>v1</code></a> branch.</p>
<br>

<a href="https://karhdo.dev"><img src="public/static/images/projects/karhdo-blog.png" alt="Karhdo's Blog" /></a>

## Tech stack

[Astro 7](https://astro.build) + [Bun](https://bun.sh), TypeScript strict, Tailwind CSS v4 with Tokyonight Day / Night tokens, MDX with [Expressive Code](https://expressive-code.com), [Drizzle](https://orm.drizzle.team) on [Neon](https://neon.tech) Postgres, [Pagefind](https://pagefind.app) search, Satori OG images, [Biome](https://biomejs.dev), deployed on [Vercel](https://vercel.com) (Functions on Node 24). Interactivity is vanilla `<script>` modules; React 19 is used only for Giscus comments and the ⌘K palette.

## Features

- Bento homepage: typed bios, latest post, now playing (Last.fm), GitHub activity heatmap, blog stats, **Token burn** (Claude Code usage), stack marquee, projects.
- Blog with tags, RSS, ⌘K search, TOC scrollspy, code blocks with filename tabs, callouts, image zoom, views and reactions, Giscus comments and a newsletter.
- `/about` terminal card, `/career` as a `git log --graph`, site-wide snowfall, light/dark/system theme and view transitions.

## Quickstart

Requires Bun 1.3.14 and Node ≥ 22.12. Every env var is optional: without them each feature shows an empty state.

```bash
bun install                # also installs the lefthook pre-commit hook
cp .env.example .env.local
bun dev                    # http://localhost:4321 (plus dev-only /dev/* pages)
```

| Command                | What it does                                                 |
| ---------------------- | ------------------------------------------------------------ |
| `bun test`             | Unit tests (`*.test.ts` next to the code)                    |
| `bun run check`        | `astro check` + `biome check .` (`bun run check:fix` to fix) |
| `bun run lint:palette` | Fails on colour literals outside the Tokyonight token files  |
| `bun run build`        | Production build into `.vercel/output`                       |
| `bun run cv:build`     | `cv/resume.tex` → `public/static/resume.pdf`                 |

### Previewing a build

`@astrojs/vercel` doesn't support `astro preview`. Serve `.vercel/output/static` with a static server, use `bunx vercel dev`, or deploy a preview. On-demand routes (`/api/*`, `/projects`, `/newsletter`) need `bun dev`.

## Project structure

```text
├── astro.config.mjs   # adapter, integrations, markdown pipeline, astro:env schema
├── cv/                # resume source
├── public/static/     # images, favicons, resume.pdf, Twemoji SVGs
├── scripts/           # build info, palette lint, token-burn setup
└── src/
    ├── pages/         # routes (api/*, projects, newsletter are on-demand; the rest is prerendered)
    ├── components/    # grouped by feature
    ├── content/       # blog and author MDX
    ├── config/        # site data, navigation, projects, experiences
    ├── lib/           # pure, tested logic + thin services (db, stats, github, lastfm, token-burn, og)
    └── styles/        # theme.css (the only colour tokens), global, prose, animations
```

## Environment variables

Declared in the `astro:env` schema in `astro.config.mjs`; see [`.env.example`](.env.example). The v1 names are kept so Vercel needs no renames.

| Variable                            | Used for                                                     |
| ----------------------------------- | ------------------------------------------------------------ |
| `POSTGRES_URL`                      | Views, reactions, blog stats (Neon `-pooler` host)           |
| `GITHUB_API_TOKEN`                  | `/projects`, GitHub cards, footer stars                      |
| `LASTFM_API_KEY`, `LASTFM_USERNAME` | Now playing                                                  |
| `BUTTONDOWN_API_KEY`                | Newsletter (read at build too: adding it needs a redeploy)   |
| `TOKEN_BURN_INGEST_KEY`             | Token burn ingest (Production only)                          |
| `NEXT_PUBLIC_GISCUS_*`              | Giscus comments (repo, repository ID, category, category ID) |
| `UMAMI_WEBSITE_ID`                  | Umami analytics                                              |

### Token burn

Claude Code's OpenTelemetry export sends token and cost metrics to `POST /api/otel/v1/metrics`, stored per day and model in `token_burn_daily`. On each machine, run:

```bash
curl -fsSL https://raw.githubusercontent.com/Karhdo/karhdo.dev/main/scripts/setup-token-burn-telemetry.sh | bash
```

It asks for `TOKEN_BURN_INGEST_KEY` and merges the `CLAUDE_CODE_ENABLE_TELEMETRY` and `OTEL_*` settings (endpoint, `Authorization=Bearer <key>` header, delta temporality) into `~/.claude/settings.json`.

### Now playing

Spotify's Web API needs Premium, so the card reads Last.fm instead: connect **Spotify Scrobbling** in Last.fm settings (reconnect every 180 days), create an [API account](https://www.last.fm/api/account/create), then set `LASTFM_API_KEY` and `LASTFM_USERNAME`.

## Deployment

- **v2**: Vercel project `karhdo-blog`, deployed on every push (`main` → production). Keep "Automatically expose System Environment Variables" on (the footer reads `VERCEL_GIT_*`).
- **v1**: project `karhdo-blog-v1`, deployed by hand from a `v1` checkout: `vercel link --project karhdo-blog-v1 && vercel deploy --prod`.

## Credits

- Design and code patterns from [Leo Huynh](https://github.com/hta218)'s [leohuynh.dev](https://github.com/hta218/leohuynh.dev) and Timothy Lin's Tailwind Next.js Starter Blog.
- [Tokyonight](https://github.com/folke/tokyonight.nvim) colours, [Twemoji](https://github.com/jdecked/twemoji), [simple-icons](https://simpleicons.org), [Lucide](https://lucide.dev), Outfit and JetBrains Mono fonts.
- Full notices in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[MIT](LICENSE) © Do Trong Khanh (Karhdo). If this project helped you, a ⭐ is appreciated.
