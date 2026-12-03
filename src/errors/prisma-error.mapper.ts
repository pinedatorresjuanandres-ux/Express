import { Prisma } from '@prisma/client';
import { DomainError } from './domain.error';

type PrismaMessages = Partial<Record<'P2002' | 'P2003', string>>;

export const isPrismaNotFound = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';

// Traduce los errores conocidos de Prisma a DomainError; el resto llega intacto al manejador global.
export const translatePrismaError = (error: unknown, messages: PrismaMessages = {}): unknown => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return error;
  if (error.code === 'P2002') {
    return new DomainError('CONFLICT', messages.P2002 ?? 'Ya existe un registro con esos datos.');
  }
  if (error.code === 'P2003') {
    return new DomainError(
      'VALIDATION_ERROR',
      messages.P2003 ?? 'Uno de los identificadores referenciados no existe.'
    );
  }
  return error;
};
