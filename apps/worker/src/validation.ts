const MAX_URL_LENGTH = 2048;
const MAX_NOTE_LENGTH = 200;
const SLUG_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

/** Returns the normalized URL, or null if it is not a valid http(s) URL. */
export function parseHttpUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > MAX_URL_LENGTH) return null;

  const url = URL.parse(value);
  const isHttp = url?.protocol === "http:" || url?.protocol === "https:";
  return url && isHttp ? url.href : null;
}

/** Returns the trimmed note, empty if there is none, or null if it is not valid. */
export function parseNote(value: unknown = ""): string | null {
  return typeof value === "string" && value.length <= MAX_NOTE_LENGTH ? value.trim() : null;
}

/** Returns the slug in lowercase, or null if it is not valid. */
export function parseSlug(value: unknown): string | null {
  return typeof value === "string" && SLUG_PATTERN.test(value) ? value.toLowerCase() : null;
}
