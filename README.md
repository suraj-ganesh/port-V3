# Suraj Ganesh — Video Editor & Designer

Personal portfolio for Suraj Ganesh, a video editor and designer based in Jhapa, Nepal. Built with Next.js App Router, React 19, TypeScript, GSAP, Three.js, and Lucide.

The design is an editorial notebook: an off-white paper backdrop, red accents, handwritten annotations, a 3D character opening screen, stacked project folders, and a profile with capabilities and contact details.

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

- `pnpm dev` — start the Next.js dev server on port 3000
- `pnpm build` — production build (includes type checks)
- `pnpm start` — serve the production build
- `pnpm typecheck` — run `tsc --noEmit`

## Project structure

```
src/
  app/
    layout.tsx      # Metadata and global CSS
    page.tsx        # Route "/" rendering the portfolio
    globals.css     # Design tokens, layout, responsive styles
  components/
    Portfolio.tsx   # Page composition, reveal animations, modal state
    Navigation.tsx  # Sticky header, scroll spy, mobile menu
    HeroScene.tsx   # Three.js character stage
    ProjectStack.tsx# Tabbed video / graphics / websites folders
    ProjectModal.tsx# Accessible project preview dialog
    AboutAccordion.tsx
    CustomCursor.tsx
  data/
    content.ts      # Profile, projects, skills, category copy
public/
  media/
    posters/        # Project poster images
    web/            # Web project screenshots
  favicon.svg
  icon.png
  SurajGaneshResume.pdf
```

## Editing content

All copy and project data live in `src/data/content.ts`:

- `profile` — name, contact details, socials, intro
- `projects` — category (`video`, `graphics`, `websites`), cover, description, playback URL or live link
- `skills` — shown in the profile and details sections
- `categoryCopy` — folder titles, kickers, and notes

Project videos play from Cloudinary URLs so the repository stays small; posters and screenshots are local. To add a project, drop its cover into `public/media/` and add an entry to `projects`.

The hero character is rendered procedurally with Three.js, so no external model file is required.

## Deploy

The site is a static Next.js page and can be deployed to Vercel, Netlify, or any Node host:

```bash
pnpm build
pnpm start
```

Update the production domain in `src/app/layout.tsx` if it changes.
