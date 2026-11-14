import crypto from 'crypto';

export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key.trim()).digest('hex');
}

export function maskApiKey(key: string): string {
  if (!key || key.length < 8) return '***';
  const prefix = key.substring(0, 8);
  const suffix = key.substring(key.length - 4);
  return `${prefix}...${suffix}`;
}

export function generateSecureApiKey(prefix: 'ais_live' | 'ais_admin' = 'ais_live'): { rawKey: string; keyHash: string; maskedKey: string } {
  const randomBytes = crypto.randomBytes(16).toString('hex');
  const rawKey = `${prefix}_${randomBytes}`;
  const keyHash = hashApiKey(rawKey);
  const maskedKey = maskApiKey(rawKey);
  return { rawKey, keyHash, maskedKey };
}
