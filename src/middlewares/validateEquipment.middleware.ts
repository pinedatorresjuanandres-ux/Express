import { NextFunction, Request, Response } from 'express';
import { isEquipmentStatus, isEquipmentType } from '../models/equipment.model';
import {
  hasOnlyFields,
  isNonEmptyText,
  isObject,
  isUuid,
  parsePagination,
  sendValidationError
} from './validation';

const TYPES_HINT = 'COMPUTADOR | MOUSE | TECLADO | CARGADOR | TELEVISOR | CONTROL_TV';
const STATUS_HINT = 'OPERATIVO | MANTENIMIENTO | FUERA_DE_SERVICIO';

export const validateEquipmentPayload = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  const valid =
    isObject(body) &&
    hasOnlyFields(body, ['placaSena', 'codigoActivo', 'tipo', 'roomId', 'estado']) &&
    isNonEmptyText(body.placaSena, 50) &&
    isNonEmptyText(body.codigoActivo, 100) &&
    isEquipmentType(body.tipo) &&
    isUuid(body.roomId) &&
    (body.estado === undefined || isEquipmentStatus(body.estado));

  if (!valid) {
    sendValidationError(
      res,
      `Datos del equipo inválidos: placaSena (máx. 50), codigoActivo (máx. 100), tipo ${TYPES_HINT}, roomId UUID y estado opcional ${STATUS_HINT}.`
    );
    return;
  }
  next();
};

export const validateEquipmentUpdate = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  const valid =
    isObject(body) &&
    Object.keys(body).length > 0 &&
    hasOnlyFields(body, ['placaSena', 'codigoActivo', 'tipo']) &&
    (body.placaSena === undefined || isNonEmptyText(body.placaSena, 50)) &&
    (body.codigoActivo === undefined || isNonEmptyText(body.codigoActivo, 100)) &&
    (body.tipo === undefined || isEquipmentType(body.tipo));

  if (!valid) {
    sendValidationError(
      res,
      'Datos de actualización del equipo inválidos. Envía al menos uno: placaSena, codigoActivo o tipo. Para trasladar usa /move y para el estado /status.'
    );
    return;
  }
  next();
};

export const validateEquipmentMove = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (!(isObject(body) && hasOnlyFields(body, ['roomId']) && isUuid(body.roomId))) {
    sendValidationError(res, 'Envía el salón destino como { "roomId": "<UUID>" }.');
    return;
  }
  next();
};

export const validateEquipmentStatus = (req: Request, res: Response, next: NextFunction): void => {
  const body: unknown = req.body;
  if (!(isObject(body) && hasOnlyFields(body, ['estado']) && isEquipmentStatus(body.estado))) {
    sendValidationError(res, `El estado del equipo debe ser ${STATUS_HINT}.`);
    return;
  }
  next();
};

export const validateEquipmentIdParameter = (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void => {
  if (!isUuid(req.params.id)) {
    sendValidationError(res, 'El identificador del equipo debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateEquipmentQuery = (req: Request, res: Response, next: NextFunction): void => {
  const query = req.query as Record<string, unknown>;
  const valid =
    hasOnlyFields(query, ['roomId', 'estado', 'tipo', 'page', 'limit']) &&
    (query.roomId === undefined || isUuid(query.roomId)) &&
    (query.estado === undefined || isEquipmentStatus(query.estado)) &&
    (query.tipo === undefined || isEquipmentType(query.tipo)) &&
    parsePagination(query) !== null;

  if (!valid) {
    sendValidationError(
      res,
      'Filtros de equipo inválidos. Usa roomId, estado, tipo, page y limit (máx. 100) con valores válidos.'
    );
    return;
  }
  next();
};
