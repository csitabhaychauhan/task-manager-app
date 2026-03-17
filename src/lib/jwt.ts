import jwt from 'jsonwebtoken';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined');
}

const JWT_EXPIRES_IN = '7d';
const jwtSecret = process.env.JWT_SECRET as string;

export function signToken(payload: { userId: string }) {
  return jwt.sign(payload, jwtSecret, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string) {
  try {
    const payload = jwt.verify(token, jwtSecret);
    return payload as unknown as { userId: string; iat: number; exp: number };
  } catch {
    return null;
  }
}
