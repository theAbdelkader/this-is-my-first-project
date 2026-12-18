# Nebula — Reimagined

A cinematic, responsive redesign of Ahmed Abdelkader's first HTML/CSS project: a concept library for space photography, motion footage and creative visuals.

The redesign keeps the original **Nebula** identity, the original logo mark, the original media theme, the supplied cinematic video and the four membership price points. The source project remains untouched.

## Quick start

1. Extract the ZIP.
2. Open `index.html` in a modern browser (Chrome, Edge, Firefox or Safari).

There is no build step, package installation, account or API key. All assets and fonts are local. For consistent local-storage behavior, and to simulate a hosted site, use VS Code's Live Server or the following commands from the project directory:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`. On Windows, `py -m http.server 8000` is an alternative. The site also works on static hosting such as GitHub Pages. If you publish it, use the directory containing `index.html` as the site's root and verify media permissions before making the files public.

## Features

- Cinematic dark design, blue/violet Nebula identity and responsive layouts.
- Sticky section navigation, mobile menu and active-section indicators.
- Eight gallery assets: seven still images and one 15-second video.
- Instant search, media/category filters, expandable gallery and saved-visual filtering.
- Full media previews, native video controls, Escape to close and keyboard-arrow browsing.
- Favorites saved locally in the browser.
- Four illustrative plans, with monthly/yearly example pricing and a 20% yearly discount.
- A local project brief and plan-interest form with restoration and text export.
- Newsletter interest demo, data-clearing control, accessible labels and reduced-motion support.
- Optimized WebP images, lazy loading, locally hosted typefaces and page metadata.

## Project structure

```
Nebula-Reimagined/
├── index.html              # Page structure and semantic sections
├── css/
│   ├── main.css            # Design system, layout, responsiveness and animations
│   └── icons.css           # Original Font Awesome Free styles
├── js/
│   └── app.js              # Media catalog and interactions
├── assets/
│   ├── images/             # Optimized originals, thumbnails and logo
│   ├── video/              # Original short space film
│   └── fonts/              # Local DM Sans and Space Grotesk fonts + licenses
├── webfonts/               # Local Font Awesome font files
├── tests/
│   ├── validate.py          # Check links, media paths and markup references
│   └── logic.test.js        # Dependency-free mocked-DOM logic tests
├── MEDIA-NOTES.md          # Original media mapping and rights information
└── README.md
```

## Extend the project

- **Colors, typography and spacing:** edit the CSS custom properties near the start of `css/main.css`.
- **Add media:** create an optimized image and a thumbnail in `assets/images/`, then add its metadata to the `media` array in `js/app.js`. Use an ID that matches the filename, e.g. `new-world.webp` and `new-world-thumb.webp`. For additional videos, extend the video player to use a per-item source.
- **Sections and copy:** edit `index.html`.
- **Plan prices:** edit the `data-price`, `data-bill` and `data-plan-price` values consistently in the plan markup.
- **Go live with real accounts or payments:** integrate authenticated backend services, real consent-aware subscription/email flows, a verified media licensing/catalog system and payment provider integration. Do not use the current demo forms as a production system.

## Validation

Run these commands from the project directory (Python and Node.js are needed only for the developer tests):

```bash
python tests/validate.py
node --check js/app.js
node tests/logic.test.js
```

Static asset/reference validation, JavaScript syntax validation and mocked-DOM logic tests passed. The original local-browser visual preview was blocked by the execution environment; a real desktop and mobile browser smoke test is still recommended before publishing.

## Important notes

This is a frontend concept, not a commercial stock platform. Pricing benefits are illustrative; no paid membership, commercial license, email delivery, authentication or server database is implemented. Local state stays in the current browser. The Media & usage notes dialog contains a control to remove the demo's saved data. Browser restrictions may make local storage unavailable under `file://`; serve the site over localhost or static hosting in that case.

Original media and logo provenance is not established beyond the files supplied with the original project. Confirm their licenses before public redistribution or commercial use. See `MEDIA-NOTES.md`.

Original concept and branding: Ahmed Abdelkader. Redesigned using HTML, CSS and vanilla JavaScript.
