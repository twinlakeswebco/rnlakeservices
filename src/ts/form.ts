import { siteConfig } from "../config";

/* <!-- Code by Twin Lakes Web Co. --> */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    turnstile?: {
      render(container: HTMLElement, options: {
        sitekey: string;
        action: string;
        size: "flexible" | "compact";
        "response-field": false;
        callback: (token: string) => void;
        "expired-callback": () => void;
        "error-callback": () => boolean;
      }): string;
      reset(widgetId: string): void;
    };
  }
}

type FieldKey =
  | "name"
  | "lake"
  | "preferredReply"
  | "phone"
  | "email"
  | "needs"
  | "message"
  | "photos";

interface FieldError {
  key: FieldKey;
  message: string;
  /** Element to focus from the error summary link. */
  targetId: string;
  /** Inline error element id. */
  errorId: string;
}

const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES_TOTAL = 10 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
]);
const ALLOWED_PHOTO_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "heic"]);

const ERROR_IDS: Record<FieldKey, string> = {
  name: "error-consult-name",
  lake: "error-consult-lake",
  preferredReply: "error-consult-reply",
  phone: "error-consult-phone",
  email: "error-consult-email",
  needs: "error-consult-needs",
  message: "error-consult-message",
  photos: "error-consult-photos",
};

function inputValue(form: HTMLFormElement, name: string): string {
  const el = form.elements.namedItem(name);
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
    return el.value.trim();
  }
  return "";
}

function checkedValue(form: HTMLFormElement, name: string): string {
  const checked = form.querySelector<HTMLInputElement>(
    `input[name="${name}"]:checked`,
  );
  return checked ? checked.value : "";
}

function checkedValues(form: HTMLFormElement, name: string): string[] {
  return Array.from(
    form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`),
  ).map((el) => el.value);
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isPlausiblePhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function validatePhotos(files: File[]): string | null {
  if (files.length > MAX_PHOTOS) {
    return `Please attach no more than ${MAX_PHOTOS} photos.`;
  }
  let total = 0;
  for (const file of files) {
    total += file.size;
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    // HEIC files often report an empty or generic MIME type, so accept a
    // known extension when the type is missing, and check both otherwise.
    const typeOk =
      ALLOWED_PHOTO_TYPES.has(file.type) ||
      (file.type === "" && ALLOWED_PHOTO_EXTENSIONS.has(extension));
    const extensionOk = ALLOWED_PHOTO_EXTENSIONS.has(extension);
    if (!typeOk || !extensionOk) {
      return `"${file.name}" is not a JPEG, PNG, WebP, or HEIC photo. Please remove it and try again.`;
    }
  }
  if (total > MAX_PHOTO_BYTES_TOTAL) {
    return "Photos must total 10 MB or less. Please remove or resize some photos.";
  }
  return null;
}

function validate(form: HTMLFormElement): FieldError[] {
  const errors: FieldError[] = [];
  const add = (key: FieldKey, message: string, targetId: string): void => {
    errors.push({ key, message, targetId, errorId: ERROR_IDS[key] });
  };

  if (!inputValue(form, "name")) {
    add("name", "Please enter your name.", "consult-name");
  }
  if (!checkedValue(form, "lake")) {
    add(
      "lake",
      "Please choose which lake your property is on.",
      firstChoiceId(form, "lake"),
    );
  }
  const reply = checkedValue(form, "preferredReply");
  if (!reply) {
    add(
      "preferredReply",
      "Please choose how you would like Dylan to reply.",
      firstChoiceId(form, "preferredReply"),
    );
  }
  const phone = inputValue(form, "phone");
  if ((reply === "Call" || reply === "Text") && !phone) {
    add(
      "phone",
      "Please enter a phone number so Dylan can call or text you back.",
      "consult-phone",
    );
  } else if (phone && !isPlausiblePhone(phone)) {
    add("phone", "Please check that phone number and try again.", "consult-phone");
  }
  const email = inputValue(form, "email");
  if (reply === "Email" && !email) {
    add(
      "email",
      "Please enter an email address so Dylan can reply by email.",
      "consult-email",
    );
  } else if (email && !isValidEmail(email)) {
    add("email", "Please check that email address and try again.", "consult-email");
  }
  if (checkedValues(form, "needs").length === 0 && !inputValue(form, "message")) {
    add(
      "message",
      "Please pick what you need above, or describe it in the message.",
      "consult-message",
    );
  }
  const photoInput = form.elements.namedItem("photos");
  if (photoInput instanceof HTMLInputElement && photoInput.files) {
    const photoError = validatePhotos(Array.from(photoInput.files));
    if (photoError) {
      add("photos", photoError, "consult-photos");
    }
  }
  return errors;
}

function firstChoiceId(form: HTMLFormElement, name: string): string {
  const first = form.querySelector<HTMLInputElement>(`input[name="${name}"]`);
  if (!first) return "";
  if (!first.id) first.id = `consult-${name}-first`;
  return first.id;
}

function setFieldError(form: HTMLFormElement, error: FieldError | null, key: FieldKey): void {
  const errorEl = document.getElementById(ERROR_IDS[key]);
  if (errorEl) {
    errorEl.textContent = error ? error.message : "";
    errorEl.hidden = !error;
  }
  const controls = form.querySelectorAll<HTMLElement>(
    key === "lake" || key === "preferredReply" || key === "needs"
      ? `input[name="${key}"]`
      : `#consult-${key}`,
  );
  controls.forEach((control) => {
    if (error) control.setAttribute("aria-invalid", "true");
    else control.removeAttribute("aria-invalid");
  });
}

