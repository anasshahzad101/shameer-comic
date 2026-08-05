# Vendored libraries

These are unmodified distribution builds, installed from npm and copied here so the
reference runs fully offline (and inside sandboxed previews that block external CDNs).

| File | Package | Version | License | Global exposed |
|------|---------|---------|---------|----------------|
| `gsap.min.js` | [gsap](https://www.npmjs.com/package/gsap) | 3.15.0 | GSAP Standard "No Charge" | `window.gsap` |
| `ScrollTrigger.min.js` | gsap (plugin) | 3.15.0 | GSAP Standard "No Charge" | `window.ScrollTrigger` |
| `lenis.min.js` | [lenis](https://www.npmjs.com/package/lenis) | 1.3.26 | MIT | `window.Lenis` |
| `lenis.css` | lenis | 1.3.26 | MIT | — |
| `swiper-bundle.min.js` | [swiper](https://www.npmjs.com/package/swiper) | 14.0.7 | MIT | `window.Swiper` |
| `swiper-bundle.min.css` | swiper | 14.0.7 | MIT | — |

To upgrade: `npm i gsap lenis swiper` then copy the same files from `node_modules/`.
