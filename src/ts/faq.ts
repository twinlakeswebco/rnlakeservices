// FAQ enhancement. FAQs are native <details> elements and work without
// JS; this adds close-the-others accordion behavior within each FAQ
// group and opens an item when linked to directly by fragment.

export function initFaq(): void {
  const groups = document.querySelectorAll<HTMLElement>(".faq, [data-faq]");

  groups.forEach((group) => {
    const items = Array.from(
      group.querySelectorAll<HTMLDetailsElement>("details"),
    );
    if (items.length === 0) return;

    // Opt out per group with data-faq-multiple if a page wants several
    // answers open at once.
    const singleOpen = !group.hasAttribute("data-faq-multiple");

    items.forEach((item) => {
      item.addEventListener("toggle", () => {
        if (item.open && singleOpen) {
          items.forEach((other) => {
            if (other !== item) other.open = false;
          });
        }
      });
    });
  });

  openFromHash();
  window.addEventListener("hashchange", openFromHash);
}

function openFromHash(): void {
  const id = window.location.hash.slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  const details =
    target instanceof HTMLDetailsElement
      ? target
      : target.closest("details");
  if (details && !details.open) details.open = true;
}
