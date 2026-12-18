// Navigation enhancement. The header works without JS (details dropdown,
// mobile panel visible); this adds toggle behavior, Escape handling,
// outside-click close, and current-page marking.

const DESKTOP_MIN = 1100;

export function initNav(): void {
  const header = document.querySelector<HTMLElement>(".site-header");
  const toggle = document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
  const panel = document.querySelector<HTMLElement>("[data-mobile-menu]");
  const dropdowns = Array.from(
    document.querySelectorAll<HTMLDetailsElement>("[data-nav-dropdown]"),
  );

  markCurrentPage();
  initHeaderShadow(header);
  initDropdowns(dropdowns);
  if (toggle && panel) initMobileMenu(toggle, panel);
}

function markCurrentPage(): void {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const links = document.querySelectorAll<HTMLAnchorElement>(
    ".site-nav a, .mobile-menu a, .site-footer a",
  );
  links.forEach((link) => {
    const href = new URL(link.href, window.location.href).pathname.replace(
      /\/+$/,
      "",
    );
    if (href && (href === path || path.endsWith(href))) {
      link.setAttribute("aria-current", "page");
    }
  });
}

function initHeaderShadow(header: HTMLElement | null): void {
  if (!header) return;
  let ticking = false;
  const update = (): void => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

function initDropdowns(dropdowns: HTMLDetailsElement[]): void {
  dropdowns.forEach((dropdown) => {
    const summary = dropdown.querySelector<HTMLElement>("summary");

    dropdown.addEventListener("toggle", () => {
      if (dropdown.open) {
        dropdowns.forEach((other) => {
          if (other !== dropdown) other.open = false;
        });
        summary?.setAttribute("aria-expanded", "true");
      } else {
        summary?.setAttribute("aria-expanded", "false");
      }
    });

    dropdown.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && dropdown.open) {
        dropdown.open = false;
        summary?.focus();
      }
    });

    dropdown.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        dropdown.open = false;
      });
    });
  });

  document.addEventListener("click", (event) => {
    const target = event.target as Node;
    dropdowns.forEach((dropdown) => {
      if (dropdown.open && !dropdown.contains(target)) dropdown.open = false;
    });
  });
}

function initMobileMenu(
  toggle: HTMLButtonElement,
  panel: HTMLElement,
): void {
  const setOpen = (open: boolean): void => {
    panel.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  const isOpen = (): boolean => panel.classList.contains("is-open");

  toggle.addEventListener("click", () => setOpen(!isOpen()));

  panel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen()) return;
    if (event.key === "Escape") {
      setOpen(false);
      toggle.focus();
      return;
    }
    if (event.key === "Tab") trapTab(event, toggle, panel);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= DESKTOP_MIN && isOpen()) setOpen(false);
  });
}

// Keep Tab cycling between the toggle and the open panel so keyboard
// users are not tabbing into page content hidden behind the menu.
function trapTab(
  event: KeyboardEvent,
  toggle: HTMLButtonElement,
  panel: HTMLElement,
): void {
  const focusables = [
    toggle,
    ...Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ),
  ].filter((el) => el.offsetParent !== null || el === toggle);
  if (focusables.length === 0) return;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;

  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}
