# Mivon-Style Reference — how the design & motion are built

A complete, annotated **reference** of the "Mivon" creative-agency look — the
dark, typography-forward, motion-heavy style of the ThemeForest *Mivon – Creative
Agency Portfolio* template by UiThemez. It exists so you (or Claude in a design
tool) can **read exactly how every section and every animation is made** and reuse
the patterns in a redesign.

> **What this is and isn't.** This is an **original, from-scratch reconstruction**
> of the *style and motion techniques*, not a copy of the paid theme's source. The
> live demo (`https://uithemez.com/i/mivon_html/`) couldn't be downloaded in the
> build environment (locked-down network + the demo server blocks automated
> fetches), so the look was rebuilt cleanly. If you own the theme and want the
> *literal* markup too, see **[Getting the real theme files](#appendix-getting-the-real-theme-files)**
> at the bottom — then this document tells you what each part of it is doing.

---

## 0. TL;DR — the recipe

The Mivon feel = **five ingredients**:

1. **Smooth (inertia) scrolling** — everything scrolls with weight/lag (Lenis).
2. **Huge type that reveals in line-masks** — headings slide up out of a clip on
   entry.
3. **Scroll-driven motion** — parallax layers, a velocity-reactive marquee, and a
   **pinned horizontal gallery** where vertical scroll moves things sideways (GSAP
   ScrollTrigger).
4. **Pointer craft** — a custom cursor, magnetic buttons, and hover-reveal image
   previews.
5. **A restrained dark design system** — near-black + warm off-white + a single
   acid accent, with fluid type and generous whitespace.

Every one of those is implemented and commented in this folder. The map:

| File | What's in it |
|------|--------------|
| `index.html` | Semantic markup for every section, with `data-*` hooks the JS reads. |
| `css/style.css` | The design system (tokens) + all component styles, section by section. |
| `js/app.js` | The motion controller — one commented module per effect. |
| `vendor/` | Local copies of GSAP, ScrollTrigger, Lenis, Swiper (so it runs offline). |
| `REFERENCE.md` | **This file** — the narrative explanation. |

Open `index.html` over a local server (`python3 -m http.server` then visit
`/mivon-reference/`) — opening via `file://` also works because all libraries are
vendored locally.

---

## 1. Tech stack (and why)

| Concern | Library | Version | Why this one |
|---|---|---|---|
| Smooth scrolling | **Lenis** | 1.3.26 | Tiny, buttery inertia scroll; the de-facto choice for agency sites. Drives the whole "premium" feel. |
| Scroll-triggered animation | **GSAP + ScrollTrigger** | 3.15 | Industry standard. `pin`, `scrub`, `containerAnimation`, batching — everything below leans on it. |
| Sliders | **Swiper** | 14.0 | Robust, accessible, touch-friendly carousel for testimonials. |
| Text splitting | *custom* (in `app.js`) | — | GSAP's official SplitText is paid; a ~40-line splitter covers lines + words for free. |

No framework, no build step. Plain HTML/CSS/JS so the patterns are legible and
portable into any stack (drop the same GSAP logic into React with `useGSAP`, etc.).

---

## 2. Design system

Everything visual is driven by **tokens** at the top of `css/style.css` (`:root`).
Change a token → the whole page re-themes. Nothing downstream hard-codes a value.

### 2.1 Colour
```
--bg:        #0b0b0b   /* near-black, never pure #000 (softer, less "hole") */
--bg-elev:   #141414   /* cards, menu surface */
--text:      #ece9e2   /* warm off-white — key to the premium feel; not #fff */
--muted:     #8c887f   /* labels, meta, secondary copy */
--faint:     #55524c   /* the "not yet revealed" word colour */
--line:      rgba(236,233,226,.12)  /* hairline dividers */
--accent:    #c6ff3a   /* ONE acid-lime accent — used sparingly */
```
**Principle:** a dark neutral canvas + **one** loud accent. The accent only ever
touches ~3 things per viewport (a label dot, one word, one button). Restraint is
the whole point — swap `--accent` for your brand hue and it still reads as "Mivon".

### 2.2 Typography
- **Display:** a grotesque (`Space Grotesk`) for anything large. Tight leading
  (`0.95`) and negative tracking (`-0.02em`) — the signature "big confident type".
- **Body:** a neutral sans (`Inter`), `1.6` line-height for calm reading.
- **Fluid scale:** every size is `clamp(min, vw, max)` so type breathes with the
  viewport instead of stepping at breakpoints. The hero is `clamp(3rem, 11vw, 12rem)`.
- **Micro-labels:** tiny uppercase, wide tracking (`0.18em`), muted colour, often
  prefixed with an index like `(01)` where the number is the accent. Used above
  every section.

> Fonts load from Google Fonts but **degrade to the system stack** if blocked, so
> the layout never breaks. For production, swap in a licensed display face
> (Mivon-type sites favour faces like PP Neue Montreal / Clash Display).

### 2.3 Space, grid, rhythm
- `--gutter: clamp(1.25rem, 4vw, 4rem)` — page side padding.
- `--section-y: clamp(5rem, 12vw, 12rem)` — the vertical air between bands. **This
  generous spacing is a feature** — it's what makes the layout feel expensive.
- `--maxw: 1600px` centered container.
- A reusable **two-column `.section-head`** (label left, heading right) opens most
  sections and gives the page its editorial rhythm.

### 2.4 Motion tokens (shared "feel")
Keeping easings as tokens means CSS and JS agree on the feel:
```
--ease-out:    cubic-bezier(0.22, 1, 0.36, 1)   /* ≈ GSAP power3.out — snappy in, soft land */
--ease-in-out: cubic-bezier(0.76, 0, 0.24, 1)   /* ≈ expo.inOut — for curtains/wipes */
```
Almost everything uses a **`power3`/`power4` "out"** curve: fast start, gentle
settle. That single easing vocabulary is a big part of why it feels cohesive.

---

## 3. Page anatomy (in document order)

Each section is annotated in `index.html`. Summary:

| # | Section | Purpose | Signature motion |
|---|---------|---------|------------------|
| — | **Preloader** | Brand moment while assets settle | 0→100 counter, then curtain slides up |
| — | **Custom cursor** | Pointer craft | dot (1:1) + lagging ring, grows on hover |
| — | **Header** | Nav | hides on scroll-down, shows on scroll-up |
| — | **Fullscreen menu** | Primary nav overlay | clip-path wipe + staggered links |
| 01 | **Hero** | The statement | line-mask heading reveal + parallax ghost word |
| — | **Marquee** | Texture / keywords | infinite loop, speed follows scroll velocity |
| 02 | **About** | Positioning | words fade `--faint → --text` on scrub |
| 03 | **Services** | Offer | hover row → floating preview that follows cursor |
| 04 | **Selected work** | Portfolio | **pinned horizontal scroll** + inner parallax |
| — | **Stats** | Proof | numbers count up when in view |
| 05 | **Testimonials** | Trust | Swiper slider, custom nav |
| — | **CTA** | Conversion | giant type + **magnetic** button |
| — | **Footer** | Close | oversized brand wordmark, columns, back-to-top |

---

## 4. The animation & scroll-effect catalog

This is the heart of the reference. For each effect: **what it is → how it's wired
→ the trigger & easing → how to tune it.** Code references point at `js/app.js`
(modules are lettered A–O) and `css/style.css` (sections 6.x).

### 4.0 The foundation: Lenis ⟷ ScrollTrigger (module A)
Smooth scroll and scroll-triggered animation must **share one clock** or pinned /
scrubbed effects drift. The canonical wiring:
```js
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);          // 1. Lenis moved → update triggers
gsap.ticker.add((t) => lenis.raf(t * 1000));       // 2. one RAF loop drives Lenis
gsap.ticker.lagSmoothing(0);                        // 3. keep scrubbing 1:1
```
- **`lerp`** (0→1) is the "weight": lower = heavier/smoother. `0.1` is a good agency default.
- Everything else in this file assumes this is in place.

### 4.1 Line-mask heading reveal (modules B + C + G) — *the flagship*
Big headings **slide up out of a clip** on entry, line by line.

**How it's built**
1. A custom splitter (`splitToLines`) wraps each word in `<span class="word">`,
   measures each word's `offsetTop`, groups words into **visual lines**, then wraps
   each line as `.line` (**`overflow:hidden`** = the mask) containing
   `.line__inner` (the element that moves). `<br>` forces a line break; inline
   `<em>` is preserved so the accent word keeps its colour.
2. CSS pre-hides the inner: `.line__inner { transform: translateY(110%) }` (under a
   `.js` gate so no-JS users still see text).
3. GSAP animates it home:
   ```js
   gsap.fromTo(inners,
     { yPercent: 110, y: 0 },                       // y:0 is REQUIRED — see gotcha
     { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.1,
       scrollTrigger: { trigger: el, start: 'top 85%' } });
   ```
- **Trigger:** heading top reaches 85% down the viewport.
- **Easing:** `power4.out` (dramatic, decisive). **Stagger** `0.1s` cascades the lines.
- The **hero's** reveal is instead played by the preloader timeline (module C) so
  it lands right as the curtain lifts, not on scroll.

> **⚠️ Gotcha worth knowing (documented because it's easy to hit):** the CSS
> pre-state `translateY(110%)` is absorbed by GSAP into its **pixel `y`** channel.
> If you then animate only `yPercent`, the two **stack** (→ 220%) and the line
> settles at 110% (still hidden). Always set **`y: 0`** alongside `yPercent`, as
> above, so GSAP owns the whole transform.

**Tune it:** change `start` (later = reveals higher on screen), `stagger`
(bigger = slower cascade), or `yPercent` start (smaller = subtler).

### 4.2 Preloader → hero handoff (module C)
A `gsap.timeline()` sequences the intro so it feels choreographed, not random:
```
count 0→100 (1.6s) → curtain slides up (power4.inOut) → display:none
                   → hero lines reveal (stagger) → hero label/deck/badge fade in
```
- The counter tweens a plain object `{v:0}` to `100` and writes `Math.round(v)` +
  a progress-bar width on each `onUpdate`.
- Position labels (`"-=0.5"`, `"-=0.7"`) **overlap** steps so the hero starts
  revealing *while* the curtain is still moving — that overlap is what makes intros
  feel fluid.

### 4.3 Custom cursor (module D)
Two elements: a **dot** that tracks the pointer nearly 1:1 and a **ring** that
**lags** behind.
- Uses **`gsap.quickTo`** (a high-performance setter) with a longer `duration` on
  the ring (`0.45`) than the dot (`0.12`) — the difference *is* the lag.
- Adds `.is-hover` (ring grows) over `a, button, [data-cursor]`.
- `mix-blend-mode: difference` auto-inverts the cursor over any background.
- **Disabled on touch** (`(hover:hover) and (pointer:fine)` gate) so mobile keeps
  its native pointer.

### 4.4 Header hide/show (module E)
```js
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => {
  header.classList.toggle('is-scrolled', self.scroll() > 80);   // add backdrop
  if (self.direction === 1 && self.scroll() > 300) header.classList.add('is-hidden'); // down → hide
  else header.classList.remove('is-hidden');                    // up → show
}});
```
`self.direction` is `1` (down) / `-1` (up). The hide/show itself is a CSS
`transform: translateY(-100%)` transition — JS only toggles the class.

### 4.5 Fullscreen menu (module F)
A paused `gsap.timeline()`:
```
clip-path inset(0 0 100% 0) → inset(0 0 0% 0)   (power4.inOut wipe from top)
then .from(links, { yPercent: 120, stagger: 0.07 })  (links rise in sequence)
```
Opening plays it and calls `lenis.stop()` (scroll-lock); closing reverses and
`lenis.start()`. `Esc` closes. The links are wrapped in `overflow:hidden` `<li>`s
so the `yPercent` rise is masked.

### 4.6 Marquee — velocity-reactive (module I)
An infinite ribbon whose **speed and direction follow how you scroll**.
- The track's inner HTML is **duplicated** so a loop of `xPercent: -50` is seamless.
- A `ScrollTrigger` reads **`self.getVelocity()`** each update; scroll **down** =
  forward, **up** = reverse, and faster scroll = faster ribbon.
- A `gsap.ticker` eases the timeline's `timeScale` toward that target and **decays
  it back to 1** when you stop — so it accelerates with your scroll then relaxes.
```js
target = gsap.utils.interpolate(target, 1, 0.03);                 // relax to base
tl.timeScale(gsap.utils.interpolate(tl.timeScale(), dir*target, 0.1));
```

### 4.7 Generic parallax layers (module I.2)
Any `[data-parallax]` element drifts as its section scrolls; `data-speed` sets the
amount/direction (negative = moves up / feels "further away"). Used by the big
stroked **"STUDIO"** ghost word behind the hero.
```js
gsap.fromTo(el, { yPercent: 0 }, { yPercent: speed*100, ease: 'none',
  scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }});
```
`scrub: true` = animation position is tied to the scrollbar (no autoplay). `ease:
'none'` because the scrollbar provides the easing.

### 4.8 Word-by-word text reveal (module H)
The About paragraph's words fade from `--faint` to `--text` **as you scroll through
it** — a classic "reading reveal".
- Splitter wraps each word; GSAP tweens `color` with a **relative `stagger`** and
  **`scrub: true`** across `start:'top 80%' → end:'bottom 60%'`.
- GSAP can't tween a CSS `var()` colour, so the actual hex values are read from the
  computed `:root` tokens first — keeps it themeable.

### 4.9 Services hover-reveal preview (module J)
Hovering a service row (a) shifts its name + turns it accent (pure CSS), and (b)
reveals **one shared floating image** that follows the cursor.
- A single `.service-preview` element is re-skinned per row via `data-preview`
  (each row carries its own gradient/image), then faded/scaled in.
- It follows the pointer with `gsap.quickTo` on `x`/`y` while the cursor is
  anywhere over the list. Disabled on touch.

### 4.10 Pinned horizontal scroll (module K) — *the "how did they do that"*
The **Selected Work** section **pins** to the viewport while its track translates
on **X**, so vertical scrolling drives a horizontal gallery.
```js
const amount = () => Math.max(0, track.scrollWidth - window.innerWidth);
const horizontalTween = gsap.to(track, {
  x: () => -amount(), ease: 'none',
  scrollTrigger: {
    trigger: pin, start: 'top top', end: () => '+=' + amount(),
    pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
  }});
```
- **`pin: true`** freezes the section; **`end: '+=' + amount()`** makes the pin last
  exactly the horizontal distance. **`scrub: 1`** gives a 1-second catch-up (buttery,
  not glued to the wheel). **`invalidateOnRefresh`** recomputes widths on resize.
- **Inner parallax inside a moving container** is the neat trick: each card's image
  shifts using a ScrollTrigger whose **`containerAnimation: horizontalTween`** maps
  its `start`/`end` ("left right" → "right left") onto the *track's* progress rather
  than the page. The `.ph` sits in a `-10%` inset frame so there's room to shift.
- **Mobile / reduced-motion fallback:** JS adds `.is-static`, which unpins the
  section and reflows the track into a responsive **grid** with gentle *vertical*
  parallax instead. (Pinned horizontal scroll is hostile on touch, so it's desktop-only.)

### 4.11 Counters (module L)
`data-counter="120"` → tween `{v:0}` to the target and write `Math.round(v)`;
`ScrollTrigger` with **`once: true`** fires it the first time it enters view.

### 4.12 Testimonials — Swiper (module M)
`new Swiper('[data-quotes]', { loop, slidesPerView: 1.35 (desktop), navigation,
keyboard, autoplay (unless reduced-motion) })`. Custom prev/next buttons are bound
via the `navigation` config. `overflow: visible` on the Swiper lets neighbouring
slides peek — a subtle editorial cue.

### 4.13 Magnetic button (module N)
The CTA button (and its label, more) **ease toward the cursor** while hovered, then
**snap back with `elastic.out`**:
```js
el.addEventListener('mousemove', (e) => {
  const r = el.getBoundingClientRect();
  const mx = e.clientX - (r.left + r.width/2), my = e.clientY - (r.top + r.height/2);
  gsap.to(el,    { x: mx*0.4,  y: my*0.4,  duration: 0.4, ease: 'power3.out' });
  gsap.to(label, { x: mx*0.2,  y: my*0.2,  duration: 0.4, ease: 'power3.out' });
});
el.addEventListener('mouseleave', () =>
  gsap.to([el,label], { x:0, y:0, duration:0.7, ease:'elastic.out(1,0.3)' }));
```
The label moving *less* than the button (0.2 vs 0.4) creates depth. Disabled on touch.

### 4.14 Smooth anchors & back-to-top (module O)
In-page `#` links and the footer button call `lenis.scrollTo(target, {duration:1.2})`
for a smooth, eased jump (native `scrollIntoView` fallback when Lenis is off).

---

## 5. Accessibility & robustness

- **`prefers-reduced-motion`**: `app.js` short-circuits the entire motion engine —
  no Lenis, no reveals, no pinning — and the CSS (section 8) neutralises every
  hidden pre-state so **all content is simply visible and static**. Swiper still
  works, sans autoplay.
- **No-JS**: the `.js` gate means hidden pre-states only apply when JS is present;
  without it, everything renders normally.
- **Touch**: custom cursor, magnetic buttons, hover previews, and the horizontal
  pin are all gated to fine-pointer / desktop and fall back gracefully.
- **Defensive**: every module early-returns if its elements are absent, so you can
  delete a section from the HTML without touching the JS.

---

## 6. Using this as a redesign reference

- **Re-theme in one place.** Change the `:root` tokens (colour, fonts, spacing,
  easing) — the components inherit. Start by swapping `--accent` and the two font
  stacks.
- **Pick the motions you want.** The effects are independent modules (`data-*`
  hooks + a lettered function). Want line reveals but not the horizontal pin? Keep
  the `data-split` headings, drop the `.works` section — nothing else breaks.
- **The `data-*` vocabulary** is the API: `data-split="lines|words"`,
  `data-reveal="fade|clip"`, `data-parallax`+`data-speed`, `data-magnetic`,
  `data-counter`, `data-cursor`. Add them to your own markup and the same JS
  animates it.
- **Porting to a framework:** the GSAP logic is framework-agnostic. In React, move
  each `init*` into a `useGSAP`/`useEffect` and keep a single Lenis instance at the
  app root.

---

## Appendix: getting the real theme files

If you own the Mivon licence and want the *original* source alongside this
reference, the demo lives at `https://uithemez.com/i/mivon_html/` (e.g.
`portfolio-parallax.html`). To capture it from your own machine (not possible from
the build sandbox, which blocks general web egress):

1. **Browser DevTools** → open the demo → **Network** tab → reload → right-click →
   *Save all as HAR*, **or** use the **"SingleFile"** browser extension to save the
   fully-rendered page with inlined assets.
2. **`wget` mirror** (respect the licence — for personal reference):
   `wget -mkEpnp -e robots=off https://uithemez.com/i/mivon_html/`
3. **ThemeForest download**: the purchased ZIP contains the un-minified HTML/SCSS/JS
   — the most faithful source of all.

Then map what you find back onto §4 here: their `data-*`/class names will differ,
but the *techniques* (Lenis, ScrollTrigger pin/scrub, split-text, magnetic,
velocity marquee) are the same ones documented above.

---

### Credits / licences
Rebuilt from scratch as a reference. Vendored libraries and their licences are
listed in `vendor/VENDOR.md` (GSAP: standard "no-charge" licence; Lenis & Swiper:
MIT). "Mivon" is a trademark/product of its respective author (UiThemez) — this
folder is an independent study of the style, not affiliated with or derived from
the licensed theme's code.
