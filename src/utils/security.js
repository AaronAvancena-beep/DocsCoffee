/**
 * Strips ASCII control characters, normalizes whitespace, and enforces max length.
 */
export function sanitizeText(
  value,
  { maxLength = 200, preserveNewlines = false, trim = true } = {}
) {
  if (typeof value !== "string") return "";

  // Remove non-printable ASCII control chars (keeping \n/\r if preserveNewlines is true)
  let cleaned = preserveNewlines
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : value.replace(/[\u0000-\u001F\u007F]/g, " ");

  if (!preserveNewlines) {
    cleaned = cleaned.replace(/\s+/g, " ");
  }

  if (trim) {
    cleaned = cleaned.trim();
  }

  return cleaned.slice(0, maxLength);
}

export function isValidEmail(email) {
  if (typeof email !== "string") return false;
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 120) return false;
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmed);
}

export function isValidPhone(phone) {
  if (typeof phone !== "string") return false;
  const trimmed = phone.trim();
  if (trimmed.length < 7 || trimmed.length > 25) return false;
  return /^[0-9+().\-\s]+$/.test(trimmed);
}

/**
 * Masks raw PostgreSQL / Supabase stack traces in production while preserving
 * intentional user-facing validation, rate-limit, and stock messages.
 */
export function getSafeErrorMessage(error, fallbackMessage) {
  if (import.meta.env.DEV && error) {
    console.error("[Doc’s Coffee Security Diagnostic]", error);
  }

  const rawMessage =
    typeof error === "string"
      ? error
      : typeof error?.message === "string"
        ? error.message
        : "";

  // Allow safe, deliberate user-facing messages raised by our RPC or triggers
  const SAFE_PATTERNS = [
    /too many requests/i,
    /insufficient stock/i,
    /currently marked unavailable/i,
    /must be between/i,
    /cannot exceed/i,
    /cannot be empty/i,
    /valid email address/i,
    /reservation date must be/i,
    /valid arrival time/i,
    /valid seating preference/i,
    /invalid login credentials/i,
    /email not confirmed/i,
  ];

  if (SAFE_PATTERNS.some((pattern) => pattern.test(rawMessage))) {
    return rawMessage;
  }

  return fallbackMessage;
}

const COOLDOWN_PREFIX = "docs_coffee_cooldown_";

export function startCooldown(actionKey, durationSeconds = 15) {
  try {
    const expiresAt = Date.now() + durationSeconds * 1000;
    sessionStorage.setItem(`${COOLDOWN_PREFIX}${actionKey}`, String(expiresAt));
  } catch {
    // Ignore storage restriction errors in private browsing
  }
}

export function getRemainingCooldown(actionKey) {
  try {
    const raw = sessionStorage.getItem(`${COOLDOWN_PREFIX}${actionKey}`);
    if (!raw) return 0;
    const expiresAt = Number(raw);
    if (Number.isNaN(expiresAt)) return 0;
    const remainingMs = expiresAt - Date.now();
    if (remainingMs <= 0) {
      sessionStorage.removeItem(`${COOLDOWN_PREFIX}${actionKey}`);
      return 0;
    }
    return Math.ceil(remainingMs / 1000);
  } catch {
    return 0;
  }
}