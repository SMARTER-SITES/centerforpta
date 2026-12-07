// Scroll-linked reveal for the homepage quote (EN and SR).
// Words brighten one by one as the quote scrolls through the viewport.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('[data-quote]').forEach((section) => {
  if (reduceMotion) return;

  const text = section.querySelector('.quote-text');
  const words = section.querySelectorAll('.quote-word');
  const iconPaths = section.querySelectorAll('.quote-icon path');
  const author = section.querySelector('.quote-author');
  const leaf = section.querySelector('.quote-leaf');

  // Words: dim at first, then light up in reading order while scrolling.
  gsap.set(words, { opacity: 0.16, y: 8 });
  gsap.to(words, {
    opacity: 1,
    y: 0,
    stagger: 0.1,
    ease: 'none',
    scrollTrigger: {
      trigger: text,
      start: 'top 82%',
      end: 'bottom 50%',
      scrub: 0.7
    }
  });

  // Leaf icon draws itself in.
  iconPaths.forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
  });
  gsap.to(iconPaths, {
    strokeDashoffset: 0,
    duration: 1.6,
    ease: 'power2.out',
    stagger: 0.2,
    scrollTrigger: { trigger: section, start: 'top 75%' }
  });

  // Author lines grow toward the name, and the name settles in.
  if (author) {
    const authorTrigger = { trigger: author, start: 'top 92%' };
    gsap.from(author.querySelectorAll('.quote-line'), {
      scaleX: 0,
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: authorTrigger
    });
    gsap.from(author.querySelector('.quote-name'), {
      opacity: 0,
      y: 10,
      letterSpacing: '0.42em',
      duration: 1.3,
      ease: 'power3.out',
      scrollTrigger: authorTrigger
    });
  }

  // Background leaf drifts slowly with the scroll.
  if (leaf) {
    gsap.to(leaf, {
      yPercent: 35,
      rotate: 172,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }
});
