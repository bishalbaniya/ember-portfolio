# STRIKE.

Sam Strange’s interactive developer portfolio. The matchbox is a procedural Three.js scene with a movable tray, 20 instanced wooden matches and four individually animated matches. Its sleeve and printed details are generated locally with Canvas. The animated flame and cutout use GLSL.

## WordPress and VPS deployment

See [DEPLOY.md](DEPLOY.md) for the Docker Compose installer, WordPress screens, HTTPS and backups. The Docker build uses the WordPress API. The local setup below works independently.

## Local development

Install Bun, then run these commands from the project root.

```sh
bun install
bun run dev
```

Open the local URL printed by Vite. Click the box, drag the tray to the left or swipe left. Choose a colored match or its corresponding button. To close the drawer, click the sleeve, swipe right or use the close button. Fresh box and the STRIKE logo clear visited matches and close the box. Back to box preserves the charred heads. Sound starts enabled on the first interaction and remembers your mute preference.

Tab through the controls and press Enter or Space to activate a button. The Menu dialog offers direct links and a persistent setting to skip cinematic transitions. Escape dismisses the dialog. The operating system’s reduced-motion setting also bypasses the strike. Browsers without WebGL 2 get a flat illustrated box with the same destinations.

## Edit the standalone fallback

Edit `src/data/portfolio.ts`. The exported types describe the available fields.

- **Identity** — `name` and `role` appear on the sleeve and pages. `tagline` appears on the studio surface and the business card. Update the static metadata in `index.html` if you change the identity.
- **About** — supply the introduction, background, interests, philosophy, personal notes, skill names and optional portrait.
- **Projects** — replace the clearly marked sample, remove `sample: true` and populate all eight study entries. Duplicate the object for each additional project. Set `cover` to a real image or omit it to keep the abstract print. The optional `live` and `github` URLs enable outbound links.
- **Experience** — add entries to `timeline` in the order you want them displayed. Use the specified kind, organization, role, period, responsibilities and verified achievements. Empty arrays are valid.
- **Contact** — set `email` to a bare address to enable mail and copy actions. Supply profile URLs, social links, availability and a résumé URL as applicable. Copy uses the browser Clipboard API on localhost or HTTPS. The site has no submission backend.

Put local assets in `public/` and use paths starting with a slash, such as `/resume.pdf`. Use full HTTPS URLs for external links. No analytics, remote fonts, API keys or paid services are required.

## Build and verify

```sh
bun run build
bun run preview
```

For a standalone deployment without WordPress, serve the contents of `dist/` at the site root. Configure the host to serve `index.html` for application routes, including `/about`, `/projects`, `/experience` and `/contact`. The included `public/_redirects` supplies this rewrite for hosts that support that format.

Run `bun run test` with Google Chrome installed. The test builds the app, starts a temporary local preview, checks the main navigation paths, history, visited state, case-study expansion, reduced motion, skip preference, WebGL fallback, touch gestures and responsive layouts, and writes captures to `test-results/`. The tests use Playwright with isolated Chrome sessions.

## Implementation

- `src/state.ts` and `src/controls.ts` manage the Zustand state, GSAP timelines, hit testing, and local preferences. `src/audio.ts` schedules local sound recordings with Web Audio.
- `src/scene/` contains the model, printed textures, camera choreography, lighting and GLSL effects. The renderer uses demand-based frames and loads only when the box is needed.
- `src/Home.tsx` provides the pointer interactions, keyboard controls and 2D fallback.
- `src/App.tsx` coordinates browser routes, the menu, focus and page transitions.
- `src/pages/` contains the editorial pages, case-study animations and page styles.
