/* Built by Visuvate badge: stays hidden while the page's hero / opening header is on screen,
   fades in once it has scrolled away, and hides again when the visitor scrolls back up.
   Mark each page's first section (homepage hero AND inner-page headers) with data-hero.
   Run right after the badge markup (not deferred) so it is hidden before first paint.
   Without JS or IntersectionObserver the badge simply stays visible. */
(() => {
  const badge = document.querySelector('.vv-badge');
  const hero = document.querySelector('[data-hero]');
  if (!badge || !hero || !('IntersectionObserver' in window)) return;
  badge.classList.add('is-held');
  new IntersectionObserver(([entry]) => badge.classList.toggle('is-held', entry.isIntersecting), { threshold: 0.25 })
    .observe(hero);
})();
