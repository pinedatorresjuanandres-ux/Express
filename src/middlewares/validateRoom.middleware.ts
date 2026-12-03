import { NextFunction, Request, Response } from 'express';
import { isRoomStatus } from '../models/room.model';
import {
  hasOnlyFields,
  isNonEmptyText,
  isObject,
  isUuid,
  parsePagination,
  sendValidationError
} from './validation';

const isCapacity = (value: unknown): boolean =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 1000;

export const validateRoomPayload = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  const valid =
    isObject(body) &&
    hasOnlyFields(body, ['nombre', 'bloque', 'capacidadPcs', 'estado']) &&
    isNonEmptyText(body.nombre, 100) &&
    isNonEmptyText(body.bloque, 50) &&
    isCapacity(body.capacidadPcs) &&
    (body.estado === undefined || isRoomStatus(body.estado));

  if (!valid) {
    sendValidationError(
      res,
      'Datos del salón inválidos: nombre (máx. 100), bloque (máx. 50), capacidadPcs entero >= 0 y estado opcional OPERATIVO | MANTENIMIENTO | INACTIVO.'
    );
    return;
  }
  next();
};

export const validateRoomUpdate = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  const valid =
    isObject(body) &&
    Object.keys(body).length > 0 &&
    hasOnlyFields(body, ['nombre', 'bloque', 'capacidadPcs']) &&
    (body.nombre === undefined || isNonEmptyText(body.nombre, 100)) &&
    (body.bloque === undefined || isNonEmptyText(body.bloque, 50)) &&
    (body.capacidadPcs === undefined || isCapacity(body.capacidadPcs));

  if (!valid) {
    sendValidationError(
      res,
      'Datos de actualización del salón inválidos. Envía al menos uno: nombre, bloque o capacidadPcs. Para el estado usa PATCH /rooms/:id/status.'
    );
    return;
  }
  next();
};

export const validateRoomStatus = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (!(isObject(body) && hasOnlyFields(body, ['estado']) && isRoomStatus(body.estado))) {
    sendValidationError(res, 'El estado del salón debe ser OPERATIVO, MANTENIMIENTO o INACTIVO.');
    return;
  }
  next();
};

export const validateRoomIdParameter = (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void => {
  if (!isUuid(req.params.id)) {
    sendValidationError(res, 'El identificador del salón debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateRoomQuery = (req: Request, res: Response, next: NextFunction): void => {
  const query = req.query as Record<string, unknown>;
  const valid =
    hasOnlyFields(query, ['estado', 'bloque', 'page', 'limit']) &&
    (query.estado === undefined || isRoomStatus(query.estado)) &&
    (query.bloque === undefined || isNonEmptyText(query.bloque, 50)) &&
    parsePagination(query) !== null;

  if (!valid) {
    sendValidationError(
      res,
      'Filtros de salón inválidos. Usa estado, bloque, page y limit (máx. 100) con valores válidos.'
    );
    return;
  }
  next();
};
