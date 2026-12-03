import { UserRole } from '../auth/roles';

export interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  passwordHash: string | null;
}

// Usuario sin datos sensibles: lo que la API puede devolver.
export type PublicUser = Omit<AuthUser, 'passwordHash'> & { createdAt: Date };

export interface CreateUserInput {
  email: string;
  nombre: string;
  rol: UserRole;
  passwordHash: string;
}

export interface UserRepository {
  findByEmail(email: string): Promise<AuthUser | null>;
  create(input: CreateUserInput): Promise<PublicUser>;
}
