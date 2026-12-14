// Fade in [data-reveal] blocks as they scroll into view, staggered within one batch.
(() => {
  const items = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    let order = 0;
    entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
      const scrolledPast = boundingClientRect.bottom < 0;
      if (!isIntersecting && !scrolledPast) return;
      if (isIntersecting) {
        target.style.setProperty('--reveal-delay', `${Math.min(order, 6) * 90}ms`);
        order += 1;
      }
      target.classList.add('is-in');
      observer.unobserve(target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  items.forEach((el) => observer.observe(el));
})();
