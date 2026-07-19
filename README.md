# skornuta.dev

Personal portfolio of **Stas Kornuta** — embedded systems, 3D design, and code.
Live at [skornuta.dev](https://skornuta.dev).

## Stack

Zero-build static site. No frameworks, no bundlers, no dependencies.

- `index.html` — semantic markup, SEO/OpenGraph metadata, JSON-LD
- `styles.css` — "Signal Lab" design system (custom properties, mobile-first)
- `script.js` — interaction engine (vanilla JS, rAF-lerped motion)

## Deploy (GitHub Pages)

The site deploys as-is — push these files to the repository root:

```bash
git add index.html styles.css script.js favicon.svg icon-180.png \
        og-image.png site.webmanifest robots.txt sitemap.xml CNAME README.md
git commit -m "Redesign: Signal Lab"
git push
```

GitHub Pages serves the repo root; `CNAME` keeps the custom domain `skornuta.dev`.

## Design system

| Token | Value |
| --- | --- |
| Background | `#07090b` |
| Accent (signal green) | `#34f5a2` |
| Status amber | `#ffc24b` |
| Display font | Space Grotesk |
| Body font | Inter |
| Mono font | JetBrains Mono |

## Accessibility & performance

- WCAG AA contrast, semantic landmarks, skip link, keyboard-navigable menu (Esc / focus trap)
- Full `prefers-reduced-motion` support — all typing, parallax, and looping animations disable
- Pointer-driven effects (tilt, glow, magnetic buttons) only activate on `(pointer: fine)` devices
- All motion is transform/opacity-only and rAF-lerped for a locked 60 FPS
- Zero render-blocking dependencies beyond Google Fonts (`display=swap`)
