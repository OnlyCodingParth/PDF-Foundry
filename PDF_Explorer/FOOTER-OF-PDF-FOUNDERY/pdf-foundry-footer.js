/*!
 * PDF Foundry — shared editorial footer (V2)
 *
 * Usage (identical on every page):
 *   <pdf-foundry-footer data-base="/"></pdf-foundry-footer>
 *   <script src="/components/pdf-foundry-footer/pdf-foundry-footer.js" defer></script>
 *
 * The script loads pdf-foundry-footer.css (same folder) by itself. For zero
 * flash of unstyled content also add the <link rel="stylesheet"> to <head>.
 * data-base = URL prefix for company / tool pages (default "/").
 * Edit TOOLS / COMPANY / SOCIAL below to change links in one place.
 * Fonts: set --pdf-font-serif / --pdf-font-sans on :root to reuse the site's fonts.
 */
(() => {
  'use strict';

  const TAG = 'pdf-foundry-footer';
  if (window.customElements.get(TAG)) return;
  const SRC = document.currentScript && document.currentScript.src;

  /* ------------------------------ Data ------------------------------ */
  const TOOLS = [
    { href: '/compress-pdf', name: 'PDF Compressor' },
    { href: '/merge-pdf', name: 'PDF Merger' },
    { href: '/split-pdf', name: 'PDF Splitter' },
    { href: '/pdf-to-image', name: 'PDF to Image' },
    { href: '/image-to-pdf', name: 'Image to PDF' },
    { href: '/pdf-to-word', name: 'PDF to Word' },
    { href: '/word-to-pdf', name: 'Word to PDF' },
    { href: 'tools/pdf-protector', name: 'PDF Protector' }
  ];
  const COMPANY = [
    { href: '#about', label: 'About' },
    { href: '#privacy', label: 'Privacy' },
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#home', label: 'Home' }
  ];
  const SOCIAL = [
    { href: '#', label: 'LinkedIn', path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
    { href: '#', label: 'GitHub', path: 'M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.741 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z' },
    { href: '#', label: 'Canva', path: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.86 14.65c-.87.41-1.93.59-3.04.59-3.62 0-5.83-2.18-5.83-5.74 0-3.67 2.45-6.07 6.1-6.07 1.13 0 2.06.23 2.76.62l-.76 2.05c-.56-.31-1.28-.48-2.03-.48-2.26 0-3.68 1.48-3.68 3.84 0 2.29 1.34 3.72 3.55 3.72.71 0 1.45-.14 2.05-.44l.89 1.91z' }
  ];
  const WORD = 'PDF FOUNDRY';
  const DEPTH_LAYERS = 16;

  /* ----------------------------- Helpers ----------------------------- */
  function addStylesheet(href) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href;
    document.head.appendChild(l);
  }
  function ensureAssets() {
    if (SRC && !document.querySelector('link[href*="pdf-foundry-footer.css"]')) {
      addStylesheet(SRC.replace(/\.js(?=($|\?))/, '.css'));
    }
    if (!document.querySelector('link[href*="family=Inter"]')) {
      addStylesheet('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
    }
    if (!document.querySelector('link[href*="family=Playfair"]')) {
      addStylesheet('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&display=swap');
    }
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* Static extrusion: crimson sides deepening toward the back, plus a soft cast shadow */
  function wordLayers() {
    let out = `<span class="pf-word__layer pf-word__shadow">${WORD}</span>`;
    for (let i = DEPTH_LAYERS; i >= 1; i--) {
      const t = i / DEPTH_LAYERS;
      const c = `rgb(${Math.round(176 + (95 - 176) * t)},${Math.round(24 + (10 - 24) * t)},${Math.round(38 + (20 - 38) * t)})`;
      out += `<span class="pf-word__layer" style="--i:${i};color:${c}">${WORD}</span>`;
    }
    return out;
  }

  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  const TOP_ARROW = '<svg class="pf-top-btn__arrow" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 11.5V2.5M3 6.5L7 2.5l4 4"/></svg>';

  /* Physical objects: pose = resting rotation (deg); mass scales how far/fast they move */
  const OBJECTS = [
    {
      cls: 'stack', mass: 1.0, rx: 40, ry: -14, rz: -8,
      html: [0, 1, 2, 3, 4].map(i => `<div class="pf-sheet" style="--i:${i}"></div>`).join('') +
        `<div class="pf-sheet" style="--i:5"><span class="pf-sheet__tag">PDF</span><span class="pf-sheet__lines"></span></div>`
    },
    {
      cls: 'tri', mass: 1.25, rx: 8, ry: -22, rz: 0,
      html: '<div class="pf-tri__p pf-tri__p1"><div class="pf-tri__p pf-tri__p2"><div class="pf-tri__p pf-tri__p3"></div></div></div>'
    },
    {
      cls: 'cube', mass: 2.0, rx: -26, ry: 38, rz: 2,
      html: ['front', 'back', 'right', 'left', 'top', 'bottom'].map(f => `<div class="pf-cube__f pf-cube__f--${f}"></div>`).join('')
    },
    {
      cls: 'doc', mass: 0.8, rx: 14, ry: -20, rz: 7,
      html: '<div class="pf-doc"><span class="pf-sheet__tag">PDF</span><span class="pf-sheet__lines"></span></div><div class="pf-doc__flapwrap"><i class="pf-doc__flap"></i></div>'
    }
  ];

  function template(base) {
    const year = new Date().getFullYear();
    let r = 0;
    return `
<footer class="pf-footer" aria-label="PDF Foundry footer">
  <div class="pf-scene" aria-hidden="true">
    <div class="pf-ambient pf-ambient--a"></div>
    <div class="pf-ambient pf-ambient--b"></div>
    <svg class="pf-ribbons" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="pfRg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C91F2B" stop-opacity=".0"/><stop offset=".45" stop-color="#C91F2B" stop-opacity=".11"/><stop offset="1" stop-color="#E45B63" stop-opacity=".03"/></linearGradient>
        <linearGradient id="pfRg2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#E45B63" stop-opacity=".0"/><stop offset=".5" stop-color="#A91422" stop-opacity=".07"/><stop offset="1" stop-color="#C91F2B" stop-opacity=".0"/></linearGradient>
      </defs>
      <path d="M-120 560 C 180 380, 520 740, 840 540 S 1320 360, 1580 500 L1580 720 C 1300 560, 1000 780, 740 700 S 200 560, -120 820 Z" fill="url(#pfRg1)"/>
      <path d="M-120 300 C 260 140, 600 380, 920 230 S 1340 120, 1580 260 L1580 380 C 1300 250, 1040 440, 780 360 S 240 240, -120 420 Z" fill="url(#pfRg2)"/>
    </svg>
  </div>

  <div class="pf-inner">
    <div class="pf-cols">
      <div class="pf-col pf-brand pf-reveal" style="--r:${r++}">
        <a class="pf-logo" href="${base}" aria-label="PDF Foundry home">
          <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <defs><linearGradient id="pfLogoG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C91F2B"/><stop offset="1" stop-color="#A91422"/></linearGradient></defs>
            <rect width="40" height="40" rx="10" fill="url(#pfLogoG)"/>
            <path d="M12 8.5h11l6 6V30a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 11 30V10A1.5 1.5 0 0 1 12 8.5z" fill="#FFFCFC"/>
            <path d="M23 8.5v6h6" fill="#EAE6E6"/>
            <path d="M15 21h10M15 25.5h6" stroke="#A91422" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span>PDF Foundry</span>
        </a>
        <p class="pf-desc">Quietly capable PDF tools for the everyday document work that should be simple.</p>
      </div>

      <nav class="pf-col pf-reveal" style="--r:${r++}" aria-label="Company">
        <h3>Company</h3>
        <ul>${COMPANY.map(l => {
      const href = l.href.startsWith('#')
        ? (typeof window !== 'undefined' && window.location.pathname !== '/' ? '/' + l.href : l.href)
        : (base + l.href).replace(/\/\//g, '/');
      return `<li><a class="pf-link" href="${href}">${l.label}</a></li>`;
    }).join('')}</ul>
      </nav>

      <nav class="pf-col pf-tools-col pf-reveal" style="--r:${r++}" aria-label="PDF tools">
        <h3>PDF Tools</h3>
        <ul>${TOOLS.map(t => `<li><a class="pf-link" href="${t.href.startsWith('#') ? t.href : (base + t.href).replace(/\/\//g, '/')}">${t.name}</a></li>`).join('')}</ul>
      </nav>

      <nav class="pf-col pf-reveal" style="--r:${r++}" aria-label="Social profiles">
        <h3>Connect</h3>
        <ul>${SOCIAL.map(l => `<li><a class="pf-link pf-link--social" href="${l.href}" rel="noopener noreferrer"><span class="pf-link__chip"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${l.path}"/></svg></span>${l.label}</a></li>`).join('')}</ul>
      </nav>
    </div>

    <div class="pf-stage" aria-hidden="true">
      ${OBJECTS.map((o, i) => `<div class="pf-obj pf-obj--${o.cls}" style="--r:${i}" data-mass="${o.mass}" data-rx="${o.rx}" data-ry="${o.ry}" data-rz="${o.rz}"><div class="pf-obj__shadow"></div><div class="pf-obj__body">${o.html}</div></div>`).join('')}
    </div>

    <div class="pf-wordwrap" aria-label="${WORD}">
      <div class="pf-word-box">
        <div class="pf-word" aria-hidden="true">${wordLayers()}<span class="pf-word__front">${WORD}</span></div>
        <button type="button" class="pf-top-btn" aria-label="Back to top">
          <span class="pf-top-btn__text">TOP</span>
          ${TOP_ARROW}
        </button>
      </div>
      <p class="pf-copyright">&copy; ${year} PDF Foundry. All rights reserved.</p>
    </div>
  </div>
</footer>`;
  }

  /* ---------------------------- Component ---------------------------- */
  class PDFFoundryFooter extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      ensureAssets();

      let base = this.getAttribute('data-base');
      base = base == null ? '/' : base;
      if (base && !base.endsWith('/')) base += '/';
      this.innerHTML = template(base);

      // Mark the page the visitor is currently on
      this.querySelectorAll('.pf-col a[href$=".html"]').forEach(a => {
        try { if (new URL(a.href, location.href).pathname === location.pathname) a.setAttribute('aria-current', 'page'); } catch (e) { /* ignore */ }
      });

      this._ac = new AbortController();
      this._init();
    }

    disconnectedCallback() {
      if (!this._ready) return;
      this._ac && this._ac.abort();
      this._io && this._io.disconnect();
      this._ro && this._ro.disconnect();
      cancelAnimationFrame(this._raf);
      this._ready = false;
    }

    _init() {
      const signal = this._ac.signal;
      const footer = this.querySelector('.pf-footer');
      const stage = footer.querySelector('.pf-stage');
      const wrap = footer.querySelector('.pf-wordwrap');
      const word = footer.querySelector('.pf-word');
      const front = footer.querySelector('.pf-word__front');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
      const live = () => !reduce.matches && fine.matches;

      footer.querySelector('.pf-top-btn').addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
      }, { signal });

      /* ---- Unified Sliding Red Box Hover Effect (Company, PDF Tools, Connect) ---- */
      const navCols = footer.querySelectorAll('nav.pf-col');
      navCols.forEach(nav => {
        const ul = nav.querySelector('ul');
        if (!ul) return;

        let box = ul.querySelector('.pf-nav-box');
        if (!box) {
          box = document.createElement('div');
          box.className = 'pf-nav-box';
          box.setAttribute('aria-hidden', 'true');
          ul.prepend(box);
        }

        const links = [...ul.querySelectorAll('.pf-link')];
        let currentLink = null;
        let isSliding = false;

        const updateBox = (link, animate = true) => {
          if (!link) {
            box.style.opacity = '0';
            currentLink = null;
            isSliding = false;
            links.forEach(l => l.classList.remove('is-active-nav'));
            return;
          }

          const ulRect = ul.getBoundingClientRect();
          const linkRect = link.getBoundingClientRect();

          const left = linkRect.left - ulRect.left;
          const top = linkRect.top - ulRect.top;
          const width = linkRect.width;
          const height = linkRect.height;

          if (!animate || reduce.matches) {
            box.style.transition = 'opacity 0.2s ease';
          } else {
            box.style.transition = 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), width 0.28s cubic-bezier(0.16, 1, 0.3, 1), height 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease';
          }

          box.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
          box.style.width = `${Math.round(width)}px`;
          box.style.height = `${Math.round(height)}px`;
          box.style.opacity = '1';

          currentLink = link;
          links.forEach(l => {
            if (l === link) {
              l.classList.add('is-active-nav');
            } else {
              l.classList.remove('is-active-nav');
            }
          });
        };

        links.forEach(link => {
          link.addEventListener('mouseenter', () => {
            const shouldAnimate = isSliding && !!currentLink;
            updateBox(link, shouldAnimate);
            isSliding = true;
          }, { signal });

          link.addEventListener('focus', () => {
            const shouldAnimate = isSliding && !!currentLink;
            updateBox(link, shouldAnimate);
            isSliding = true;
          }, { signal });
        });

        ul.addEventListener('mouseleave', () => {
          updateBox(null);
        }, { signal });

        ul.addEventListener('focusout', (e) => {
          if (!ul.contains(e.relatedTarget)) {
            updateBox(null);
          }
        }, { signal });

        window.addEventListener('resize', () => {
          if (currentLink) updateBox(currentLink, false);
        }, { signal });
      });

      if (reduce.matches || !('IntersectionObserver' in window)) footer.classList.add('is-in');

      /* ---- Wordmark: fit to width (static afterwards) ---- */
      const fit = () => {
        const avail = wrap.clientWidth;
        if (!avail) return;
        wrap.style.setProperty('--fs', '100px');
        const w = front.offsetWidth;
        if (!w) return;
        // Account for extrusion and the compact "TOP ↑" button beside the final 'Y'
        // Reserving symmetrical margin keeps the wordmark centered and prevents overlap
        const reserve = avail > 768 ? 160 : (avail > 480 ? 120 : 90);
        const targetWidth = Math.max(80, avail - reserve);
        const fs = Math.max(18, Math.min(Math.floor(100 * targetWidth * 0.94 / w), 220));
        wrap.style.setProperty('--fs', fs + 'px');
      };

      /* ---- Paper objects: spring physics with mass and inertia ---- */
      const items = [...footer.querySelectorAll('.pf-obj')].map(el => {
        const home = { rx: +el.dataset.rx, ry: +el.dataset.ry, rz: +el.dataset.rz };
        return {
          el, home, mass: +el.dataset.mass,
          body: el.querySelector('.pf-obj__body'),
          shadow: el.querySelector('.pf-obj__shadow'),
          s: { x: 0, y: 0, rx: home.rx, ry: home.ry, rz: home.rz },
          v: { x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
          cx: 0, cy: 0, R: 1
        };
      });
      const ptr = { x: 0, y: 0, on: false };
      let raf = 0;

      const paint = it => {
        const { s } = it;
        it.body.style.transform =
          `translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) rotateZ(${s.rz.toFixed(2)}deg)`;
        const lift = (Math.abs(s.rx - it.home.rx) + Math.abs(s.ry - it.home.ry)) * 0.004;
        it.shadow.style.transform = `translate(${(s.x * 1.15).toFixed(2)}px,${(s.y * 1.15).toFixed(2)}px) scale(${(1 + lift).toFixed(3)})`;
      };
      const measure = () => {
        fit();
        items.forEach(it => {
          it.cx = it.el.offsetLeft + it.el.offsetWidth / 2;
          it.cy = it.el.offsetTop + it.el.offsetHeight / 2;
          it.R = Math.max(it.el.offsetWidth, it.el.offsetHeight) * 0.85 + 36;
        });
      };

      const K_POS = 0.038, C_POS = 0.24, K_ROT = 0.045, C_ROT = 0.26;
      const MAX_PUSH = 18, MAX_TILT = 8;
      const step = () => {
        raf = 0;
        let active = false;
        for (const it of items) {
          const { s, v, home, mass } = it;
          let tx = 0, ty = 0, trx = home.rx, try_ = home.ry;
          if (ptr.on) {
            const dx = it.cx + s.x - ptr.x, dy = it.cy + s.y - ptr.y;
            const d = Math.hypot(dx, dy);
            if (d < it.R) {
              const infl = 1 - d / it.R;
              const k = infl * infl, dd = d || 1;
              tx = (dx / dd) * k * (MAX_PUSH / mass);
              ty = (dy / dd) * k * (MAX_PUSH / mass);
              // the edge nearest the cursor is pressed away
              trx = home.rx + clamp((it.cy - ptr.y) / it.R, -1, 1) * infl * (MAX_TILT / Math.sqrt(mass));
              try_ = home.ry + clamp((ptr.x - it.cx) / it.R, -1, 1) * infl * (MAX_TILT / Math.sqrt(mass));
            }
          }
          const trz = home.rz + v.x * 0.5; // lateral momentum swings the sheet slightly
          v.x += ((tx - s.x) * K_POS / mass - v.x * C_POS); s.x += v.x;
          v.y += ((ty - s.y) * K_POS / mass - v.y * C_POS); s.y += v.y;
          v.rx += ((trx - s.rx) * K_ROT / mass - v.rx * C_ROT); s.rx += v.rx;
          v.ry += ((try_ - s.ry) * K_ROT / mass - v.ry * C_ROT); s.ry += v.ry;
          v.rz += ((trz - s.rz) * K_ROT / mass - v.rz * C_ROT); s.rz += v.rz;
          paint(it);
          if (Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.rx) + Math.abs(v.ry) + Math.abs(v.rz) > 0.004 ||
            Math.abs(tx - s.x) + Math.abs(ty - s.y) > 0.03) active = true;
        }
        if (active) raf = requestAnimationFrame(step);
        this._raf = raf;
      };
      const kick = () => { if (!raf) { raf = requestAnimationFrame(step); this._raf = raf; } };

      if (live()) {
        footer.addEventListener('pointermove', e => {
          if (e.pointerType === 'touch') return;
          const r = stage.getBoundingClientRect();
          ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
          // only wake the simulation when the cursor is near the stage
          if (ptr.y > -140 && ptr.y < r.height + 140) kick();
        }, { signal, passive: true });
        footer.addEventListener('pointerleave', () => { ptr.on = false; kick(); }, { signal, passive: true });
      }

      /* ---- Reveal on scroll (one-time) ---- */
      if (!footer.classList.contains('is-in')) {
        this._io = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return;
          footer.classList.add('is-in');
          this._io.disconnect();
        }, { threshold: 0.08 });
        this._io.observe(footer);
      }

      this._ro = new ResizeObserver(measure);
      this._ro.observe(footer);
      measure();
      items.forEach(paint);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    }
  }

  window.customElements.define(TAG, PDFFoundryFooter);
})();
