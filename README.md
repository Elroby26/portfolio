# Portfolio — Ahmed Elroby

A 3D personal portfolio built with React Three Fiber. English and Arabic, with a full RTL layout.

**Live:** https://elroby26.github.io/portfolio/

## What is in here

- `src/scene/NameParticles.jsx` — the hero. Samples the name from a 2D canvas into ~30,000 points and morphs between the Latin and Arabic letterforms with a shader.
- `src/scene/StackSlabs.jsx` — the skills section as an exploded 3D stack of four layers.
- `src/scene/WorkObjects.jsx` — one 3D object per project; hovering or clicking selects the project.
- `src/scene/Extras.jsx` — dust, the glow, the globe and the contact ring.
- `src/content.js` — every string in both languages. Edit here first.
- `src/styles.css` — all layout and type.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173/portfolio/
```

## Build and deploy

```bash
npm run build          # outputs to dist/
rm -rf docs && cp -r dist docs
git add -A && git commit -m "update"
git push
```

GitHub Pages serves the `docs/` folder on `main`, so the built site is part of the same commit as the source. `vite.config.js` sets `base: '/portfolio/'` to match the repository name — if the repo is renamed, that has to change too.

## Notes

- The CV is deliberately not hosted here: it carries a phone number. The site offers it by email instead.
- Fonts are self-hosted through `@fontsource`, so the site makes no third-party requests.
