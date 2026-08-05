/* =============================================================================
   MIVON-STYLE REFERENCE — app.js  (the motion controller)
   -----------------------------------------------------------------------------
   This is where the "feel" comes from. It wires up:

     A. Smooth scrolling ............ Lenis, synced to GSAP ScrollTrigger
     B. Text splitting .............. custom lines/words splitter (no paid plugin)
     C. Preloader ................... 0→100 counter + curtain, then hero intro
     D. Custom cursor ............... dot (1:1) + ring (lagging), hover states
     E. Header ...................... hide on scroll-down / show on scroll-up
     F. Fullscreen menu ............. clip-path wipe + staggered links
     G. Reveals ..................... line-mask headings, fade rises (ScrollTrigger)
     H. Word reveal ................. paragraph words fade in on scrub
     I. Marquee ..................... infinite loop, reacts to scroll velocity
     J. Services .................... hover-reveal preview that follows the cursor
     K. Selected work ............... PINNED horizontal scroll + inner parallax
     L. Counters .................... numbers tick up when in view
     M. Testimonials ................ Swiper slider with custom nav
     N. Magnetic button ............. element eases toward the cursor
     O. Anchors / back-to-top ....... Lenis-driven smooth jumps

   DESIGN PRINCIPLE: one easing vocabulary. Almost everything uses power3/power4
   "out" (snappy start, soft landing) — the same feel as the CSS --ease tokens.

   Every module is guarded so a missing element never throws. The whole thing
   also respects prefers-reduced-motion: in that mode we skip the animation
   engine entirely and leave the (already-visible) static page alone.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------------
     0. ENVIRONMENT FLAGS
     ------------------------------------------------------------------------ */
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CAN_HOVER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const DESKTOP = window.matchMedia("(min-width: 901px)").matches;
  const $  = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  // Register the ScrollTrigger plugin with GSAP (both are vendored globals).
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------------------------
     B. TEXT SPLITTER  (defined early — several modules depend on it)
     Splits an element's text into <span class="word"> pieces. In "lines" mode
     it then measures each word's vertical position, groups words into visual
     lines, and wraps each line as  .line (clip) > .line__inner (moves).
     We roll our own because GSAP's SplitText is a paid plugin.
     ------------------------------------------------------------------------ */
  function splitToWords(el) {
    const frag = document.createDocumentFragment();
    let breakNext = false; // set true after a <br> so the next word starts a line

    // Walk direct children so we preserve inline elements like <em>.
    Array.from(el.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach((chunk) => {
          if (chunk === "" || /^\s+$/.test(chunk)) return; // spaces re-added below
          const w = document.createElement("span");
          w.className = "word";
          w.textContent = chunk;
          if (breakNext) { w.dataset.br = "1"; breakNext = false; }
          frag.appendChild(w);
          frag.appendChild(document.createTextNode(" ")); // keep the gap
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.tagName === "BR") { breakNext = true; return; }
        // Wrap the element (e.g. <em>accent</em>) as a single animatable word.
        const w = document.createElement("span");
        w.className = "word";
        w.appendChild(node.cloneNode(true));
        if (breakNext) { w.dataset.br = "1"; breakNext = false; }
        frag.appendChild(w);
        frag.appendChild(document.createTextNode(" "));
      }
    });

    el.textContent = "";
    el.appendChild(frag);
    return $$(".word", el);
  }

  function splitToLines(el) {
    const words = splitToWords(el);
    // Group words into visual lines by their offsetTop (plus forced <br> breaks).
    const lines = [];
    let current = [], lastTop = null;
    words.forEach((w) => {
      const top = w.offsetTop;
      const forced = w.dataset.br === "1";
      if (forced || (lastTop !== null && top > lastTop + 2)) {
        if (current.length) lines.push(current);
        current = [];
      }
      current.push(w);
      lastTop = top;
    });
    if (current.length) lines.push(current);

    // Rebuild: each line = .line (overflow hidden) > .line__inner (transformed).
    el.textContent = "";
    const inners = [];
    lines.forEach((lineWords) => {
      const line = document.createElement("span");
      line.className = "line";
      const inner = document.createElement("span");
      inner.className = "line__inner";
      lineWords.forEach((w, i) => {
        inner.appendChild(w);
        if (i < lineWords.length - 1) inner.appendChild(document.createTextNode(" "));
      });
      line.appendChild(inner);
      el.appendChild(line);
      inners.push(inner);
    });
    return inners; // the elements to animate (translateY)
  }

  /* ---------------------------------------------------------------------------
     REDUCED-MOTION SHORT-CIRCUIT
     Content is already visible (CSS neutralises the hidden states under the
     reduce media query). We still init Swiper so the slider is usable, then
     bail out of everything motion-related.
     ------------------------------------------------------------------------ */
  if (REDUCED || !window.gsap) {
    hidePreloaderInstantly();
    initSwiper(false);
    initAnchors(null); // native scroll jumps
    return;
  }

  /* ---------------------------------------------------------------------------
     A. LENIS SMOOTH SCROLL  ⟷  GSAP ScrollTrigger
     The two must share one clock, or pinned/scrubbed triggers drift. Pattern:
       1. Lenis emits 'scroll' → tell ScrollTrigger to update.
       2. GSAP's ticker drives Lenis's RAF loop (one loop for everything).
       3. Disable GSAP lag-smoothing so scrubbing stays 1:1 with the wheel.
     ------------------------------------------------------------------------ */
  const lenis = new Lenis({
    lerp: 0.1,          // 0→1 smoothing: lower = smoother/heavier
    wheelMultiplier: 1,
    smoothWheel: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000)); // GSAP time is seconds → ms
  gsap.ticker.lagSmoothing(0);

  /* Kick everything off once the DOM is parsed. Splitting must happen after
     layout so line measurements are correct; we also re-refresh after fonts
     load (web fonts change line-wrapping). */
  document.addEventListener("DOMContentLoaded", init);

  function init() {
    document.body.classList.toggle("custom-cursor-on", CAN_HOVER);

    // Split first so downstream reveals can target .line__inner / .word.
    const heroInners = buildSplits();

    initPreloader(heroInners); // C  (also plays the hero intro)
    initCursor();              // D
    initHeader();              // E
    initMenu();                // F
    initReveals();             // G
    initWordReveal();          // H
    initMarquee();             // I
    initParallax();            // I.2 (generic [data-parallax] layers)
    initServices();            // J
    initWorks();               // K
    initCounters();            // L
    initSwiper(true);          // M
    initMagnetic();            // N
    initAnchors(lenis);        // O

    // Recalculate all trigger positions after images/fonts settle.
    ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* ---------------------------------------------------------------------------
     Build all splits. Returns the hero's line inners so the preloader can
     reveal them as its finale (rather than on scroll).
     ------------------------------------------------------------------------ */
  function buildSplits() {
    let heroInners = [];
    $$('[data-split="lines"]').forEach((el) => {
      const inners = splitToLines(el);
      // y:0 is essential — the CSS pre-state (translateY(110%)) is absorbed by
      // GSAP into its px `y` channel; without zeroing it, yPercent:110 would
      // STACK on top (→ 220%) and the reveal would only ever return to 110%.
      gsap.set(inners, { yPercent: 110, y: 0 });
      if (el.closest(".hero")) heroInners = inners;
    });
    $$('[data-split="words"]').forEach((el) => splitToWords(el));
    return heroInners;
  }

  /* ===========================================================================
     C. PRELOADER  → HERO INTRO
     ======================================================================== */
  function initPreloader(heroInners) {
    const pre = $("#preloader");
    const countEl = $("[data-count]");
    const barEl = $("[data-count-bar]");
    const counter = { v: 0 };

    // Hero bits that should animate in AFTER the curtain lifts (not on scroll).
    const heroFades = $$(".hero [data-reveal='fade']");
    gsap.set(heroFades, { opacity: 0, y: 28 });

    const tl = gsap.timeline();
    tl.to(counter, {
      v: 100,
      duration: 1.6,
      ease: "power2.inOut",
      onUpdate: () => {
        const n = Math.round(counter.v);
        if (countEl) countEl.textContent = n;
        if (barEl) barEl.style.width = n + "%";
      },
    });
    // Curtain: slide the whole preloader up and out.
    tl.to(pre, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "+=0.2");
    tl.set(pre, { display: "none" });
    // Hero finale: line-mask heading, then the fades.
    tl.to(heroInners, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.12 }, "-=0.5");
    tl.to(heroFades, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }, "-=0.7");
  }

  function hidePreloaderInstantly() {
    const pre = document.getElementById("preloader");
    if (pre) pre.style.display = "none";
  }

  /* ===========================================================================
     D. CUSTOM CURSOR — dot tracks 1:1, ring lags via quickTo.
     ======================================================================== */
  function initCursor() {
    if (!CAN_HOVER) return;
    const dot = $(".cursor-dot");
    const ring = $(".cursor-ring");
    if (!dot || !ring) return;

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
    // quickTo returns a fast setter that tweens toward the value each call.
    const rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });
    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });

    window.addEventListener("mousemove", (e) => {
      rx(e.clientX); ry(e.clientY);
      dx(e.clientX); dy(e.clientY);
    });
    // Grow the ring over any interactive / opted-in element.
    $$("a, button, [data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
    });
    // Hide when the pointer leaves the window.
    document.addEventListener("mouseleave", () => {
      dot.classList.add("is-hidden"); ring.classList.add("is-hidden");
    });
    document.addEventListener("mouseenter", () => {
      dot.classList.remove("is-hidden"); ring.classList.remove("is-hidden");
    });
  }

  /* ===========================================================================
     E. HEADER — direction-aware hide/show + "scrolled" backdrop.
     ScrollTrigger.direction is 1 (down) / -1 (up); self.scroll() is the y px.
     ======================================================================== */
  function initHeader() {
    const header = $("#header");
    if (!header) return;
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        header.classList.toggle("is-scrolled", y > 80);
        // Hide only when moving down and past the hero; always show on up.
        if (self.direction === 1 && y > 300) header.classList.add("is-hidden");
        else header.classList.remove("is-hidden");
      },
    });
  }

  /* ===========================================================================
     F. FULLSCREEN MENU — clip-path wipe + staggered link rise.
     ======================================================================== */
  function initMenu() {
    const menu = $("#menu");
    const openBtn = $("#menuOpen");
    const closeBtn = $("#menuClose");
    if (!menu || !openBtn) return;
    const links = $$(".menu__list a", menu);

    const tl = gsap.timeline({ paused: true });
    tl.set(menu, { pointerEvents: "auto" })
      .to(menu, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power4.inOut" })
      .from(links, { yPercent: 120, opacity: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" }, "-=0.25");

    let open = false;
    const setOpen = (state) => {
      open = state;
      openBtn.setAttribute("aria-expanded", String(state));
      menu.classList.toggle("is-open", state);
      if (state) { tl.play(); lenis.stop(); }      // lock scroll while open
      else { tl.reverse(); lenis.start(); }
    };
    openBtn.addEventListener("click", () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    // Close on link click (the anchor handler does the actual scroll).
    links.forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) setOpen(false); });
  }

  /* ===========================================================================
     G. REVEALS — line-mask headings + generic fade-rise, on scroll-in.
     We use fromTo so the start/end are explicit and refresh-safe. Hero is
     excluded (its reveal is owned by the preloader finale).
     ======================================================================== */
  function initReveals() {
    // Line-mask headings (skip hero — handled by the intro timeline).
    $$('[data-split="lines"]').forEach((el) => {
      if (el.closest(".hero")) return;
      const inners = $$(".line__inner", el);
      gsap.fromTo(inners,
        { yPercent: 110, y: 0 },   // y:0 — see note in buildSplits re: CSS absorption
        {
          yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 85%" },
        }
      );
    });

    // Generic fade-rise elements (skip hero fades — also owned by preloader).
    $$('[data-reveal="fade"]').forEach((el) => {
      if (el.closest(".hero")) return;
      gsap.fromTo(el,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" } }
      );
    });

    // Clip-reveal media (opt-in via data-reveal="clip").
    $$('[data-reveal="clip"]').forEach((el) => {
      gsap.fromTo(el,
        { clipPath: "inset(0 0 100% 0)" },
        { clipPath: "inset(0 0 0% 0)", duration: 1, ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 82%" } }
      );
    });
  }

  /* ===========================================================================
     H. WORD REVEAL — paragraph words fade from --faint to --text as they pass.
     scrub:true ties the animation position to the scrollbar (no autoplay).
     ======================================================================== */
  function initWordReveal() {
    const el = $(".reveal-words");
    if (!el) return;
    const words = $$(".word", el);
    const css = getComputedStyle(document.documentElement);
    const faint = css.getPropertyValue("--faint").trim() || "#55524c";
    const text = css.getPropertyValue("--text").trim() || "#ece9e2";

    gsap.set(words, { color: faint });
    gsap.to(words, {
      color: text,
      ease: "none",
      stagger: 1,             // relative stagger; distributed across the scrub
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        end: "bottom 60%",
        scrub: true,          // <- the whole effect is driven by scroll position
      },
    });
  }

  /* ===========================================================================
     I. MARQUEE — seamless loop whose speed & direction follow scroll velocity.
     ======================================================================== */
  function initMarquee() {
    const track = $("[data-marquee]");
    if (!track) return;
    track.innerHTML += track.innerHTML;         // duplicate for a seamless -50% loop
    const tl = gsap.to(track, { xPercent: -50, duration: 20, ease: "none", repeat: -1 });

    let dir = 1, target = 1;
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (v) dir = v > 0 ? 1 : -1;            // scroll down = forward, up = reverse
        target = gsap.utils.clamp(1, 8, 1 + Math.abs(v) / 220);
      },
    });
    // Ease timeScale toward the target, and decay the target back to 1 when idle.
    gsap.ticker.add(() => {
      target = gsap.utils.interpolate(target, 1, 0.03);
      tl.timeScale(gsap.utils.interpolate(tl.timeScale(), dir * target, 0.1));
    });
  }

  /* ===========================================================================
     I.2 GENERIC PARALLAX — any [data-parallax] element drifts as it scrolls.
     data-speed sets amount & direction (negative = moves up / "further away").
     Used by the big stroked "STUDIO" ghost word behind the hero.
     ======================================================================== */
  function initParallax() {
    $$("[data-parallax]").forEach((el) => {
      const speed = parseFloat(el.dataset.speed);
      const dist = (isNaN(speed) ? -0.15 : speed) * 100; // → yPercent
      gsap.fromTo(el, { yPercent: 0 }, {
        yPercent: dist, ease: "none",
        scrollTrigger: {
          trigger: el.closest("section") || el,
          start: "top bottom", end: "bottom top", scrub: true,
        },
      });
    });
  }

  /* ===========================================================================
     J. SERVICES — one floating preview image, re-skinned per row, cursor-led.
     ======================================================================== */
  function initServices() {
    const list = $("[data-services]");
    const preview = $("[data-service-preview]");
    if (!list || !preview || !CAN_HOVER) return;
    const ph = $(".ph", preview);

    const px = gsap.quickTo(preview, "x", { duration: 0.5, ease: "power3" });
    const py = gsap.quickTo(preview, "y", { duration: 0.5, ease: "power3" });
    gsap.set(preview, { xPercent: -50, yPercent: -50 });

    $$(".service", list).forEach((row) => {
      row.addEventListener("mouseenter", () => {
        ph.style.background = row.dataset.preview || "var(--bg-elev)";
        gsap.to(preview, { opacity: 1, scale: 1, duration: 0.4, ease: "power3.out" });
      });
      row.addEventListener("mouseleave", () => {
        gsap.to(preview, { opacity: 0, scale: 0.85, duration: 0.3, ease: "power3.out" });
      });
    });
    // Follow the cursor while anywhere over the list.
    list.addEventListener("mousemove", (e) => { px(e.clientX); py(e.clientY); });
  }

  /* ===========================================================================
     K. SELECTED WORK — pinned horizontal scroll + parallax inside each card.
     Vertical scroll distance == horizontal travel of the track. On touch /
     small screens we skip pinning and let the cards reflow into a grid.
     ======================================================================== */
  function initWorks() {
    const pin = $("[data-works-pin]");
    const track = $("[data-works-track]");
    if (!pin || !track) return;

    if (!DESKTOP) {
      // Fallback: static responsive grid, plus gentle vertical parallax.
      pin.classList.add("is-static");
      track.classList.add("is-static");
      $$("[data-work-img]").forEach((img) => {
        gsap.fromTo(img, { yPercent: -8 }, {
          yPercent: 8, ease: "none",
          scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      return;
    }

    // Horizontal travel = full track width minus one viewport. The track's own
    // padding-inline is already counted in scrollWidth, so no extra maths needed.
    const amount = () => Math.max(0, track.scrollWidth - window.innerWidth);

    // The master tween: translate the track on X as the section stays pinned.
    // We keep a REFERENCE to it (horizontalTween) so the inner parallax can be
    // told "your trigger's motion is driven by THIS animation, not the page".
    const horizontalTween = gsap.to(track, {
      x: () => -amount(),
      ease: "none",
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: () => "+=" + amount(),   // pin lasts exactly the horizontal distance
        pin: true,
        scrub: 1,                     // 1s catch-up = buttery, not glued
        invalidateOnRefresh: true,    // recompute widths on resize
        anticipatePin: 1,
      },
    });

    // Inner parallax within a horizontally-moving container. The trick is
    // `containerAnimation`: it maps a normal ScrollTrigger onto the progress of
    // horizontalTween, so start/end refer to the card's position in the moving
    // track. The .ph sits in a -10% inset frame, giving room to shift on X.
    $$("[data-work-img]").forEach((img) => {
      gsap.fromTo(img, { xPercent: -8 }, {
        xPercent: 8, ease: "none",
        scrollTrigger: {
          trigger: img.closest(".work-card"),
          containerAnimation: horizontalTween,
          start: "left right",
          end: "right left",
          scrub: true,
        },
      });
    });
  }

  /* ===========================================================================
     L. COUNTERS — tick a number from 0 to its data-counter target, once.
     ======================================================================== */
  function initCounters() {
    $$("[data-counter]").forEach((el) => {
      const target = parseFloat(el.dataset.counter) || 0;
      const out = $("[data-counter-val]", el) || el;
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => gsap.to(obj, {
          v: target, duration: 1.6, ease: "power2.out",
          onUpdate: () => { out.textContent = Math.round(obj.v); },
        }),
      });
    });
  }

  /* ===========================================================================
     M. TESTIMONIALS — Swiper with custom prev/next buttons.
     ======================================================================== */
  function initSwiper(withMotion) {
    const node = document.querySelector("[data-quotes]");
    if (!node || !window.Swiper) return;
    new Swiper(node, {
      slidesPerView: 1,
      spaceBetween: 40,
      loop: true,
      grabCursor: true,
      speed: 700,
      autoplay: withMotion ? { delay: 4500, disableOnInteraction: false } : false,
      breakpoints: { 900: { slidesPerView: 1.35 } },
      navigation: { prevEl: "[data-quote-prev]", nextEl: "[data-quote-next]" },
      keyboard: { enabled: true },
    });
  }

  /* ===========================================================================
     N. MAGNETIC BUTTON — the element (and its label, more) ease toward cursor.
     ======================================================================== */
  function initMagnetic() {
    if (!CAN_HOVER) return;
    $$("[data-magnetic]").forEach((el) => {
      const label = el.querySelector("span") || el;
      const strength = 0.4;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - (r.left + r.width / 2);
        const my = e.clientY - (r.top + r.height / 2);
        gsap.to(el, { x: mx * strength, y: my * strength, duration: 0.4, ease: "power3.out" });
        gsap.to(label, { x: mx * strength * 0.5, y: my * strength * 0.5, duration: 0.4, ease: "power3.out" });
      });
      el.addEventListener("mouseleave", () => {
        // Elastic snap-back gives the "magnet released" feel.
        gsap.to([el, label], { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" });
      });
    });
  }

  /* ===========================================================================
     O. ANCHORS + BACK-TO-TOP — smooth jumps through Lenis (or native fallback).
     ======================================================================== */
  function initAnchors(lenisInstance) {
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id === "#" || !document.querySelector(id)) return;
        e.preventDefault();
        if (lenisInstance) lenisInstance.scrollTo(id, { offset: 0, duration: 1.2 });
        else document.querySelector(id).scrollIntoView({ behavior: "smooth" });
      });
    });
    const toTop = document.querySelector("[data-to-top]");
    if (toTop) toTop.addEventListener("click", () => {
      if (lenisInstance) lenisInstance.scrollTo(0, { duration: 1.2 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
