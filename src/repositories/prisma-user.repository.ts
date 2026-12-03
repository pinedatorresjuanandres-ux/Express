import { Prisma, PrismaClient } from '@prisma/client';
import { isUserRole } from '../auth/roles';
import { DomainError } from '../errors/domain.error';
import {
  AuthUser,
  CreateUserInput,
  PublicUser,
  UserRepository
} from './user.repository';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly database: PrismaClient) {}

  public async findByEmail(email: string): Promise<AuthUser | null> {
    const user = await this.database.user.findUnique({ where: { email } });
    if (!user) return null;
    if (!isUserRole(user.rol)) {
      throw new Error(`Rol de usuario no reconocido en la base de datos: ${user.rol}`);
    }

    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
      activo: user.activo,
      passwordHash: user.passwordHash
    };
  }

  public async create(input: CreateUserInput): Promise<PublicUser> {
    try {
      const user = await this.database.user.create({
        data: input,
        select: { id: true, email: true, nombre: true, rol: true, activo: true, createdAt: true }
      });
      return { ...user, rol: input.rol };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DomainError('CONFLICT', 'Ya existe un usuario con ese correo.');
      }
      throw error;
    }
  }
}
