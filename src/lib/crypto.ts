import crypto from 'crypto';

// Server-side HMAC secret with fallback for development
const HMAC_SECRET = process.env.VIVIDBILL_HMAC_SECRET || 'development_hmac_secret_key_vividbill_2026';

/**
 * Generates an HMAC-SHA256 signature for a specific invoice and amount.
 * The payload is structured as `invoiceId:amountCents` to ensure integrity of both values.
 */
export function generateHmac(invoiceId: string, amountCents: number): string {
  return crypto
    .createHmac('sha256', HMAC_SECRET)
    .update(`${invoiceId}:${amountCents}`)
    .digest('hex');
}

/**
 * Verifies if a given HMAC signature matches the calculated signature for the invoice.
 */
export function verifyHmac(invoiceId: string, amountCents: number, signature: string): boolean {
  if (!signature) return false;
  
  const expected = generateHmac(invoiceId, amountCents);
  
  // Timing-safe comparison to prevent timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expected, 'hex')
    );
  } catch {
    return false;
  }
}
