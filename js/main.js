/* ============================================================
   Tommy and the Tidy Bot Trouble — interactions
   ============================================================ */
'use strict';

const PAGES = [
  'assets/pages/page-01.jpg',
  'assets/pages/page-02.jpg',
  'assets/pages/page-03.jpg',
  'assets/pages/page-04.jpg',
  'assets/pages/page-05.jpg',
  'assets/pages/page-06.jpg',
  'assets/pages/page-07.jpg',
  'assets/pages/page-08.jpg',
];

/* ---------------------------------------------------------
   3D FLIP-BOOK
   Each "paper" = 2 pages (front + back). Flipping rotates it
   around the spine, revealing the next spread underneath.
--------------------------------------------------------- */
const book = document.getElementById('book');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const counter = document.getElementById('pageCounter');
const dotsWrap = document.getElementById('readerDots');

const papers = [];
const numPapers = Math.ceil(PAGES.length / 2);
let current = 0; // 0 = closed (cover), numPapers = fully read

function makeFace(cls, src, label){
  const face = document.createElement('div');
  face.className = 'face ' + cls;
  if (src){
    const img = new Image();
    img.src = src;
    img.alt = label;
    img.loading = 'lazy';
    face.appendChild(img);
  }
  return face;
}

for (let i = 0; i < numPapers; i++){
  const paper = document.createElement('div');
  paper.className = 'paper';
  const frontSrc = PAGES[i*2];
  const backSrc  = PAGES[i*2 + 1];
  paper.appendChild(makeFace('front', frontSrc, 'Page ' + (i*2+1)));
  paper.appendChild(makeFace('back',  backSrc,  backSrc ? 'Page ' + (i*2+2) : ''));

  // corner tap zones
  const cnNext = document.createElement('div');
  cnNext.className = 'corner-hint cn-next';
  cnNext.addEventListener('click', (e)=>{e.stopPropagation();goNext();});
  const cnPrev = document.createElement('div');
  cnPrev.className = 'corner-hint cn-prev';
  cnPrev.addEventListener('click', (e)=>{e.stopPropagation();goPrev();});
  paper.querySelector('.front').appendChild(cnNext);
  paper.querySelector('.back').appendChild(cnPrev);

  book.appendChild(paper);
  papers.push(paper);
}

// dots
for (let i = 0; i <= numPapers; i++){
  const d = document.createElement('button');
  d.setAttribute('aria-label', 'Go to spread ' + (i+1));
  d.addEventListener('click', ()=>goTo(i));
  dotsWrap.appendChild(d);
}
const dots = Array.from(dotsWrap.children);

function render(){
  papers.forEach((p, i) => {
    if (i < current){ p.classList.add('flipped'); p.style.zIndex = i + 1; }
    else { p.classList.remove('flipped'); p.style.zIndex = numPapers - i; }
  });

  // shift book so the open spread stays centered
  if (current === 0){
    book.style.transform = 'translateX(0)';
  } else if (current === numPapers){
    book.style.transform = 'translateX(100%)';
  } else {
    book.style.transform = 'translateX(50%)';
  }

  // label
  if (current === 0) counter.textContent = 'Cover';
  else if (current === numPapers) counter.textContent = 'The End';
  else counter.textContent = 'Pages ' + (current*2) + '–' + Math.min(current*2 + 1, PAGES.length);

  btnPrev.disabled = current === 0;
  btnNext.disabled = current === numPapers;
  dots.forEach((d, i) => d.classList.toggle('active', i === current));
}

function goNext(){ if (current < numPapers){ current++; render(); } }
function goPrev(){ if (current > 0){ current--; render(); } }
function goTo(i){ current = Math.max(0, Math.min(numPapers, i)); render(); }

btnNext.addEventListener('click', goNext);
btnPrev.addEventListener('click', goPrev);
render();

// keyboard
document.addEventListener('keydown', (e)=>{
  if (e.key === 'ArrowRight') goNext();
  else if (e.key === 'ArrowLeft') goPrev();
  else if (e.key === 'Escape') exitFullscreen();
});

// swipe on the book scene
let touchX = null;
const scene = document.querySelector('.book-scene');
scene.addEventListener('touchstart', e => touchX = e.changedTouches[0].clientX, {passive:true});
scene.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 45){ dx < 0 ? goNext() : goPrev(); }
  touchX = null;
});

/* ---------- Fullscreen reader ---------- */
const readerSection = document.getElementById('reader');
const btnFull = document.getElementById('btnFull');
function exitFullscreen(){ readerSection.classList.remove('fs'); btnFull.textContent = '⛶ Fullscreen'; }
btnFull.addEventListener('click', ()=>{
  const on = readerSection.classList.toggle('fs');
  btnFull.textContent = on ? '✕ Close' : '⛶ Fullscreen';
});

/* ---------------------------------------------------------
   HERO COVER — mouse-driven 3D tilt
--------------------------------------------------------- */
const cover = document.getElementById('cover3d');
const coverWrap = document.querySelector('.hero-cover-wrap');
if (cover && coverWrap && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  coverWrap.addEventListener('mousemove', (e)=>{
    const r = coverWrap.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - .5;
    const py = (e.clientY - r.top) / r.height - .5;
    cover.style.animation = 'none';
    cover.style.transform = `rotateY(${px*22}deg) rotateX(${-py*18}deg) translateY(${py*6}px)`;
  });
  coverWrap.addEventListener('mouseleave', ()=>{
    cover.style.transform = '';
    cover.style.animation = '';
  });
}

/* ---------------------------------------------------------
   SCROLL REVEAL
--------------------------------------------------------- */
const io = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{
    if (en.isIntersecting){ en.target.classList.add('revealed'); io.unobserve(en.target); }
  });
}, {threshold:.15});
document.querySelectorAll('.pop,.tilt,.story-card,.cast-card').forEach(el=>io.observe(el));

/* ---------------------------------------------------------
   COMIC PARTICLE BACKGROUND (canvas 2D — no dependencies)
   Floating gears, stars & bolts drifting upward.
--------------------------------------------------------- */
(function(){
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, parts = [];
  const COLORS = ['#ffd21e','#1f8fe0','#e63329','#ffffff'];
  const GLYPHS = ['★','✦','⚙','⚡','●'];

  function resize(){
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
    const count = Math.min(46, Math.floor(w/34));
    parts = Array.from({length:count}, spawn);
  }
  function spawn(){
    return {
      x: Math.random()*w,
      y: Math.random()*h,
      s: 8 + Math.random()*22,
      vy: .15 + Math.random()*.5,
      vx: (Math.random()-.5)*.3,
      rot: Math.random()*Math.PI*2,
      vr: (Math.random()-.5)*.02,
      g: GLYPHS[(Math.random()*GLYPHS.length)|0],
      c: COLORS[(Math.random()*COLORS.length)|0],
      a: .08 + Math.random()*.22
    };
  }
  function tick(){
    ctx.clearRect(0,0,w,h);
    for (const p of parts){
      p.y -= p.vy; p.x += p.vx; p.rot += p.vr;
      if (p.y < -40){ Object.assign(p, spawn(), {y: h+30}); }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      ctx.font = `${p.s}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.g, 0, 0);
      ctx.restore();
    }
    requestAnimationFrame(tick);
  }
  addEventListener('resize', resize);
  resize();
  tick();
})();

/* ---------------------------------------------------------
   NAV — subtle shadow on scroll
--------------------------------------------------------- */
const nav = document.getElementById('nav');
addEventListener('scroll', ()=>{
  nav.style.boxShadow = scrollY > 20 ? '0 8px 24px rgba(0,0,0,.4)' : 'none';
}, {passive:true});
