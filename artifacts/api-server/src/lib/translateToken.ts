import { createHmac, randomBytes, timingSafeEqual } from "crypto";

const TOKEN_TTL_MS = 60_000;

/**
 * Secret used to sign translate tokens. In production this should be set via
 * the TRANSLATE_TOKEN_SECRET environment variable so that tokens remain valid
 * across multiple server instances and process restarts. The per-process
 * random fallback is intentionally noted in startup logs when not configured.
 */
export const TOKEN_SECRET =
  process.env["TRANSLATE_TOKEN_SECRET"] ?? randomBytes(32).toString("hex");

type TokenPayload = { ip: string; expiresAt: number };

function sign(encodedPayload: string): string {
  return createHmac("sha256", TOKEN_SECRET)
    .update(encodedPayload)
    .digest("base64url");
}

/**
 * Issues a short-lived, IP-bound translate token.
 * Format: <base64url-payload>.<base64url-signature>
 * Base64url contains only [A-Za-z0-9_-], so a literal dot is unambiguous as
 * the separator regardless of the IP format (IPv4 or IPv6).
 */
export function issueTranslateToken(ip: string): string {
  const payload: TokenPayload = { ip, expiresAt: Date.now() + TOKEN_TTL_MS };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = sign(encodedPayload);
  return `${encodedPayload}.${sig}`;
}

export function verifyTranslateToken(
  token: string,
  ip: string,
): { valid: boolean; reason?: string } {
  const dotIndex = token.lastIndexOf(".");
  if (dotIndex === -1) {
    return { valid: false, reason: "malformed token" };
  }

  const encodedPayload = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);

  const expectedSig = sign(encodedPayload);
  const providedSigBuf = Buffer.from(providedSig, "base64url");
  const expectedSigBuf = Buffer.from(expectedSig, "base64url");

  if (
    providedSigBuf.length !== expectedSigBuf.length ||
    !timingSafeEqual(providedSigBuf, expectedSigBuf)
  ) {
    return { valid: false, reason: "invalid signature" };
  }

  let payload: TokenPayload;
  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as TokenPayload;
  } catch {
    return { valid: false, reason: "malformed token" };
  }

  if (Date.now() > payload.expiresAt) {
    return { valid: false, reason: "token expired" };
  }

  if (payload.ip !== ip) {
    return { valid: false, reason: "token IP mismatch" };
  }

  return { valid: true };
}
