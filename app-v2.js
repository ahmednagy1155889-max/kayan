/* ------------------------------------------------------------------
   KAYAN — site config.
   Change the brand, the tagline or the contact details here only.
   ?brand=NAME and ?tagline=0|1|2 work as URL overrides for previews.
------------------------------------------------------------------ */
const SITE = {
  brand: 'KAYAN',
  taglines: [
    'Everyday essentials, cut clean.',
    'Built to be worn, not saved.',
    'Fewer pieces, made better.'
  ],
  tagline: 0,
  email: 'hello@kayan.example',
  instagram: '#'            // real profile URL goes here
};

/* ---------------- apply config ---------------- */
(function applyConfig(){
  const params = new URLSearchParams(location.search);
  const brand = (params.get('brand') || SITE.brand).trim() || SITE.brand;
  const ti = params.has('tagline') ? Number(params.get('tagline')) : SITE.tagline;
  const tagline = SITE.taglines[ti] || SITE.taglines[0];

  document.querySelectorAll('[data-brand]').forEach(el => { el.textContent = brand; });
  document.querySelectorAll('[data-tagline]').forEach(el => { el.textContent = tagline; });
  document.querySelectorAll('[data-email]').forEach(el => {
    el.textContent = el.tagName === 'A' ? SITE.email : el.textContent;
    if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + SITE.email);
  });
  document.querySelectorAll('[data-instagram]').forEach(el => el.setAttribute('href', SITE.instagram));

  document.title = brand + ' — Studio 01';
})();

/* ---------------- intro overlay ---------------- */
window.addEventListener('load', () => {
  const intro = document.getElementById('intro');
  if (!intro) return;
  window.setTimeout(() => intro.remove(), 1800);
});

/* ---------------- scroll reveals ---------------- */
(function reveals(){
  const targets = document.querySelectorAll('.section-head, .product, .editorial, .look, .story-copy, .story-media, .contact h2, .news');
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  targets.forEach(el => { el.classList.add('reveal'); io.observe(el); });
})();

/* ---------------- newsletter ---------------- */
(function newsletter(){
  const form = document.getElementById('news');
  const note = document.getElementById('news-note');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('news-email');
    const value = (input.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      note.textContent = 'That email address does not look right.';
      input.focus();
      return;
    }
    note.textContent = 'Opening your mail app to confirm…';
    const subject = encodeURIComponent(SITE.brand + ' — newsletter');
    const body = encodeURIComponent('Please add ' + value + ' to the ' + SITE.brand + ' newsletter.');
    window.location.href = 'mailto:' + SITE.email + '?subject=' + subject + '&body=' + body;
    window.setTimeout(() => { note.textContent = 'Thanks — we will add you to the list.'; }, 600);
  });
})();
