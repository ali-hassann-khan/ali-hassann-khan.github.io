import { useEffect, useLayoutEffect } from 'react';
import type { RefObject } from 'react';

const reducedMotion = '(prefers-reduced-motion: reduce)';

export function useScrollReveals() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const preference = window.matchMedia(reducedMotion);
    const elements = Array.from(document.querySelectorAll<HTMLElement>(
      '.section, .section-heading, .project-row, .publication, .experience-row, .about-grid, .contact > div, .footer',
    ));
    const seen = new WeakSet<Element>();
    let observer: IntersectionObserver | undefined;

    const observe = () => {
      observer?.disconnect();
      if (preference.matches) {
        elements.forEach(element => element.classList.remove('motion-enter'));
        return;
      }
      observer = new IntersectionObserver(entries => {
        const entering = entries.filter(entry => entry.isIntersecting)
          .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);
        entering.forEach((entry, index) => {
          const element = entry.target as HTMLElement;
          element.style.setProperty('--enter-delay', `${Math.min(index, 3) * 36}ms`);
          element.classList.add('motion-enter');
          seen.add(element);
          observer?.unobserve(element);
        });
      }, { rootMargin: '-10px 0px -12px 0px', threshold: 0 });
      elements.filter(element => !seen.has(element)).forEach(element => observer?.observe(element));
    };

    observe();
    preference.addEventListener('change', observe);
    return () => {
      observer?.disconnect();
      preference.removeEventListener('change', observe);
      elements.forEach(element => {
        element.classList.remove('motion-enter');
        element.style.removeProperty('--enter-delay');
      });
    };
  }, []);
}

export function useNavigationIndicator(navRef: RefObject<HTMLElement | null>, activeSection: string) {
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const position = () => {
      const link = nav.querySelector<HTMLElement>('[aria-current="location"]');
      if (!link) return;
      const bounds = link.getBoundingClientRect();
      const origin = nav.getBoundingClientRect();
      nav.style.setProperty('--indicator-x', `${bounds.left - origin.left}px`);
      nav.style.setProperty('--indicator-width', String(bounds.width));
    };

    position();
    let frame = 0;
    if (nav.dataset.indicator !== 'animated') {
      // Establish the initial position before enabling the sliding transition.
      nav.dataset.indicator = 'ready';
      frame = requestAnimationFrame(() => { nav.dataset.indicator = 'animated'; });
    }
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(position) : undefined;
    observer?.observe(nav);
    nav.querySelectorAll('a').forEach(link => observer?.observe(link));
    window.addEventListener('resize', position);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', position);
    };
  }, [navRef, activeSection]);
}
