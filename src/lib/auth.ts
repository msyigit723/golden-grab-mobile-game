import { SignJWT, jwtVerify } from 'jose';

// In production, you must set JWT_SECRET in your environment variables.
// Use bracket notation to prevent Next.js/Webpack from statically inlining the variable differently
// between Server Components and API Routes during development.
const getSecret = () => {
  const secret = process.env['JWT_SECRET'];
  if (process.env.NODE_ENV === 'production' && !secret) {
    throw new Error('JWT_SECRET environment variable is missing in production');
  }
  // Use provided secret or fallback for development
  const finalSecret = secret || 'fallback_development_secret_only_12345';
  return new TextEncoder().encode(finalSecret);
};

const ISSUER = 'golden-grab-app';
const AUDIENCE = 'golden-grab-users';

export async function signToken(userId: string): Promise<string> {
  const secret = getSecret();
  
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime('1y') // Set to match the cookie expiration (1 year)
    .sign(secret);
    
  return token;
}

export async function verifyToken(token: string): Promise<string | null> {
  try {
    const secret = getSecret();
    const { payload } = await jwtVerify(token, secret, {
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    
    // We expect the 'sub' claim to hold our user ID
    if (!payload.sub) {
      return null;
    }
    
    return payload.sub;
  } catch (error) {
    console.error('JWT Verification failed:', error);
    return null;
  }
}
