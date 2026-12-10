export const SESSION_COOKIE_NAME = "sky_ignition_crm_session";

/**
 * Constant-time string comparison safe for both Edge Runtime and Node.js.
 */
export function timingSafeEqualString(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length === 0 || b.length === 0) return false;

  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);

  if (aBytes.length !== bBytes.length) {
    return false;
  }

  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

export function isValidAccessKey(candidate) {
  const expected = process.env.CRM_ACCESS_KEY;
  if (!expected || expected.length < 32) return false;
  if (!candidate) return false;
  return timingSafeEqualString(candidate.trim(), expected.trim());
}

/**
 * Server-side verification for API Route Handlers (defense in depth alongside middleware).
 */
export function verifyApiRequest(request) {
  const headerKey = request.headers.get("x-crm-key");
  if (headerKey && isValidAccessKey(headerKey)) {
    return true;
  }

  const cookieVal = request.cookies?.get(SESSION_COOKIE_NAME)?.value;
  if (cookieVal && isValidAccessKey(cookieVal)) {
    return true;
  }

  return false;
}
