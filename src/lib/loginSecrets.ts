/**
 * After sign-in some page addresses carry the person's login tokens (/auth/callback, /billing and
 * /dashboard). Analytics must never see them: these helpers find them and take them out.
 */

const SECRET_PARAMS = [
  "access_token",
  "refresh_token",
  "provider_token",
  "provider_refresh_token",
  "id_token",
  "token_hash",
  "customer_session_token", // Polar adds it to the payment success page
  "token",
  "code",
];

// "name=value" inside any text, plain or URL-encoded (an address inside another address).
const SECRET_IN_TEXT = new RegExp(
  `((?:^|[?&#;\\s"']|%3F|%26|%23)(?:${SECRET_PARAMS.join("|")})(?:=|%3D))(?:(?!%26|%23)[^&#\\s"'<>\\\\])+`,
  "gi",
);

export function removeLoginSecrets(text: string): string {
  return text.replace(SECRET_IN_TEXT, "$1removed");
}

function hasLoginSecrets(text: string): boolean {
  return removeLoginSecrets(text) !== text;
}

/** True when this page was opened with login tokens, even if the address was cleaned up since. */
export function pageOpenedWithLoginSecrets(): boolean {
  if (typeof window === "undefined") return false;
  const opened = window.performance?.getEntriesByType?.("navigation")[0]?.name ?? "";
  return [window.location.href, document.referrer, opened].some(hasLoginSecrets);
}

/** Copy of a value with the tokens removed from every text in it, object keys included. */
export function removeLoginSecretsDeep<T>(value: T, depth = 0): T {
  if (typeof value === "string") return removeLoginSecrets(value) as T;
  if (depth > 12 || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => removeLoginSecretsDeep(item, depth + 1)) as T;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return value; // dates, DOM nodes…
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [removeLoginSecrets(key), removeLoginSecretsDeep(item, depth + 1)]),
  ) as T;
}

export { SECRET_PARAMS };
