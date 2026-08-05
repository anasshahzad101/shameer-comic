# Mivon-Style Reference

A self-contained, **fully-commented reference** of the "Mivon" creative-agency look
(dark, big-type, motion-heavy) — built to hand to a designer/AI as a blueprint for
a redesign. It shows **how each section is made** and, especially, **how the scroll
effects, motions and animations work**.

> This is an **original reconstruction of the style & techniques**, not a copy of
> the paid ThemeForest theme's source. See `REFERENCE.md` → *Getting the real theme
> files* if you also want the literal original.

## Run it
Everything (GSAP, ScrollTrigger, Lenis, Swiper) is vendored locally, so it works
offline. From the repo root:
```bash
python3 -m http.server 8000
# open http://localhost:8000/mivon-reference/
```
(Opening `index.html` directly via `file://` also works.)

## What's inside
| File | Purpose |
|------|---------|
| **`REFERENCE.md`** | The deep explanation — design system + a catalog of every animation (trigger, easing, code, how to tune). **Start here.** |
| `index.html` | Markup for every section, annotated, with the `data-*` hooks the JS reads. |
| `css/style.css` | Design tokens + all component styles, commented section by section. |
| `js/app.js` | The motion controller — one commented module (A–O) per effect. |
| `vendor/` | Local GSAP / ScrollTrigger / Lenis / Swiper builds (+ `VENDOR.md`). |

## The effects, at a glance
Smooth inertia scroll (Lenis) · line-mask heading reveals · preloader counter +
curtain · custom cursor · direction-aware header · clip-path menu · velocity-reactive
marquee · parallax layers · word-by-word text reveal · hover-reveal service previews ·
**pinned horizontal-scroll gallery** with inner parallax · count-up stats · Swiper
testimonials · magnetic button · smooth anchor scrolling. Respects
`prefers-reduced-motion` and degrades gracefully on touch / no-JS.

## Make it yours
Change the `:root` tokens in `css/style.css` (colour, fonts, spacing, easing) to
re-theme everything. The `data-*` attributes are the API — add them to your own
markup and the same JS animates it. Details in `REFERENCE.md` → *Using this as a
redesign reference*.
