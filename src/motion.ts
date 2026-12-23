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
    // If the HTML was already visible for a while before hydration, do not
    // restart its entrances when the interaction code finally arrives.
    if (performance.now() > 1000) {
      elements.forEach(element => {
        const bounds = element.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < innerHeight) seen.add(element);
      });
    }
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

/** A single hover/focus surface follows the project rows, including across wrapped layouts. */
export function useProjectGuide(listRef: RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let activeRow: HTMLElement | null = null;
    let pointerRow: HTMLElement | null = null;
    let keyboardRow: HTMLElement | null = null;
    let frame = 0;
    list.dataset.guide = 'idle';

    const rowFor = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      const row = target.closest<HTMLElement>('.project-row');
      return row && list.contains(row) ? row : null;
    };

    const position = () => {
      if (!activeRow) return;
      const bounds = activeRow.getBoundingClientRect();
      const origin = list.getBoundingClientRect();
      list.style.setProperty('--guide-y', `${bounds.top - origin.top}px`);
      list.style.setProperty('--guide-height', String(bounds.height));
    };

    const select = (row: HTMLElement | null) => {
      if (row === activeRow) return;
      cancelAnimationFrame(frame);
      const hadRow = activeRow !== null;
      activeRow = row;
      if (!row) {
        list.dataset.guide = 'idle';
        return;
      }
      if (!hadRow || list.dataset.guide === 'entering') {
        // Position the surface before fading it in; only neighboring rows slide.
        list.dataset.guide = 'entering';
        position();
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => { list.dataset.guide = 'active'; });
        });
      } else {
        position();
        list.dataset.guide = 'active';
      }
    };

    const pointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointerRow = rowFor(event.target);
      select(pointerRow ?? keyboardRow);
    };
    const pointerOut = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointerRow = rowFor(event.relatedTarget);
      select(pointerRow ?? keyboardRow);
    };
    const focusIn = (event: FocusEvent) => {
      keyboardRow = event.target instanceof Element && event.target.matches(':focus-visible')
        ? rowFor(event.target) : null;
      select(keyboardRow ?? pointerRow);
    };
    const focusOut = (event: FocusEvent) => {
      // Focusin will select the next row if focus is moving within the list.
      keyboardRow = rowFor(event.relatedTarget);
      select(keyboardRow ?? pointerRow);
    };

    list.addEventListener('pointerover', pointerOver);
    list.addEventListener('pointerout', pointerOut);
    list.addEventListener('focusin', focusIn);
    list.addEventListener('focusout', focusOut);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(position) : undefined;
    observer?.observe(list);
    list.querySelectorAll('.project-row').forEach(row => observer?.observe(row));
    window.addEventListener('resize', position);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', position);
      list.removeEventListener('pointerover', pointerOver);
      list.removeEventListener('pointerout', pointerOut);
      list.removeEventListener('focusin', focusIn);
      list.removeEventListener('focusout', focusOut);
      delete list.dataset.guide;
      list.style.removeProperty('--guide-y');
      list.style.removeProperty('--guide-height');
    };
  }, [listRef]);
}
