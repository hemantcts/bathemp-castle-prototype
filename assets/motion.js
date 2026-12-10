/* Motion layer (GSAP 3 + ScrollTrigger): gives the group sites their own feel next to Bliss.
   Everything here is decoration: content and links work the same with it switched off,
   and nothing runs for visitors who ask for reduced motion. */
(() => {
  if (window.__motion || !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.__motion = true; // run once even if the script is included twice
  const { gsap } = window; gsap.registerPlugin(window.ScrollTrigger);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EASE = 'power3.out';
  // run fn once when el is on screen; nothing is hidden before that, so content can never get stuck invisible
  const onView = (el, fn) => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
  };

  // split a heading into words wrapped in masks so they can rise into place
  const splitWords = el => {
    if (el.dataset.split) return $$('.w>i', el);
    el.dataset.split = '1';
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const w = document.createElement('span'); w.className = 'w'; const i = document.createElement('i'); i.textContent = t; w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'SVG') walk(n);
    });
    walk(el);
    return $$('.w>i', el);
  };

  /* ---------- header slider: photo eases in, copy rises line by line on every slide ---------- */
  const playSlide = s => {
    if (!s) return;
    const img = s.querySelector('img'), copy = s.querySelector('.copy');
    if (img) gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 7, ease: 'power2.out', overwrite: true });
    if (!copy) return;
    const h = copy.querySelector('h1,h2'); const words = h ? splitWords(h) : [];
    const tl = gsap.timeline();
    tl.fromTo(copy.querySelector('.eyebrow'), { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: .7, ease: EASE })
      .fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: .9, stagger: .06, ease: 'power4.out' }, '-=.4')
      .fromTo(copy.querySelectorAll('p,.btn'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .7, stagger: .08, ease: EASE }, '-=.55');
  };
  const hero = document.querySelector('.hero');
  if (hero) {
    playSlide(hero.querySelector('.slide.on'));
    new MutationObserver(ms => ms.forEach(m => { if (m.target.classList.contains('on') && m.oldValue && !m.oldValue.includes('on')) playSlide(m.target); }))
      .observe(hero, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  }

  /* ---------- section titles: words rise, burgundy rule draws ---------- */
  $$('.sh').forEach(sh => {
    const h = sh.querySelector('h2'); if (!h) return;
    const rule = sh.querySelector('div');
    onView(sh, () => {
      const words = splitWords(h);
      gsap.timeline()
        .from(words, { yPercent: 110, duration: .9, stagger: .05, ease: 'power4.out' })
        .fromTo(rule, { '--rule': 0 }, { '--rule': 1, duration: .9, ease: 'power2.inOut' }, '-=.5')
        .from(sh.querySelectorAll('.more, p'), { autoAlpha: 0, y: 10, duration: .6, ease: EASE, clearProps: 'all' }, '-=.6');
    });
  });

  /* ---------- photo cards: image opens from the bottom, card rises; staggered per row ---------- */
  const groups = ['.tiles', '.catrow', '.proj', '.projlist', '.posts', '.onestop', '.cquotes', '.trust', '.igrail', '.cattiles', '.subtiles', '.promocards', '.steps', '.stats-row'];
  groups.forEach(sel => $$(sel).forEach(g => {
    const items = [...g.children]; if (!items.length) return;
    onView(g, () => {
      gsap.from(items, { autoAlpha: 0, y: 40, duration: .9, stagger: .09, ease: EASE, clearProps: 'opacity,visibility,transform' });
      const imgs = items.map(i => i.querySelector('img')).filter(Boolean);
      gsap.fromTo(imgs, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, stagger: .09, ease: 'power3.inOut', clearProps: 'clipPath' });
    });
  }));

  /* ---------- split bands: copy slides in, photo drifts (parallax) ---------- */
  $$('.split, .visit').forEach(b => {
    const img = b.querySelector('.media img');
    if (img) gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } });
    const body = b.querySelector('.body') || b.querySelector(':scope > div:not(.media):not(.ytbox)');
    if (body) onView(body, () => gsap.from(body.children, { autoAlpha: 0, x: 30, duration: .8, stagger: .08, ease: EASE, clearProps: 'opacity,visibility,transform' }));
  });

  /* ---------- featured brands: slow endless marquee (pauses on hover) ---------- */
  const startMarquee = () => {
    $$('.brandsec .logos').forEach(row => {
      if (row.dataset.marquee || row.children.length < 3) return;
      row.dataset.marquee = '1';
      const track = document.createElement('div'); track.className = 'mq-track';
      [...row.children].forEach(c => track.append(c));
      const copy = track.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); $$('a', copy).forEach(a => a.tabIndex = -1);
      row.append(track, copy); row.classList.add('mq');
      const tw = gsap.to([track, copy], { xPercent: -100, duration: 38, ease: 'none', repeat: -1 });
      row.addEventListener('mouseenter', () => tw.timeScale(.15)); row.addEventListener('mouseleave', () => tw.timeScale(1));
    });
  };
  // logos are filled in by group.js; wait for them
  const lg = document.querySelector('.brandsec .logos');
  if (lg) { if (lg.children.length) startMarquee(); else new MutationObserver((_, o) => { if (lg.children.length) { o.disconnect(); setTimeout(startMarquee, 50); } }).observe(lg, { childList: true }); }

  /* ---------- numbers count up once on screen ---------- */
  $$('[data-count]').forEach(el => onView(el, () => { const n = +el.dataset.count, o = { v: 0 }; gsap.to(o, { v: n, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = el.dataset.dec ? o.v.toFixed(1) : Math.round(o.v); } }); }));

  /* ---------- buttons: slight magnetic pull on pointer devices ---------- */
  if (matchMedia('(hover:hover)').matches) $$('.btn').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .3, duration: .4, ease: 'power2.out' }); });
    b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }));
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
