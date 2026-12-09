# Suraj Ganesh — Video Editor & Motion Designer

Personal portfolio for Suraj Ganesh, a video editor and designer based in Jhapa, Nepal. Built with Next.js App Router, React 19, TypeScript, GSAP, and Lucide.

The site is a cinematic, editorial portfolio: a type-led hero, a filterable body of work (video, graphics, web), a profile with capabilities and tools, an experience and education timeline, and direct contact links.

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
    layout.tsx     # Fonts, metadata, global CSS
    page.tsx       # Route "/" rendering the portfolio
    globals.css    # Design tokens, layout, responsive styles
  components/
    Portfolio.tsx  # Page composition, scroll reveals, modal state
    Navigation.tsx # Sticky header, scroll spy, mobile menu
    Hero.tsx       # Hero + showreel entry point
    Work.tsx       # Filterable project grid
    About.tsx      # Portrait, summary, capabilities, tools
    Experience.tsx # Experience and education timeline
    Contact.tsx    # Email, phone, socials, CV download
    ProjectModal.tsx
  data/
    content.ts     # Profile, projects, skills, experience, education
public/
  media/
    posters/       # Project poster images (local)
    web/           # Web project screenshots
    profile.jpg    # Portrait
  SurajGaneshResume.pdf
```

## Editing content

All copy and project data live in `src/data/content.ts`:

- `profile` — name, role, location, contact details, socials, CV path
- `projects` — category (`video`, `graphics`, `web`), cover, description, playback URL or live link
- `skills`, `tools` — shown in the profile section
- `experience`, `education` — timeline content
- `categoryCopy` — index, label, and note for each work filter

Project videos are played from Cloudinary URLs so the repository stays small; posters and screenshots are local. To add a project, drop its cover into `public/media/` and add an entry to `projects`.

## Deploy

The site is a static Next.js page and can be deployed to Vercel, Netlify, or any Node host:

```bash
pnpm build
pnpm start
```

Set the production domain in `src/app/layout.tsx` (`metadataBase`, Open Graph URL) when it changes.
