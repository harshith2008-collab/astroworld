# AstroWorld — Milestone 1

A responsive React + Vite foundation for AstroWorld, an interactive astronomy exploration website.

## Included in this milestone

- Dark, space-inspired landing page.
- Animated canvas starfield with subtle pointer parallax.
- Interactive constellation navigation with five clickable destinations.
- Responsive desktop and mobile navigation.
- Destination placeholder pages so every star and primary section link has a working route.
- Research-source links to NASA, ISRO, ESA and NASA Images.
- Reduced-motion support and basic document metadata.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

1. Extract the project folder.
2. Open the `AstroWorld` folder in VS Code.
3. Open the integrated terminal (**Terminal → New Terminal**).
4. Install the dependencies:

   ```bash
   npm install
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL printed in the terminal (normally `http://localhost:5173`).

## Create a production build

```bash
npm run build
npm run preview
```

The production-ready website files will be written to `dist/`.

## Project routes

- `/` — Home and constellation navigator
- `/solar-system` — Solar System Explorer (next phase)
- `/deep-space` — Deep Space (next phase)
- `/missions` — Space Missions (next phase)
- `/observatory` — Observatory (next phase)
- `/gallery` — Space Gallery (next phase)

## Notes

- The constellation illustration is an interface/navigation motif, not a real astronomical star chart.
- This milestone does not yet include scientific data panels, actual 3D planetary models or API integrations. Those are planned for subsequent phases.
- Starfield motion respects the device's `prefers-reduced-motion` setting.
- The Google Fonts import is optional; system fallbacks will be used if the font service is unavailable.
