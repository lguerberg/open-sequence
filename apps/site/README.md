# opensequence.dev

The landing page and its design system. Next.js (app router), Tailwind v4, shadcn/ui, Schibsted
Grotesk and IBM Plex Mono (self-hosted by `next/font`), code highlighted at build time with shiki. Static
export: `next build` writes `out/`. The docs are a separate deployment at `docs.opensequence.dev`
(`packages/docs`); every outbound link goes through `lib/links.ts`.

```bash
pnpm --filter @opensequence/site dev     # http://localhost:4321, the landing at /, the design system at /design
pnpm --filter @opensequence/site build   # out/
```

## Design system

Tokens and the type scale live in `app/globals.css`; the page at `/design` (noindex) shows every
token and component. Rules:

- **Few words.** The landing is the hero, the price, three setup steps, one table, the questions and
  a closing band. A section that needs a paragraph to explain itself does not belong on it; the
  blog and the docs hold the long form.
- **White and navy, one celeste.** The logo's celeste is the only colour: links, the primary button,
  the closing band and tool names in the terminal. Corners by role: `rounded-panel` for what holds
  product, `rounded-control` for controls, lists and tables square. Glyphs are our own
  (`components/ds/glyphs.tsx`), no icon library.
- **Two faces.** Schibsted Grotesk with tight tracking for headings and copy; IBM Plex Mono only for
  what is typed: commands, prompts and the terminal. Use `.t-display`, `.t-sub`, `.t-h2`, `.t-h3`,
  `.t-lead`, `.t-body`; nothing in between.
- **One theme.** There is no dark theme: components read the `:root` tokens.
- **Motion that says something.** The hero figure (`components/site/sequence-figure.tsx`) plays one
  agent session as a diagram: the list, the sequence, the enrollment, the replies. It loops, stops
  off screen and has a pause button. Below it, headings and rows arrive once as they scroll in
  (`data-reveal`, `data-delay`), and rules draw from the left (`data-reveal="rule"`). Moving between
  the landing and the blog uses a view transition. Nothing else moves.
- **Works without JavaScript.** Tabs are a radio group driven by `:has()` and the FAQ is native
  `<details>`. Three small inline scripts (`lib/scripts.ts`) handle the copy buttons and the motion;
  nothing depends on the framework runtime. Motion is only switched on by the `motion` class on
  `<html>`, which is not set under `prefers-reduced-motion`; without it every element is in its
  finished state and the hero shows the whole list of calls.

Primitives: `components/ds/` (frame, marks, code card, tabs, accordion, controls, brand).
Sections: `components/site/`, one file each. The table and the questions: `lib/content.ts`.

## Previews

`node scripts/preview.mjs out index.html <target.html> [--document]` turns a built page into one
self-contained file (CSS and fonts inlined, framework runtime removed) for preview hosts that
cannot serve `/_next/`. `--document` writes a full HTML document for local QA.

## Deploying on Vercel

Create the project with **Root Directory** `apps/site` (or `apps/opensequence/apps/site` while it
lives inside the host repository). `vercel.json` installs from the pnpm workspace root, builds,
serves `out/`, and sends the HSTS header `.dev` domains require. Add `opensequence.dev` as the
domain; previews come per pull request.
