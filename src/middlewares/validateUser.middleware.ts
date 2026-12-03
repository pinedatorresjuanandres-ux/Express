import { Request, Response, NextFunction } from 'express';
import { isUserRole } from '../auth/roles';
import { ICreateUserDTO } from '../dtos/user.dto';

const ALLOWED_FIELDS = new Set(['nombre', 'correo', 'rol', 'contrasena']);

const validateCreateUser = (value: unknown): value is ICreateUserDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const user = value as Record<string, unknown>;
  if (!Object.keys(user).every((key) => ALLOWED_FIELDS.has(key))) return false;

  const passwordBytes =
    typeof user.contrasena === 'string' ? Buffer.byteLength(user.contrasena, 'utf8') : 0;

  return (
    typeof user.nombre === 'string' &&
    user.nombre.trim() !== '' &&
    user.nombre.trim().length <= 150 &&
    typeof user.correo === 'string' &&
    user.correo.length <= 255 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.correo.trim()) &&
    isUserRole(user.rol) &&
    // bcrypt solo usa los primeros 72 bytes.
    passwordBytes >= 8 &&
    passwordBytes <= 72
  );
};

export const validateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!validateCreateUser(req.body)) {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error:
        'Datos del usuario inválidos: nombre (máx. 150), correo válido, rol ADMIN | GUARDA | INSTRUCTOR y contraseña de 8 a 72 bytes.'
    });
    return;
  }
  next();
};
