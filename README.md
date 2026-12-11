# Than Soe Aung — portfolio

[![Live portfolio](https://img.shields.io/badge/Live-Portfolio-f5b94a?labelColor=0a2a33)](https://thansoe-2506.github.io/ThanSoeTheAnalyst/)

Personal portfolio of Than Soe Aung, a data analyst in Yangon: SQL, Python, BI dashboards, KPI frameworks, reporting automation and geospatial analysis.

**Live site:** https://thansoe-2506.github.io/ThanSoeTheAnalyst/

## Structure

```
index.html            the whole site, one page
assets/css/main.css   styles
assets/js/hero.js     interactive dot-map in the hero (canvas, no dependencies)
assets/img/           case-study images (WebP)
files/                downloadable CV
archive/              the previous version of the site (HTML5 UP template), kept for reference
```

## Run locally

No build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

then open http://localhost:8000.

## Deployment

GitHub Pages serves the `main` branch from the repository root. `.nojekyll` tells Pages to skip Jekyll processing.

## Credits

Fonts: Bricolage Grotesque and Source Serif 4 (SIL Open Font License) via Google Fonts. The files in `archive/` are based on the Hyperspace template by [HTML5 UP](https://html5up.net) (CC BY 3.0).
