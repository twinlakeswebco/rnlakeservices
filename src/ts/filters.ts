// Code by Twin Lakes Web Co.
// Our Work story filters. Progressive enhancement: without JS every story
// is visible; with JS the [data-filter] buttons narrow the [data-category]
// story cards. Cards may list several space-separated categories.

const LABELS: Record<string, string> = {
  all: "all stories",
  management: "management stories",
  concierge: "concierge stories",
  maintenance: "maintenance stories",
  construction: "construction stories",
};

export function initFilters(root: ParentNode = document): void {
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-filter]"),
  );
  const cards = Array.from(
    root.querySelectorAll<HTMLElement>("[data-category]"),
  );
  if (buttons.length === 0 || cards.length === 0) return;

  const status = root.querySelector<HTMLElement>("[data-filter-status]");

  const apply = (filter: string): void => {
    let shown = 0;
    for (const card of cards) {
      const categories = (card.dataset.category ?? "")
        .split(/\s+/)
        .filter(Boolean);
      const match = filter === "all" || categories.includes(filter);
      card.hidden = !match;
      card.classList.toggle("is-hidden", !match);
      if (match) shown += 1;
    }
    for (const button of buttons) {
      const active = button.dataset.filter === filter;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("is-active", active);
    }
    if (status) {
      const label = LABELS[filter] ?? `${filter} stories`;
      status.textContent = `Showing ${shown} of ${cards.length} ${label}.`;
    }
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      apply(button.dataset.filter ?? "all");
    });
  }

  // Honor a ?filter= or #filter= deep link when it names a real filter.
  const requested =
    new URLSearchParams(window.location.search).get("filter") ??
    window.location.hash.replace(/^#filter=/, "");
  if (requested && buttons.some((b) => b.dataset.filter === requested)) {
    apply(requested);
  }
}

export default initFilters;
