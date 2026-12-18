// Mobile sticky contact bar. Without JS the bar is always visible on
// mobile (see layout.css). With JS it slides in after the visitor
// scrolls past the hero area and hides again when the footer, which
// carries the same contact links, is on screen.

const SHOW_AFTER_PX = 240;

export function initStickyBar(): void {
  const bar = document.querySelector<HTMLElement>("[data-sticky-bar]");
  if (!bar) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  let footerVisible = false;
  let ticking = false;

  const update = (): void => {
    ticking = false;
    const scrolled = reducedMotion || window.scrollY > SHOW_AFTER_PX;
    bar.classList.toggle("is-visible", scrolled && !footerVisible);
  };

  const requestUpdate = (): void => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });

  const footer = document.querySelector(".site-footer");
  if (footer && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        footerVisible = entries.some((entry) => entry.isIntersecting);
        requestUpdate();
      },
      { rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(footer);
  }

  update();
}
