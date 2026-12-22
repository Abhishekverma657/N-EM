import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export type UserRole = 'ADMIN' | 'VENDOR';
export type VerificationStatus =
  | 'PENDING_VERIFICATION'
  | 'VERIFIED'
  | 'REJECTED'
  | 'BLACKLISTED';

export interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  companyName?: string;
  verificationStatus: VerificationStatus;
}

const COOKIE_NAME = 'nims_bid_session';

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'nims-hospital-jaipur-fallback-secret';
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionUser): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role as UserRole,
      companyName: payload.companyName ? String(payload.companyName) : undefined,
      verificationStatus: payload.verificationStatus as VerificationStatus,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export { COOKIE_NAME };
