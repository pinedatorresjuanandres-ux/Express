import jwt from 'jsonwebtoken';
import { AuthenticatedUser } from './authenticated-user';
import { isUserRole } from './roles';

const ISSUER = 'controllabs-api';
const AUDIENCE = 'controllabs-client';
const TOKEN_LIFETIME_SECONDS = 900; // 15 minutos

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET debe estar configurado con al menos 32 bytes.');
  }
  return secret;
};

// El token solo lleva identidad y rol: nunca contraseña ni hash.
export const createAccessToken = (user: AuthenticatedUser): string =>
  jwt.sign({ email: user.email, rol: user.rol }, getJwtSecret(), {
    algorithm: 'HS256',
    audience: AUDIENCE,
    expiresIn: TOKEN_LIFETIME_SECONDS,
    issuer: ISSUER,
    subject: user.id
  });

// Lanza JsonWebTokenError/TokenExpiredError si la firma o el vencimiento fallan;
// devuelve null si el contenido no tiene la forma esperada.
export const verifyAccessToken = (token: string): AuthenticatedUser | null => {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    audience: AUDIENCE,
    issuer: ISSUER
  });
  if (
    typeof payload === 'string' ||
    typeof payload.sub !== 'string' ||
    typeof payload.email !== 'string' ||
    !isUserRole(payload.rol)
  ) {
    return null;
  }

  return { id: payload.sub, email: payload.email, rol: payload.rol };
};

export { getJwtSecret, TOKEN_LIFETIME_SECONDS };