function clearErrors(form: HTMLFormElement): void {
  (Object.keys(ERROR_IDS) as FieldKey[]).forEach((key) =>
    setFieldError(form, null, key),
  );
  const summary = document.querySelector<HTMLElement>("[data-form-summary]");
  if (summary) {
    summary.hidden = true;
    summary.replaceChildren();
  }
}

function showErrors(form: HTMLFormElement, errors: FieldError[]): void {
  clearErrors(form);
  errors.forEach((error) => setFieldError(form, error, error.key));
  const summary = document.querySelector<HTMLElement>("[data-form-summary]");
  if (!summary) return;
  const heading = document.createElement("p");
  heading.innerHTML = "<strong>Please fix the following before sending:</strong>";
  const list = document.createElement("ul");
  errors.forEach((error) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${error.targetId}`;
    link.textContent = error.message;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      document.getElementById(error.targetId)?.focus();
    });
    item.append(link);
    list.append(item);
  });
  summary.replaceChildren(heading, list);
  summary.hidden = false;
  summary.focus();
}

function setRegion(selector: string, text: string | null): void {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  el.textContent = text ?? "";
  el.hidden = text === null;
}

function mountTurnstile(
  container: HTMLElement,
  onToken: (token: string) => void,
  onError: () => void,
): () => void {
  let widgetId: string | undefined;
  const script = document.createElement("script");
  script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  script.async = true;
  script.addEventListener("load", () => {
    try {
      widgetId = window.turnstile?.render(container, {
        sitekey: siteConfig.turnstileSiteKey,
        action: "consultation",
        size: container.clientWidth < 300 ? "compact" : "flexible",
        "response-field": false,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": () => {
          onError();
          return true;
        },
      });
      if (widgetId === undefined) onError();
    } catch {
      onError();
    }
  }, { once: true });
  script.addEventListener("error", onError, { once: true });
  document.head.append(script);
  return () => {
    if (widgetId !== undefined) window.turnstile?.reset(widgetId);
  };
}

export function initConsultationForm(): void {
  const form = document.querySelector<HTMLFormElement>("[data-consultation-form]");
  if (!form) return;

  const previewNotice = document.querySelector<HTMLElement>(
    "[data-form-preview-notice]",
  );
  const previewMode = siteConfig.formPreviewMode || !siteConfig.formEndpoint;
  if (previewNotice) {
    // The notice text ships in the markup for no-JS readers. Keep it visible
    // only while the form truly cannot send.
    previewNotice.hidden = !previewMode;
  }

  let submissionId: string | undefined;
  let sending = false;
  let submitted = false;
  let turnstileToken = "";
  const submit = form.querySelector<HTMLButtonElement>("[data-form-submit]");
  const captcha = form.querySelector<HTMLElement>("[data-consultation-turnstile]");
  const originalLabel = submit?.textContent ?? "";
  const updateButton = (): void => {
    if (!submit) return;
    submit.disabled = submitted || sending || (!previewMode && !turnstileToken);
    submit.textContent = submitted ? "Submitted!" : sending ? "Sending..." : originalLabel;
    submit.setAttribute("aria-busy", String(sending));
  };
  const onVerificationError = (): void => {
    turnstileToken = "";
    updateButton();
    setRegion("[data-verification-error]", "The security check could not load. Try refreshing the page, or call or text Dylan.");
  };
  let resetTurnstile: (() => void) | undefined;
  if (!previewMode && captcha) {
    captcha.hidden = false;
    resetTurnstile = mountTurnstile(captcha, (token) => {
      turnstileToken = token;
      updateButton();
      if (token) setRegion("[data-verification-error]", null);
    }, onVerificationError);
  }
  updateButton();

  // Clear a field's error as soon as the visitor fixes it.
  form.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const name = target.getAttribute("name");
    if (!name) return;
    submissionId = undefined;
    const key = (
      name === "name" || name === "lake" || name === "preferredReply" ||
      name === "phone" || name === "email" || name === "needs" ||
      name === "message" || name === "photos"
        ? name
        : null
    ) as FieldKey | null;
    if (key) setFieldError(form, null, key);
    if (name === "needs") setFieldError(form, null, "message");
    if (name === "message") setFieldError(form, null, "needs");
  });
  form.addEventListener("change", () => {
    submissionId = undefined;
    // Radio and checkbox changes also fire input in modern browsers; this
    // keeps older engines covered without duplicating work.
    const summary = document.querySelector<HTMLElement>("[data-form-summary]");
    if (summary && !summary.hidden && validate(form).length === 0) {
      clearErrors(form);
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || submitted || (!previewMode && !turnstileToken)) return;
    setRegion("[data-form-success]", null);
    setRegion("[data-form-error]", null);

    const errors = validate(form);
    if (errors.length > 0) {
      showErrors(form, errors);
      return;
    }
    clearErrors(form);

    if (previewMode) {
      if (previewNotice) previewNotice.hidden = false;
      setRegion(
        "[data-form-success]",
        `Preview only, nothing is sent. Your request looks complete. To reach Dylan now, call or text ${siteConfig.phoneDisplay}.`,
      );
      document
        .querySelector<HTMLElement>("[data-form-success]")
        ?.scrollIntoView({ block: "nearest" });
      return;
    }

    sending = true;
    updateButton();
    try {
      submissionId ??= crypto.randomUUID();
      submitted = await submitForm(form, submissionId, turnstileToken);
      if (submitted && captcha) captcha.hidden = true;
    } finally {
      sending = false;
      turnstileToken = "";
      updateButton();
      if (!submitted) resetTurnstile?.();
    }
  });
}

async function submitForm(
  form: HTMLFormElement,
  submissionId: string,
  turnstileToken: string,
): Promise<boolean> {
  const body = new FormData(form);
  body.set("submissionId", submissionId);
  body.set("cf-turnstile-response", turnstileToken);
  setRegion("[data-form-loading]", "Sending your request. Please wait.");
  try {
    const response = await fetch(siteConfig.formEndpoint, {
      method: "POST",
      body,
    });
    if (response.status === 403) {
      setRegion("[data-form-error]", "The security check could not be verified. Complete the new check and try again.");
      return false;
    }
    if (!response.ok || (await response.json())?.ok !== true) {
      throw new Error(`Form endpoint returned ${response.status}`);
    }
    setRegion(
      "[data-form-success]",
      "Thank you. Your consultation request has been sent. Dylan will reply by your preferred method.",
    );
    form.reset();
    try {
      if (siteConfig.ga4Id && typeof window.gtag === "function") {
        window.gtag("event", "generate_lead", {
          event_category: "consultation",
          event_label: "Request a consultation",
        });
      }
    } catch {
      // Analytics does not affect delivery.
    }
    return true;
  } catch {
    setRegion(
      "[data-form-error]",
      `Your request could not be sent. Please call or text ${siteConfig.phoneDisplay} or email ${siteConfig.email} and Dylan will take it from there.`,
    );
    return false;
  } finally {
    setRegion("[data-form-loading]", null);
  }
}

export const initForm = initConsultationForm;
