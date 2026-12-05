import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const REVEAL_SELECTOR = '[data-reveal]';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Progressive scroll-reveal and route-transition support.
 *
 * The class `motion-ready` is added only when JavaScript has mounted and the
 * user has not requested reduced motion. Without it, every element stays
 * visible: the content never depends on an animation to be readable.
 */
export function usePageMotion(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia(REDUCED_QUERY);
    let observer: IntersectionObserver | null = null;
    let mutationObserver: MutationObserver | null = null;
    let scrollFrame = 0;

    const reveal = (element: Element) => element.classList.add('is-revealed');
    const revealAll = () => {
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach(reveal);
    };

    /**
     * Reveal anything that is at or above the lower viewport edge. A jump to
     * the bottom of a long page should not leave skipped sections invisible.
     */
    const revealInView = () => {
      const limit = window.innerHeight * 0.96;
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((element) => {
        if (element.classList.contains('is-revealed')) return;
        if (element.getBoundingClientRect().top <= limit) reveal(element);
      });
    };

    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        revealInView();
      });
    };

    const applyMotionState = () => {
      if (media.matches) {
        root.classList.remove('motion-ready');
        root.classList.add('motion-reduced');
        revealAll();
        return;
      }

      root.classList.remove('motion-reduced');
      root.classList.add('motion-ready');

      if (!('IntersectionObserver' in window)) {
        revealAll();
        return;
      }

      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              reveal(entry.target);
              observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
      );

      const observeNew = () => {
        document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((element) => {
          if (!element.classList.contains('is-revealed')) observer?.observe(element);
        });
        revealInView();
      };
      observeNew();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });

      // Dataset-backed pages add their cards after the initial render.
      mutationObserver?.disconnect();
      mutationObserver = new MutationObserver(observeNew);
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    };

    applyMotionState();

    const onMotionChange = () => applyMotionState();
    media.addEventListener?.('change', onMotionChange);

    return () => {
      media.removeEventListener?.('change', onMotionChange);
      observer?.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      root.classList.remove('motion-ready', 'motion-reduced');
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((element) => {
        element.classList.remove('is-revealed');
      });
    };
  }, [pathname]);
}
