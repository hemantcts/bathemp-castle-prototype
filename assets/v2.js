/* Homepage variation 2 (bathemp-v2.html): plain-JS port of the design file's behaviour.
   Intro doors, mega menus, hero clip-path, brand marquee, sticky horizontal category scroll, parallax,
   reveal-on-scroll with counters, and the inquiry form. Respects prefers-reduced-motion. */
(() => {
  const root = document.getElementById('v2'); if (!root) return;
  const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => Math.max(0, Math.min(1, v));

  /* ---------- intro: navy doors open once per visit ---------- */
  const intro = q('[data-intro]');
  // client review: show the doors on every load. For launch, switch back to once per visit:
  // let seen = false; try { seen = !!sessionStorage.getItem('be-intro-seen'); } catch (e) {}
  const seen = false;
  if (intro && !seen && !reduced) {
    intro.hidden = false; document.documentElement.style.overflow = 'hidden';
    let entering = false, timer;
    const go = e => { if (e && e.type === 'keydown' && !['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) return; enter(); };
    const off = () => { clearTimeout(timer); ['wheel', 'touchmove', 'keydown'].forEach(t => removeEventListener(t, go)); };
    const show = (el, d, dur) => { if (!el) return; el.style.transition = `opacity ${dur}ms cubic-bezier(.2,.7,.2,1) ${d}ms, transform ${dur}ms cubic-bezier(.2,.7,.2,1) ${d}ms`; el.style.opacity = '1'; el.style.transform = 'none'; };
    const enter = () => {
      if (entering) return; entering = true; off();
      const done = () => { document.documentElement.style.overflow = ''; try { sessionStorage.setItem('be-intro-seen', '1'); } catch (e) {} intro.remove(); };
      const c = intro.querySelector('[data-intro-center]'), seam = intro.querySelector('[data-intro-seam]');
      if (c) { c.style.transition = 'opacity .3s ease'; c.style.opacity = '0'; c.style.pointerEvents = 'none'; }
      intro.querySelectorAll('[data-intro-panel],[data-intro-handle]').forEach(e => { e.style.transition = 'opacity .35s ease'; e.style.opacity = '1'; });
      if (seam) { seam.style.transition = 'transform .35s ease, opacity .2s ease'; seam.style.transform = 'scaleY(1)'; setTimeout(() => { seam.style.opacity = '0'; }, 450); }
      const t = 'transform 1s cubic-bezier(.65,0,.2,1) .45s, box-shadow 1s ease .45s';
      const l = intro.querySelector('[data-intro-door="l"]'), r = intro.querySelector('[data-intro-door="r"]');
      if (l) { l.style.transition = t; l.style.transform = 'rotateY(-104deg)'; l.style.boxShadow = '40px 0 80px rgba(12,18,28,.5)'; }
      if (r) { r.style.transition = t; r.style.transform = 'rotateY(104deg)'; r.style.boxShadow = '-40px 0 80px rgba(12,18,28,.5)'; }
      setTimeout(done, 1500);
    };
    intro.querySelector('[data-enter]')?.addEventListener('click', enter);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      show(intro.querySelector('[data-intro-logos]'), 100, 600); show(intro.querySelector('[data-intro-cta]'), 500, 500);
      timer = setTimeout(enter, 7000);
      ['wheel', 'touchmove', 'keydown'].forEach(t => addEventListener(t, go, { passive: true }));
    }));
  } else if (intro) intro.remove();

  /* ---------- mega menus ---------- */
  const mega = q('[data-mega]'), cols = q('[data-mega-cols]'), M = window.V2_MENUS || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const openMenu = k => {
    const m = M[k]; if (!m || !mega || innerWidth < 820) return;
    const list = l => l.map(([t, u]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(''), p = m.promo;
    cols.innerHTML = m.cols.map(c => `<div class="mcol">${(c.g || [c]).map(g => `<div class="mh">${g.u ? `<a href="${esc(g.u)}">${esc(g.h)}</a>` : esc(g.h)}</div>${list(g.links)}`).join('')}</div>`).join('')
      + (p ? `<div class="mpromo${p.foot ? ' foot' : ''}">${p.img ? `<img alt="" src="${esc(p.img)}">` : ''}<b>${esc(p.h)}</b>${p.p ? `<p>${esc(p.p)}</p>` : ''}${list(p.links.map(([t, u]) => [t + '\u00a0→', u]))}</div>` : '');
    const f = q('[data-mega-feat]'); f.href = m.href; q('[data-mega-label]').textContent = m.feat; const im = q('[data-mega-img]'); if (im) im.style.backgroundImage = `url(${m.img})`;
    mega.hidden = false;
  };
  const closeMenu = () => { if (mega) mega.hidden = true; };
  qa('[data-menu]').forEach(a => {
    const k = a.dataset.menu;
    a.addEventListener('mouseenter', () => openMenu(k)); a.addEventListener('focus', () => openMenu(k));
    a.addEventListener('click', e => { if (innerWidth < 820) return; if (mega.hidden || cols.dataset.k !== k) { e.preventDefault(); openMenu(k); cols.dataset.k = k; } });
  });
  qa('[data-close-menu]').forEach(el => el.addEventListener(el.tagName === 'A' ? 'mouseenter' : 'mouseleave', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- reveal on scroll + counters ---------- */
  const count = el => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if (!reduced) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const e = en.target; e.style.opacity = '1'; e.style.transform = 'none'; io.unobserve(e);
      e.querySelectorAll('[data-count]').forEach(count);
    }), { threshold: 0.15 });
    qa('[data-reveal]').forEach((e, i) => {
      if (e.getBoundingClientRect().top < innerHeight * 0.9) return;
      e.style.opacity = '0'; e.style.transform = 'translateY(36px)';
      e.style.transition = 'opacity .9s cubic-bezier(.2,.7,.2,1), transform .9s cubic-bezier(.2,.7,.2,1)';
      e.style.transitionDelay = (i % 3) * 90 + 'ms';
      io.observe(e);
    });
  }

  /* ---------- scroll-driven scenes ---------- */
  const v = q('[data-hero-video]'); if (v) { v.muted = true; v.play().catch(() => {}); }
  const frame = () => {
    const vh = innerHeight, vw = innerWidth, mobile = vw < 820, on = !reduced && !mobile, hd = q('header'), hh = hd ? hd.offsetHeight : 0;
    const scene = q('[data-hero-scene]'), media = q('[data-hero-media]');
    if (scene && media) {
      const st = media.parentElement; if (!mobile) { st.style.top = hh + 'px'; st.style.height = (vh - hh) + 'px'; }
      const r = scene.getBoundingClientRect(), p = on ? clamp((hh - r.top) / (r.height - (vh - hh)) / 0.7) : 1, k = 1 - p;
      const side = vw < 700 ? 12 : 40; // narrower frame on phones
      media.style.clipPath = `inset(${k * 16}px ${k * side}px ${k * 24}px round ${k * 22}px)`;
    }
    /* client feedback 3: walk in through the front door. The photo zooms on the door while the showroom opens up inside the door frame. */
    if (hd) root.style.setProperty('--hh', hh + 'px');
    qa('[data-walk]').forEach(w => {
      // text taller than the pinned screen (short phones, phones on their side): show the section without the scroll effect
      const btns = w.querySelector('.v2btns'), need = btns ? w.querySelector('.v2slides').offsetHeight + btns.offsetHeight + hh + 110 : w.querySelector('.tx').offsetHeight + hh;
      const still = reduced || need > vh; w.classList.toggle('still', still);
      if (still) { w.querySelectorAll('[data-walk-out],[data-walk-in],[data-walk-txt]').forEach(e => { e.style.cssText = ''; }); return; }
      const st = w.querySelector('.stage'), W = st.clientWidth, H = st.clientHeight, r = w.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const p = clamp(((parseFloat(getComputedStyle(st).top) || 0) - r.top) / (r.height - H)), z = clamp(p / 0.72), ez = z * z * (3 - 2 * z);
      // the door inside the photo (left top right bottom, photo width height), placed like object-fit:cover at 45% 0. Default: store-bath-1800.webp
      const [x0, y0, x1, y1, iw, ih] = (w.dataset.door || '516 235 642 382 1280 720').split(' ').map(Number), k = Math.max(W / iw, H / ih), x = (W - iw * k) * 0.45, y = 0;
      const dl = x + x0 * k, dr = x + x1 * k, dt = y + y0 * k, db = y + y1 * k, cx = (dl + dr) / 2, cy = (dt + db) / 2;
      const s = Math.max(cx / (cx - dl), (W - cx) / (dr - cx), cy / (cy - dt), (H - cy) / (db - cy)) ** ez, px = n => Math.max(0, n) + 'px';
      const out = w.querySelector('[data-walk-out]'), ins = w.querySelector('[data-walk-in]'), txt = w.querySelector('[data-walk-txt]'), hint = w.querySelector('[data-walk-hint]');
      out.style.transformOrigin = `${cx}px ${cy}px`; out.style.transform = `scale(${s})`;
      ins.style.clipPath = `inset(${px(cy - (cy - dt) * s)} ${px(W - cx - (dr - cx) * s)} ${px(H - cy - (db - cy) * s)} ${px(cx - (cx - dl) * s)})`;
      ins.style.opacity = clamp((z - 0.06) / 0.3); ins.firstElementChild.style.transform = `scale(${1.3 - 0.3 * ez})`;
      if (hint) hint.style.opacity = 1 - clamp(p / 0.15);
      if (txt) { const o = clamp((p - 0.7) / 0.18); txt.style.opacity = o; txt.style.visibility = o ? 'visible' : 'hidden'; }
    });
    /* client feedback 4: kitchen photo opens from a framed picture to full width */
    qa('[data-grow]').forEach(w => {
      if (reduced) { w.classList.add('still'); return; }
      const st = w.querySelector('.stage'), r = w.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const p = clamp((hh - r.top) / (r.height - st.clientHeight)), z = clamp(p / 0.6), e = 1 - z * z * (3 - 2 * z), f = w.querySelector('[data-grow-frame]'), t = w.querySelector('[data-grow-txt]'), o = clamp((p - 0.5) / 0.2);
      f.style.clipPath = `inset(${12 * e}% ${(mobile ? 9 : 19) * e}% round ${18 * e}px)`; f.firstElementChild.style.transform = `scale(${1 + 0.12 * e})`;
      t.style.opacity = o; t.style.visibility = o ? 'visible' : 'hidden';
    });
    const mq = q('[data-marquee]');
    if (mq) { const r = mq.getBoundingClientRect(); mq.style.transform = !reduced ? `translateX(${-clamp((vh - r.top) / (vh + r.height)) * Math.max(0, mq.scrollWidth - vw + 80)}px)` : ''; }
    const hs = q('[data-hscroll]'), tr = q('[data-hscroll-track]'), bar = q('[data-hscroll-bar]');
    if (hs && tr && mobile) { tr.style.transform = ''; }
    else if (hs && tr) {
      const pin = tr.parentElement; pin.style.top = hh + 'px'; pin.style.height = (vh - hh) + 'px';
      const r = hs.getBoundingClientRect(), p = clamp((hh - r.top) / (r.height - (vh - hh))), dist = Math.max(0, tr.scrollWidth - vw);
      tr.style.transform = `translateX(${-p * dist}px)`;
      if (bar) bar.style.transform = `scaleX(${0.08 + p * 0.92})`;
    }
    qa('[data-parallax]').forEach(img => {
      if (!on) { img.style.transform = ''; return; }
      const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const kk = parseFloat(img.dataset.parallax), c = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = `translateY(${-c * kk * r.height}px)`;
    });
  };
  let raf = 0; const onScroll = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame();

  /* ---------- inquiry form (prototype: shows the thank-you, sends nothing) ---------- */
  qa('[data-chip]').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on));
    b.style.background = on ? '#f7f4ef' : 'transparent'; b.style.color = on ? '#13243b' : '#f7f4ef'; b.style.borderColor = on ? '#f7f4ef' : 'rgba(247,244,239,.35)';
  }));
  const form = q('[data-inquiry]');
  if (form) form.addEventListener('submit', e => { e.preventDefault(); form.hidden = true; const s = q('[data-sent]'); if (s) s.hidden = false; });

  /* ---------- client feedback 1: header over the hero video, hero messages, newsletter ---------- */
  const hd = q('#v2 header'), heroSec = q('#top[data-overlay]');
  if (hd && heroSec) {
    const fit = () => { heroSec.style.marginTop = -hd.offsetHeight + 'px'; };
    const tick = () => hd.classList.toggle('v2solid', scrollY > 30 || !!(mega && !mega.hidden));
    fit(); tick(); addEventListener('resize', fit); addEventListener('scroll', tick, { passive: true });
    if (mega) new MutationObserver(tick).observe(mega, { attributes: true, attributeFilter: ['hidden'] });
  } else if (hd) hd.classList.add('v2solid');
  const slides = qa('[data-slide]'), dots = qa('[data-dot]'); let si = 0, timer = 0;
  const show = i => {
    si = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { const on = k === si; s.style.opacity = on ? '1' : '0'; s.style.transform = on ? 'none' : 'translateY(14px)'; s.style.visibility = on ? 'visible' : 'hidden'; s.setAttribute('aria-hidden', String(!on)); });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === si)));
  };
  const restart = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => show(si + 1), 6500); };
  if (slides.length > 1) { dots.forEach((d, k) => d.addEventListener('click', () => { show(k); restart(); })); show(0); restart(); }
  qa('[data-news]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); f.outerHTML = '<p style="margin:0;color:#fff;font-size:15px">Thank you, you’re on the list.</p>'; })); // prototype: sends nothing

  /* ---------- client feedback 2: category / best seller tabs, phone menu ---------- */
  const tabs = qa('[data-tab]'), pick = t => tabs.forEach(b => {
    const on = b === t; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const n = tabs[(i + 1) % tabs.length]; pick(n); n.focus(); }); // two tabs: both arrows go to the other one
  });
  const prices = () => { if (window.G) qa('[data-price]').forEach(p => { p.innerHTML = window.G.money(+p.dataset.price); }); };
  document.addEventListener('cur:change', prices); prices();
  // the slide-out menu comes from group.js with the variation 1 menu: show this page's menu instead
  const panel = document.querySelector('#drawer .panel'), navLinks = qa('header nav > a');
  if (panel && navLinks.length) {
    panel.querySelectorAll(':scope > details, :scope > .lnk').forEach(x => x.remove());
    panel.insertAdjacentHTML('beforeend', navLinks.map(a => {
      const t = esc(a.textContent.trim()), m = M[a.dataset.menu];
      return m ? `<details><summary>${t}</summary>${[...m.cols.flatMap(c => c.g || [c]), ...(m.promo ? [m.promo] : [])].map(c => `<ul>${c.u ? `<li><a href="${esc(c.u)}">${esc(c.h)}</a></li>` : ''}${c.links.map(([x, y]) => `<li><a href="${esc(y)}">${esc(x)}</a></li>`).join('')}</ul>`).join('')}<ul><li><a href="${esc(m.href)}"><b>${esc(m.feat)} →</b></a></li></ul></details>` : `<a class="lnk" href="${esc(a.getAttribute('href'))}">${t}</a>`;
    }).join(''));
    panel.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) document.getElementById('drawer').classList.remove('on'); });
  }
})();
