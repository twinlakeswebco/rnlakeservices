/* <!-- Code by Twin Lakes Web Co. --> */
import { siteConfig } from "../config";

type Choice = "allow" | "decline";
const preferenceKey = "rnlakeservices.analytics.v1";
let choice: Choice | null = null;
let initialized = false;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

function readChoice(): Choice | null {
  try {
    const saved = window.localStorage.getItem(preferenceKey);
    return saved === "allow" || saved === "decline" ? saved : null;
  } catch {
    return null;
  }
}

function applyChoice(next: Choice | null): void {
  choice = next;
  const id = siteConfig.ga4Id;
  if (!id) return;
  window[`ga-disable-${id}`] = next !== "allow";
  if (next !== "allow") return;

  if (!initialized) {
    initialized = true;
    window.dataLayer = window.dataLayer || [];
    // Google expects the queue entries to be the arguments object.
    window.gtag = function () {
      window.dataLayer!.push(arguments);
    };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("js", new Date());
    window.gtag("set", {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    // Mark GitHub preview traffic as debug traffic for QA.
    window.gtag("config", id, {
      ...(window.location.hostname.endsWith(".github.io") ? { debug_mode: true } : {}),
    });
    const script = document.createElement("script");
    script.id = "rn-google-analytics";
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.append(script);
  }
}

export function initAnalytics(): void {
  if (!siteConfig.ga4Id) return;
  const notice = document.querySelector<HTMLElement>("[data-analytics-notice]");
  const settings = document.querySelector<HTMLButtonElement>("[data-analytics-settings]");
  const allow = document.querySelector<HTMLButtonElement>("[data-analytics-allow]");
  const decline = document.querySelector<HTMLButtonElement>("[data-analytics-decline]");
  if (!notice || !settings || !allow || !decline) return;

  const saved = readChoice();
  applyChoice(saved);
  settings.hidden = false;
  notice.hidden = saved !== null;

  const save = (next: Choice): void => {
    try {
      window.localStorage.setItem(preferenceKey, next);
    } catch {
      // The visitor's choice still applies during this page visit.
    }
    applyChoice(next);
    notice.hidden = true;
    settings.setAttribute("aria-expanded", "false");
    if (notice.contains(document.activeElement)) settings.focus({ preventScroll: true });
  };
  allow.addEventListener("click", () => save("allow"));
  decline.addEventListener("click", () => save("decline"));
  settings.addEventListener("click", () => {
    notice.hidden = !notice.hidden;
    settings.setAttribute("aria-expanded", String(!notice.hidden));
    if (!notice.hidden) allow.focus({ preventScroll: true });
  });
  settings.setAttribute("aria-expanded", String(!notice.hidden));
  window.addEventListener("storage", (event) => {
    if (event.key !== preferenceKey && event.key !== null) return;
    applyChoice(readChoice());
    notice.hidden = choice !== null;
    settings.setAttribute("aria-expanded", String(!notice.hidden));
  });
}

// Called only after the consultation endpoint confirms successful delivery.
// Never include entered form values or other personal information.
export function trackConsultationLead(): void {
  if (choice !== "allow" || !siteConfig.ga4Id || !window.gtag) return;
  window.gtag("event", "generate_lead", {
    send_to: siteConfig.ga4Id,
    event_category: "consultation",
    event_label: "Request a consultation",
  });
}
