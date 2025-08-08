import crypto from 'crypto';

export function verifyJudgemeHmac(headerSignature, rawBody, secret) {
  if (!headerSignature || !rawBody || !secret) return false;
  const digest = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('base64');

  try {
    return crypto.timingSafeEqual(Buffer.from(headerSignature), Buffer.from(digest));
  } catch {
    return false;
  }
}
