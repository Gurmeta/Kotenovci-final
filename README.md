# Kotenovtsi - a website for my village

[![CI](https://github.com/Gurmeta/Kotenovci-final/actions/workflows/ci.yml/badge.svg)](https://github.com/Gurmeta/Kotenovci-final/actions/workflows/ci.yml)
[![Deploy](https://github.com/Gurmeta/Kotenovci-final/actions/workflows/deploy.yml/badge.svg)](https://github.com/Gurmeta/Kotenovci-final/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Live site: <https://gurmeta.github.io/Kotenovci-final/>**

Hi! I'm Georgi Stefanov, and this is a website about **Kotenovtsi** (Котеновци),
a small village in Berkovitsa municipality, Montana Province, Bulgaria. It sits
at the foot of the Balkan Mountains (Stara Planina), next to the Zlatitsa
river, and I think it deserves a proper place on the internet. I built this
site to gather the village's history, landmarks and spirit in one place and
present them in a modern, pleasant way.

## Features

- **Scroll-driven zoom intro.** As you scroll, the view "flies" from a map of
  Bulgaria down to Kotenovtsi, drawn on a canvas from satellite tiles
  (see [Design decisions](#design-decisions)).
- **About the village.** History, the origin of the name (from the Old
  Bulgarian *kutam*, "to hide"), local areas and traditions.
- **Landmarks.** The Thracian sanctuary and fortress, the Church of the
  Ascension of Christ (1863), the Zlatitsa river and more.
- **Gallery.** Filterable pictures with a full-screen viewer. The current ones
  are illustrations, clearly labelled, until real photos replace them.
- **Contacts.** A layered interactive map (`public/map/`) with four Esri and
  OpenTopoMap basemaps, a poster that opens in a pop-up, and toggleable
  layers for trails, points of interest, protected areas, the Zlatitsa
  river, peaks, springs and the Thracian sanctuary. The map is loaded only
  when the visitor activates it. Plus useful links.
- **Four languages.** Bulgarian, English, Hebrew and Italian, with a flag
  switcher in the header and footer. Hebrew flips the whole layout to
  right-to-left. The language is detected from the browser on the first visit
  and remembered afterwards.
- **Accessibility.** Keyboard-reachable navigation that stays visible while it
  has focus, Esc closes the mobile menu, and `prefers-reduced-motion` is
  respected (animations are disabled and the background video is paused).
- **SEO basics.** Per-language `<title>` and description, Open Graph tags,
  canonical URL, `robots.txt` and `sitemap.xml`.
- **Quick facts.** 98 residents, 343 m elevation, 26 km from Berkovitsa and
  107 km from Sofia.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework & build | [React](https://react.dev/) 19, [Vite](https://vite.dev/) 8 |
| Routing | [React Router](https://reactrouter.com/) 7 |
| Animation | [Framer Motion](https://motion.dev/) |
| Icons | [Lucide](https://lucide.dev/) |
| Maps | [Leaflet](https://leafletjs.com/) (standalone page in `public/map/`), Esri and OpenTopoMap basemaps |
| Internationalisation | [i18next](https://www.i18next.com/) / react-i18next, [flag-icons](https://flagicons.lipis.dev/) |
| Linting | [oxlint](https://oxc.rs/docs/guide/usage/linter) |
| Tests | [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/), happy-dom |
| Hosting & CI/CD | GitHub Pages, GitHub Actions, Dependabot |

## Getting started

You need [Node.js](https://nodejs.org/) 22.12 or newer (the `engines` field in
`package.json` lists the supported versions).

```bash
git clone https://github.com/Gurmeta/Kotenovci-final.git
cd Kotenovci-final
npm ci
npm run dev
```

Open the address Vite prints (usually <http://localhost:5173>).

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |
| `npm run test` | Run the test suite once |
| `npm run test:watch` | Run the test suite in watch mode |

## Project structure

```text
.
├── .github/
│   ├── workflows/
│   │   ├── ci.yml              # lint + test + build on pull requests and branches
│   │   └── deploy.yml          # build + publish to GitHub Pages on push to main
│   └── dependabot.yml          # weekly dependency updates
├── public/
│   ├── map/                    # standalone Leaflet map page (index.html, data.json)
│   ├── video/                  # background video and poster images
│   ├── 404.html                # SPA deep-link redirect for GitHub Pages
│   ├── robots.txt
│   └── sitemap.xml
└── src/
    ├── components/             # Navbar, Footer, LanguageSwitcher, Reveal,
    │                           # ScrollZoomVideo, BackgroundVideo, InteractiveMap,
    │                           # ErrorBoundary
    ├── hooks/                  # useVillageInfo, useSmartHeader
    ├── pages/                  # Home, AboutVillage, Attractions, Gallery, Contacts
    ├── data/
    │   ├── village.js          # coordinates and facts, in one place
    │   └── gallery.js          # gallery images and categories
    └── i18n/
        ├── index.js            # i18next setup, exports LANGUAGES / setLanguage
        ├── languages.js        # language list with lazy-loaded flag SVGs
        ├── config.js           # storage key and default language
        ├── getInitialLanguage.js   # detection from storage / browser
        └── locales/            # bg.json, en.json, he.json, it.json
```

## Content and translations

All visible text lives in `src/i18n/locales/*.json`. When you change or add a
key, update **all four** files so the languages stay in sync.

**Adding a language:** create `locales/<code>.json`, add it to the resources in
`src/i18n/index.js`, list it in `src/i18n/languages.js` (code, label, flag, text
direction, Open Graph locale) and add its code and direction to the early script
in `index.html`. A test fails if that script and `languages.js` differ.

**Replacing a gallery picture:**

1. Put an optimised file (WebP, about 1600 px wide) in `src/assets/images/`.
2. Import it in `src/data/gallery.js` for the matching entry (the order follows
   `gallery.photos` in the locale files).
3. Once every picture is a real photo, remove the "illustration" labels
   (`gallery.illustration*` keys) from the pages and locale files.

## Deployment

The site is published to **GitHub Pages** by GitHub Actions
(`.github/workflows/deploy.yml`) on every push to `main`.

One-time setup after the first push:

1. In the repository go to **Settings → Pages → Source** and choose
   **GitHub Actions**.
2. Wait for the workflow in the **Actions** tab to finish. The site URL is
   shown in the `deploy` step and in Settings → Pages.

Vite's `base` path (`/<repository-name>/`) is injected by the workflow from the
repository name through the `BASE_PATH` environment variable, so renaming the
repository does not break the site. Locally it defaults to `/`.

Because GitHub Pages has no server-side routing, `public/404.html` redirects
deep links (for example `/kontakti`) to `index.html`, where the router takes
over.

Pull requests and non-`main` branches run `.github/workflows/ci.yml`, which
executes `npm ci`, `npm run lint`, `npm run test` and `npm run build`.

### Hosting somewhere else

Any static host works. Build with `npm run build`, publish the `dist/` folder
and, if the site is served from a sub-path, set `BASE_PATH` (for example
`BASE_PATH=/my-path/ npm run build`). Remember to update the canonical URL,
Open Graph URLs and `sitemap.xml`/`robots.txt` if the address changes.

## Design decisions

- **The zoom intro is drawn on a canvas.** Esri satellite tiles are cached and
  redrawn as the page scrolls, with a still image shown until they arrive.
  With reduced motion the final view is shown directly.
- **Content in data files.** Village facts and coordinates live in
  `src/data/village.js`, and all text lives in the locale files, so nothing is
  hard-coded in components.

## Ideas for the future

- Real photos from the village in the gallery
- More historical material and stories from local people
- A page about village events and holidays

If you have ideas, photos or memories of Kotenovtsi, I'd love to include them.
Feel free to open an issue. The village is small, but its history is big.

## Credits

- Satellite imagery © Esri, Maxar, Earthstar Geographics
- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Flags from [flag-icons](https://github.com/lipis/flag-icons)
- Village facts from the Bulgarian National Statistical Institute (NSI) and
  Wikipedia

## License

Released under the [MIT License](LICENSE) — © 2026 Georgi Stefanov.
