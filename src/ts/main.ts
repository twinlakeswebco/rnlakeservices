// Code by Twin Lakes Web Co.
// Entry point: initializes every feature module. Each module guards on
// its own elements being present, and a failure in one module must not
// take down the rest, so inits run isolated.

import * as nav from "./nav";
import * as faq from "./faq";
import * as testimonials from "./testimonials";
import * as filters from "./filters";
import * as lakeMaps from "./lake-maps";
import * as form from "./form";
import * as analytics from "./analytics";
import * as stickyBar from "./sticky-bar";

type InitFn = () => void;

// Resolve a module's init function by convention so module authors are
// free to name it init<Feature>, init, or use a default export.
function resolveInit(
  mod: Record<string, unknown>,
  preferred: string,
): InitFn | null {
  const candidate = mod[preferred] ?? mod["init"] ?? mod["default"];
  return typeof candidate === "function" ? (candidate as InitFn) : null;
}

function run(name: string, mod: Record<string, unknown>, preferred: string): void {
  const init = resolveInit(mod, preferred);
  if (!init) return;
  try {
    init();
  } catch (error) {
    console.error(`[roughnolin] ${name} failed to initialize`, error);
  }
}

function start(): void {
  document.documentElement.classList.add("js");
  run("nav", nav as Record<string, unknown>, "initNav");
  run("faq", faq as Record<string, unknown>, "initFaq");
  run("testimonials", testimonials as Record<string, unknown>, "initTestimonials");
  run("filters", filters as Record<string, unknown>, "initFilters");
  run("lake-maps", lakeMaps as Record<string, unknown>, "initLakeMaps");
  run("analytics", analytics as Record<string, unknown>, "initAnalytics");
  run("form", form as Record<string, unknown>, "initForm");
  run("sticky-bar", stickyBar as Record<string, unknown>, "initStickyBar");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
