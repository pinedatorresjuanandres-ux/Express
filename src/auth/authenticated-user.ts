import { UserRole } from './roles';

// Identidad verificada que viaja en req.user después de validar el JWT.
export interface AuthenticatedUser {
  id: string;
  email: string;
  rol: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
