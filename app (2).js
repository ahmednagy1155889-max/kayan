(function () {
  'use strict';

  /* ============================================================
     BRAND — change these lines only.
     ============================================================ */
  const SITE = {
    brand: 'AHMED',            // ← the one variable: 'AHMED' or 'A. NAGY'
    taglines: [
      'Menswear, made in small runs.',
      'Cut clean. Built to be worn.',
      'Fewer pieces, made properly.',
    ],
    tagline: 0,                 // 0 | 1 | 2  (or ?tagline=1 in the URL)
    email: 'hello@ahmed.example',
  };
  /* ============================================================ */

  const params = new URLSearchParams(location.search);
  const BRAND = (params.get('brand') || SITE.brand).toUpperCase();
  const TAGLINE = SITE.taglines[Number(params.get('tagline') ?? SITE.tagline)] || SITE.taglines[0];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- monogram A ---------- */
  const LOGO = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="1.25" y="1.25" width="61.5" height="61.5" rx="15" stroke="currentColor" stroke-width="2.5"/>
    <path d="M18 49 32 15 46 49M22.7 37.5h18.6" stroke="currentColor" stroke-width="5" stroke-linecap="square" stroke-linejoin="miter"/>
  </svg>`;
  $$('[data-logo]').forEach(el => { el.innerHTML = LOGO; });

  /* ---------- brand + tagline text ---------- */
  $$('[data-brand]').forEach(el => { el.textContent = BRAND; });
  $$('[data-tagline]').forEach(el => { el.textContent = TAGLINE; });
  $$('[data-email]').forEach(el => { el.setAttribute('href', 'mailto:' + SITE.email); });
  $$('[data-email-text]').forEach(el => { el.textContent = SITE.email; });
  document.title = BRAND + ' — ' + TAGLINE.replace(/\.$/, '');

  /* ---------- wordmark letters ---------- */
  const esc = c => String(c).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  function renderName() {
    if (!nameEl) return;
    nameEl.setAttribute('aria-label', BRAND);
    nameEl.innerHTML = [...BRAND].map((c, i) => c === ' '
      ? '<span class="sp" aria-hidden="true"></span>'
      : '<span class="ch"><span style="animation-delay:' + (0.14 + i * 0.05).toFixed(2) + 's">' + esc(c) + '</span></span>'
    ).join('');
  }

  /* ---------- contour field ---------- */
  function contours() {
    const host = $('#contours');
    if (!host) return;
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

  /* ---------- fit the wordmark to the frame ---------- */
  const nameEl = $('.name');
  const measure = document.createElement('canvas').getContext('2d');
  function fitName() {
    if (!nameEl) return;
    const word = BRAND.replace(/\s+/g, ' ');
    const REF = 200;
    measure.font = '900 ' + REF + 'px Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
    const m = measure.measureText(word);
    const ink = Math.max(m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 0, m.width);
    if (!ink) return;
    const heroPad = parseFloat(getComputedStyle(nameEl.parentElement).paddingLeft) || 0;
    const frame = nameEl.parentElement.clientWidth - heroPad * 2;
    const availW = Math.min(frame, nameEl.parentElement.getBoundingClientRect().width) * 0.995;
    const vh = window.innerHeight;
    const availH = Math.min(vh * (window.innerWidth < 620 ? 0.17 : 0.36), 420);
    const byW = (REF * availW) / ink;
    const byH = availH / 0.86;
    const size = Math.max(38, Math.min(byW, byH));
    nameEl.style.fontSize = size.toFixed(1) + 'px';
  }
  let fitRaf = 0;
  addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitName); }, { passive: true });
  addEventListener('orientationchange', () => setTimeout(fitName, 140));
  if (document.fonts) {
    if (document.fonts.ready) document.fonts.ready.then(fitName);
    if (document.fonts.load) document.fonts.load('900 200px Inter').then(fitName).catch(() => {});
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = Math.min(i % 6, 5) * 55 + 'ms';
    io.observe(el);
  });

  /* ---------- newsletter (opens the mail app — no backend) ---------- */
  const news = $('#news'), note = $('#news-note');
  if (news) {
    news.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#news-email');
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        note.textContent = 'That email does not look right.';
        input.focus();
        return;
      }
      note.textContent = 'Opening your mail app to finish the sign-up.';
      location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent('Newsletter sign-up') + '&body=' + encodeURIComponent('Please add ' + email + ' to the list.');
    });
  }

  /* ---------- nav border on scroll ---------- */
  const top = $('.top');
  const onScroll = () => { if (top) top.classList.toggle('scrolled', scrollY > 16); };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- smooth anchors ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', id);
  }));

  /* ---------- boot ---------- */
  contours();
  renderName();
  fitName();
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
  onScroll();
})();
