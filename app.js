(function () {
  'use strict';

  /* ============================================================
     BRAND — change these lines only.
     ============================================================ */
  const SITE = {
    brand: 'KAYAN',
    // three options, pick with tagline: 0 | 1 | 2  (or ?tagline=1 in the URL)
    taglines: [
      'Everyday essentials, cut clean.',
      'Built to be worn, not saved.',
      'Fewer pieces, made better.',
    ],
    tagline: 0,
    email: 'hello@kayan.example',
  };
  /* ============================================================ */

  const params = new URLSearchParams(location.search);
  const BRAND = (params.get('brand') || SITE.brand).toUpperCase();
  const TAGLINE = SITE.taglines[Number(params.get('tagline') ?? SITE.tagline)] || SITE.taglines[0];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- logo mark (geometric N) ---------- */
  const LOGO = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="1.25" y="1.25" width="61.5" height="61.5" rx="15" stroke="currentColor" stroke-width="2.5"/>
    <path d="M21 15V49M43 15L25 32L43 49" stroke="currentColor" stroke-width="5" stroke-linecap="square" stroke-linejoin="miter"/>
  </svg>`;
  $$('[data-logo]').forEach(el => { el.innerHTML = LOGO; });

  /* ---------- brand text everywhere ---------- */
  $$('[data-brand]').forEach(el => { el.textContent = BRAND; });
  $$('[data-tagline]').forEach(el => { el.textContent = TAGLINE; });
  $$('[data-email]').forEach(el => {
    el.textContent = SITE.email;
    el.setAttribute('href', 'mailto:' + SITE.email);
  });
  document.title = BRAND + ' — ' + TAGLINE.replace(/\.$/, '');

  /* ---------- contour background (generated, no images) ---------- */
  function contours() {
    const host = $('#contours');
    const cx = 500, cy = 500, rings = 26;
    let d = '';
    for (let r = 0; r < rings; r++) {
      const base = 70 + r * 17.5;
      const wob = 4 + r * 0.9;
      let p = '';
      for (let a = 0; a <= 360; a += 6) {
        const rad = (a * Math.PI) / 180;
        const rr = base + Math.sin(rad * 3 + r * 0.42) * wob + Math.cos(rad * 2 - r * 0.3) * wob * 0.7;
        const x = cx + Math.cos(rad) * rr * 1.15;
        const y = cy + Math.sin(rad) * rr;
        p += (a === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      d += p + 'Z';
    }
    host.innerHTML = `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><path d="${d}"/></svg>`;
  }

  /* ---------- fit the wordmark inside the frame ---------- */
  const nameEl = $('.name');
  const nameCtx = document.createElement('canvas').getContext('2d');
  function fitName() {
    if (!nameEl) return;
    const vw = document.documentElement.clientWidth;
    const stage = nameEl.parentElement;
    const REF = 200;
    nameCtx.font = '900 ' + REF + 'px Cairo, system-ui, -apple-system, "Segoe UI", sans-serif';
    let ink = 0;
    $$('.l1, .l2', nameEl).forEach(el => {
      const txt = el.textContent.trim(); if (!txt) return;
      const m = nameCtx.measureText(txt);
      const w = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) || m.width;
      ink = Math.max(ink, w, m.width);
    });
    if (!ink) return;
    const availW = Math.min(vw * 0.84, stage.clientWidth) * 0.985;
    const availH = Math.min(window.innerHeight * (vw < 560 ? 0.5 : 0.52), 560);
    const lines = $$('.l1, .l2', nameEl).filter(el => el.textContent.trim()).length || 1;
    const byW = REF * availW / ink;
    const byH = availH / lines / 1.04;
    const size = Math.max(24, Math.min(byW, byH, 300));
    nameEl.style.maxWidth = Math.round(availW) + 'px';
    nameEl.style.marginInline = 'auto';
    nameEl.style.fontSize = size.toFixed(1) + 'px';
  }
  let fitRaf = 0;
  addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitName); }, { passive: true });
  addEventListener('orientationchange', () => setTimeout(fitName, 120));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitName);
    if (document.fonts.load) document.fonts.load('900 200px Inter').then(fitName).catch(() => {});
  }

  /* ---------- collection ---------- */
  const pieces = [
    { name: 'The Heavy Tee', cat: 'Essentials', price: '$68', img: 'assets/product-tee.jpg' },
    { name: 'Wool Overcoat', cat: 'Outerwear', price: '$240', img: 'assets/product-overcoat.jpg' },
    { name: 'Cotton Trench', cat: 'Outerwear', price: '$210', img: 'assets/product-trench.jpg' },
    { name: 'Linen Trouser', cat: 'Tailoring', price: '$120', img: 'assets/product-trouser.jpg' },
    { name: 'Knit Crew', cat: 'Knitwear', price: '$145', img: 'assets/product-knit.jpg' },
    { name: 'Canvas Tote', cat: 'Accessories', price: '$60', img: 'assets/product-tote.jpg' },
  ];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  $('#grid').innerHTML = pieces.map((p, i) => `
    <a class="product reveal" href="#collection" style="transition-delay:${Math.min(i, 5) * 45}ms">
      <span class="ph ph-45"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></span>
      <span class="p-meta"><span class="p-name">${esc(p.name)}</span><span class="p-price">${esc(p.price)}</span></span>
      <span class="p-cat">${esc(p.cat)}</span>
    </a>`).join('');

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: .1 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- cube follows the pointer ---------- */
  const mini = $('#mini3d'), cube = $('#cube');
  if (mini && cube && !reduce) {
    let rx = 0, ry = 0, trx = 0, try_ = 0, raf = 0;
    const tick = () => {
      rx += (trx - rx) * .08; ry += (try_ - ry) * .08;
      cube.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      if (Math.abs(trx - rx) > .1 || Math.abs(try_ - ry) > .1) raf = requestAnimationFrame(tick);
    };
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = mini.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      trx = -dy * 26; try_ = dx * 26;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    mini.addEventListener('pointerenter', () => { cube.style.animationPlayState = 'paused'; });
    mini.addEventListener('pointerleave', () => { cube.style.animationPlayState = 'running'; });
  }

  /* ---------- newsletter (opens the mail app — no backend) ---------- */
  const news = $('#news'), note = $('#news-note');
  if (news) {
    news.addEventListener('submit', e => {
      e.preventDefault();
      const email = $('#news-email').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        note.textContent = 'That email does not look right.';
        $('#news-email').focus();
        return;
      }
      note.textContent = 'Opening your mail app to finish the sign-up.';
      location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent('Newsletter sign-up') + '&body=' + encodeURIComponent('Please add ' + email + ' to the list.');
    });
  }

  /* ---------- nav border on scroll ---------- */
  const top = $('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 16);
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- boot ---------- */
  contours();
  fitName();
  $('#year').textContent = new Date().getFullYear();
  onScroll();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', id);
  }));
})();
