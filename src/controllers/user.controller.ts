import { Request, Response } from 'express';
import { userService } from '../auth-container';
import { ICreateUserDTO } from '../dtos/user.dto';

export class UserController {
  public static getUsers = (req: Request, res: Response): void => {
    // TODO: llamar al servicio y responder con el listado de usuarios.
    res.status(501).json({
      success: false,
      message: 'El listado de usuarios todavía no está implementado.'
    });
  };

  // Express 5 envía al globalErrorHandler cualquier rechazo (p. ej. correo duplicado -> 409).
  public static createUser = async (
    req: Request<Record<string, string>, unknown, ICreateUserDTO>,
    res: Response
  ): Promise<void> => {
    const user = await userService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  };

  public static getUserById = (req: Request, res: Response): void => {
    const { id } = req.params;
    // TODO: pasar id a la operación de consulta y responder con el usuario encontrado.
    res.status(501).json({
      success: false,
      message: `La consulta del usuario ${id} todavía no está implementada.`
    });
  };

  public static updateUser = (req: Request, res: Response): void => {
    const { id } = req.params;
    // TODO: pasar id y los campos de req.body (rol, estado o contraseña) a la operación de actualización parcial.
    res.status(501).json({
      success: false,
      message: `La actualización del usuario ${id} todavía no está implementada.`
    });
  };

  public static deleteUser = (req: Request, res: Response): void => {
    const { id } = req.params;
    // TODO: pasar id a la operación de eliminación lógica y responder con el resultado.
    res.status(501).json({
      success: false,
      message: `La eliminación del usuario ${id} todavía no está implementada.`
    });
  };
}
