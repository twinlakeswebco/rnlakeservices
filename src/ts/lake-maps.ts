// Code by Twin Lakes Web Co.
// Interactive lake maps: hovering, focusing, or tapping a marker highlights
// the matching community in the list, and the reverse works too. The list
// and markers are plain HTML, so communities stay readable without JS.
// Motion is CSS-only and gated behind prefers-reduced-motion in the
// stylesheet, so this module needs no animation handling.

function initLakeMap(root: HTMLElement): void {
  const markers = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-community]"),
  );
  const items = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-community-item]"),
  );
  if (markers.length === 0 || items.length === 0) return;

  let selected: string | null = null;

  const setHighlighted = (community: string | null): void => {
    markers.forEach((marker) => {
      const active =
        community !== null && marker.dataset.community === community;
      marker.classList.toggle("is-highlighted", active);
      marker.classList.toggle("is-active", active || marker.dataset.community === selected);
    });
    items.forEach((item) => {
      const active =
        community !== null && item.dataset.communityItem === community;
      item.classList.toggle("is-highlighted", active);
      item.classList.toggle("is-active", active || item.dataset.communityItem === selected);
    });
  };

  const setSelected = (community: string | null): void => {
    selected = community;
    markers.forEach((marker) => {
      const active = community !== null && marker.dataset.community === community;
      marker.classList.toggle("is-selected", active);
      marker.setAttribute("aria-pressed", String(active));
    });
    items.forEach((item) => {
      const active =
        community !== null && item.dataset.communityItem === community;
      item.classList.toggle("is-selected", active);
      item.setAttribute("aria-pressed", String(active));
    });
    setHighlighted(community);
  };

  const wire = (
    element: HTMLButtonElement,
    community: string | undefined,
  ): void => {
    if (!community) return;
    element.addEventListener("mouseenter", () => setHighlighted(community));
    element.addEventListener("mouseleave", () => setHighlighted(selected));
    element.addEventListener("focus", () => setHighlighted(community));
    element.addEventListener("blur", () => setHighlighted(selected));
    element.addEventListener("click", () => {
      setSelected(selected === community ? null : community);
    });
  };

  markers.forEach((marker) => wire(marker, marker.dataset.community));
  items.forEach((item) => wire(item, item.dataset.communityItem));

  root.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setSelected(null);
    }
  });
}

export function initLakeMaps(scope: ParentNode = document): void {
  scope
    .querySelectorAll<HTMLElement>("[data-lake-map]")
    .forEach((root) => initLakeMap(root));
}
