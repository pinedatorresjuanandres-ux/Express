import { Response } from 'express';
import { PaginationQuery } from '../dtos/pagination.dto';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_PATTERN.test(value);

export const isNonEmptyText = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;

export const hasOnlyFields = (
  value: Record<string, unknown>,
  allowed: readonly string[]
): boolean => Object.keys(value).every((key) => allowed.includes(key));

export const sendValidationError = (res: Response, message: string): void => {
  res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: message });
};

// Devuelve null si page o limit no son enteros positivos (limit <= MAX_LIMIT).
export const parsePagination = (query: Record<string, unknown>): PaginationQuery | null => {
  const result: PaginationQuery = {};
  const { page, limit } = query;

  if (page !== undefined) {
    if (typeof page !== 'string' || !/^[1-9]\d{0,5}$/.test(page)) return null;
    result.page = Number(page);
  }
  if (limit !== undefined) {
    if (typeof limit !== 'string' || !/^[1-9]\d{0,2}$/.test(limit) || Number(limit) > MAX_LIMIT) {
      return null;
    }
    result.limit = Number(limit);
  }
  return result;
};

// skip/take de Prisma: siempre pagina (la semilla tiene miles de equipos).
export const toSkipTake = ({ page, limit }: PaginationQuery): { skip: number; take: number } => {
  const take = limit ?? DEFAULT_LIMIT;
  return { skip: ((page ?? 1) - 1) * take, take };
};
