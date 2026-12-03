import { NextFunction, Request, Response } from 'express';
import { isIncidentPriority, isIncidentStatus } from '../models/incident.model';
import {
  hasOnlyFields,
  isNonEmptyText,
  isObject,
  isUuid,
  parsePagination,
  sendValidationError
} from './validation';

const MAX_BIGINT = 9223372036854775807n;

export const isPositiveBigIntId = (value: unknown): value is string =>
  typeof value === 'string' && /^[1-9]\d{0,18}$/.test(value) && BigInt(value) <= MAX_BIGINT;

export const validateIncidentPayload = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  const valid =
    isObject(body) &&
    hasOnlyFields(body, ['equipmentId', 'descripcion', 'prioridad']) &&
    isUuid(body.equipmentId) &&
    isNonEmptyText(body.descripcion, 1000) &&
    isIncidentPriority(body.prioridad);

  if (!valid) {
    sendValidationError(
      res,
      'Datos de la novedad inválidos: equipmentId (UUID), descripcion (máx. 1000) y prioridad BAJA | MEDIA | ALTA.'
    );
    return;
  }
  next();
};

export const validateIncidentStatus = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (!(isObject(body) && hasOnlyFields(body, ['estado']) && isIncidentStatus(body.estado))) {
    sendValidationError(res, 'El estado de la novedad debe ser PENDIENTE, EN_PROCESO o RESUELTA.');
    return;
  }
  next();
};

export const validateIncidentIdParameter = (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void => {
  if (!isPositiveBigIntId(req.params.id)) {
    sendValidationError(res, 'El identificador de la novedad debe ser un entero positivo.');
    return;
  }
  next();
};

export const validateIncidentQuery = (req: Request, res: Response, next: NextFunction): void => {
  const query = req.query as Record<string, unknown>;
  const valid =
    hasOnlyFields(query, ['estado', 'prioridad', 'equipmentId', 'page', 'limit']) &&
    (query.estado === undefined || isIncidentStatus(query.estado)) &&
    (query.prioridad === undefined || isIncidentPriority(query.prioridad)) &&
    (query.equipmentId === undefined || isUuid(query.equipmentId)) &&
    parsePagination(query) !== null;

  if (!valid) {
    sendValidationError(
      res,
      'Filtros de novedad inválidos. Usa estado, prioridad, equipmentId, page y limit (máx. 100) con valores válidos.'
    );
    return;
  }
  next();
};
