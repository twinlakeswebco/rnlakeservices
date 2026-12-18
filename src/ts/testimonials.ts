// Code by Twin Lakes Web Co.
// Testimonial slider: progressive enhancement, no autoplay.
// Without JS every quote stays readable in the page. With JS the slider
// shows one quote at a time with previous/next buttons, dots, arrow-key
// support, and a polite live region announcing the current quote.

function initSlider(root: HTMLElement): void {
  const slides = Array.from(
    root.querySelectorAll<HTMLElement>("[data-testimonial-slide]"),
  );
  if (slides.length < 2) return;

  const controls = root.querySelector<HTMLElement>("[data-testimonial-controls]");
  const prevButton = root.querySelector<HTMLButtonElement>("[data-testimonial-prev]");
  const nextButton = root.querySelector<HTMLButtonElement>("[data-testimonial-next]");
  const dotsWrap = root.querySelector<HTMLElement>("[data-testimonial-dots]");
  const status = root.querySelector<HTMLElement>("[data-testimonial-status]");
  if (!controls || !prevButton || !nextButton || !dotsWrap) return;

  let current = 0;
  const dots: HTMLButtonElement[] = [];

  const labelFor = (index: number): string => {
    const caption = slides[index].querySelector("figcaption");
    const name = caption?.textContent?.split(",")[0]?.trim();
    return name
      ? `Testimonial ${index + 1} of ${slides.length}: ${name}`
      : `Testimonial ${index + 1} of ${slides.length}`;
  };

  const show = (index: number): void => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.hidden = !active;
      slide.setAttribute("aria-hidden", String(!active));
      slide.setAttribute("aria-roledescription", "slide");
      slide.setAttribute("aria-label", `${i + 1} of ${slides.length}`);
    });
    dots.forEach((dot, i) => {
      if (i === current) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
    if (status) status.textContent = labelFor(current);
  };

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "testimonial-slider__dot";
    dot.setAttribute("aria-label", `Show testimonial ${i + 1} of ${slides.length}`);
    dot.addEventListener("click", () => show(i));
    dotsWrap.appendChild(dot);
    dots.push(dot);
  });

  prevButton.addEventListener("click", () => show(current - 1));
  nextButton.addEventListener("click", () => show(current + 1));

  root.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      show(current + 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      show(0);
    } else if (event.key === "End") {
      event.preventDefault();
      show(slides.length - 1);
    }
  });

  root.classList.add("is-enhanced");
  controls.hidden = false;
  show(0);
}

export function initTestimonials(scope: ParentNode = document): void {
  scope
    .querySelectorAll<HTMLElement>("[data-testimonial-slider]")
    .forEach((root) => initSlider(root));
}
