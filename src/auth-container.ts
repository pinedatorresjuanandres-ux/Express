import { prisma } from './db/prisma';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { AuthService } from './services/auth.service';
import { UserService } from './services/user.service';

const userRepository = new PrismaUserRepository(prisma);
export const authService = new AuthService(userRepository);
export const userService = new UserService(userRepository);
