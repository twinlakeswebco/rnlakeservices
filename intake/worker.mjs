/* <!-- Code by Twin Lakes Web Co. --> */

const allowedOrigins = new Set([
  "https://roughnolinlakeservices.com",
  "https://www.roughnolinlakeservices.com",
  "https://twinlakeswebco.github.io",
]);
const maxPhotoBytes = 10 * 1024 * 1024;
const maxRequestBytes = maxPhotoBytes + 128 * 1024;
const photoTypes = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
  webp: "image/webp", heic: "image/heic",
};
const fieldLimits = {
  name: 160, lake: 40, preferredReply: 10, phone: 50, email: 254,
  propertyAddress: 300, frequency: 30, timing: 80, message: 5000, heardAbout: 100,
};
const lakes = new Set(["Rough River", "Nolin River", "Nearby / unsure", "Other"]);
const replyMethods = new Set(["Call", "Text", "Email"]);

async function verifyTurnstile(token, secret, clientIp, hostname) {
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (clientIp) body.set("remoteip", clientIp);
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result.success === true && result.action === "consultation" && result.hostname === hostname;
  } catch {
    return false;
  }
}

async function readSubmission(form) {
  const id = form.get("submissionId");
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id)) return null;

  const details = {};
  for (const [name, maxLength] of Object.entries(fieldLimits)) {
    const value = form.get(name) ?? "";
    if (typeof value !== "string" || value.length > maxLength) return null;
    details[name] = value.trim();
  }
  const needs = form.getAll("needs");
  if (needs.length > 7 || needs.some((value) => typeof value !== "string" || value.length > 80)) {
    return null;
  }
  details.needs = needs;
  const { name, lake, preferredReply, phone, email, message } = details;
  if (!name || !lakes.has(lake) || !replyMethods.has(preferredReply)) return null;
  if ((preferredReply === "Email" || email) && !/^\S+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if ((preferredReply !== "Email" || phone) && !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))) {
    return null;
  }
  if (!needs.length && !message) return null;

  const uploads = form.getAll("photos");
  if (uploads.some((file) => !(file instanceof File))) return null;
  const files = uploads.filter((file) => file.name || file.size);
  if (files.length > 5 || files.reduce((size, file) => size + file.size, 0) > maxPhotoBytes) {
    return null;
  }
  const photos = [];
  for (const file of files) {
    const extension = file.name.split(".").pop()?.toLowerCase();
    const type = Object.hasOwn(photoTypes, extension) ? photoTypes[extension] : null;
    if (!type || !file.size || (file.type && file.type !== type && file.type !== "application/octet-stream")) {
      return null;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isPhoto(bytes, extension)) return null;
    photos.push({ name: file.name.slice(0, 150), type, data: encodePhoto(bytes) });
  }
  return { id, details, photos };
}

function encodePhoto(bytes) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

function isPhoto(bytes, extension) {
  const header = new TextDecoder("latin1").decode(bytes.subarray(0, 32));
  switch (extension) {
    case "jpg":
    case "jpeg":
      return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    case "png":
      return bytes[0] === 137 && header.startsWith("PNG\r\n\x1a\n", 1);
    case "webp":
      return header.startsWith("RIFF") && header.startsWith("WEBP", 8);
    case "heic":
      return header.startsWith("ftyp", 4) && /hei[cmsx]|hev[cx]|mif1/.test(header.slice(8));
    default:
      return false;
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = { "Cache-Control": "no-store", Vary: "Origin" };
    const respond = (status) => Response.json({ ok: status === 200 }, { status, headers });
    if (!allowedOrigins.has(origin)) return respond(403);
    headers["Access-Control-Allow-Origin"] = origin;
    if (new URL(request.url).pathname !== "/consultations") return respond(404);
    if (request.method !== "POST") return respond(405);
    if (!request.headers.get("Content-Type")?.startsWith("multipart/form-data;")) return respond(415);
    if (!env.CONSULTATION_SCRIPT_URL || !env.CONSULTATION_SECRET || !env.TURNSTILE_SECRET) {
      return respond(503);
    }
    const clientIp = request.headers.get("CF-Connecting-IP");
    if (env.CONSULTATION_LIMIT) {
      const { success } = await env.CONSULTATION_LIMIT.limit({
        key: clientIp ?? "unknown",
      });
      if (!success) return respond(429);
    }

    try {
      const length = Number(request.headers.get("Content-Length"));
      if (!Number.isSafeInteger(length) || length < 1 || length > maxRequestBytes) return respond(400);
      const form = await request.formData().catch(() => null);
      if (!form || form.get("companyWebsite")) return respond(400);
      const verified = await verifyTurnstile(
        form.get("cf-turnstile-response"), env.TURNSTILE_SECRET, clientIp, new URL(origin).hostname,
      );
      if (!verified) return respond(403);
      const submission = await readSubmission(form);
      if (!submission) return respond(400);
      const response = await fetch(env.CONSULTATION_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...submission, secret: env.CONSULTATION_SECRET }),
        signal: AbortSignal.timeout(60000),
      });
      if (!response.ok) return respond(502);
      const result = await response.json();
      return respond(result?.ok === true ? 200 : 502);
    } catch {
      return respond(502);
    }
  },
};
