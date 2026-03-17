import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';

function getKey() {
  if (!process.env.AES_SECRET) {
    throw new Error('AES_SECRET is not defined');
  }
  return crypto.createHash('sha256').update(String(process.env.AES_SECRET)).digest();
}

export function encryptAES(plainText: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  return `${iv.toString('base64')}:${encrypted.toString('base64')}`;
}

export function decryptAES(cipherText: string): string {
  const [ivBase64, payloadBase64] = cipherText.split(':');
  if (!ivBase64 || !payloadBase64) {
    throw new Error('Invalid encrypted payload');
  }
  const iv = Buffer.from(ivBase64, 'base64');
  const encrypted = Buffer.from(payloadBase64, 'base64');
  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}
