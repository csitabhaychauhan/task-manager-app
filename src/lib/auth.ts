import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './jwt';

export function requireAuth(req: NextRequest): { userId: string } {
  const token = req.cookies.get('taskapp_token')?.value;
  if (!token) {
    throw new Error('Unauthorized');
  }

  const decoded = verifyToken(token);
  if (!decoded || !decoded.userId) {
    throw new Error('Unauthorized');
  }

  return { userId: decoded.userId };
}

export function createAuthenticatedResponse(data: any, status = 200) {
  return NextResponse.json(data, { status });
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json({ error: message }, { status: 401 });
}
