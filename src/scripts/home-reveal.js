// Gentle fade-in for homepage sections. Skipped when motion is reduced or unsupported.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion && 'IntersectionObserver' in window) {
  const items = document.querySelectorAll('.home-reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  items.forEach((item) => {
    // Anything already on screen at load shows immediately (no flash on the hero).
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight) item.classList.add('is-in');
    else observer.observe(item);
  });
  document.documentElement.classList.add('home-reveal-ready');
}
