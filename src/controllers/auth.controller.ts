import { Request, Response } from 'express';
import { authService } from '../auth-container';
import { LoginDTO } from '../dtos/auth.dto';
import { DomainError } from '../errors/domain.error';

// Express 5 envía al globalErrorHandler cualquier rechazo de un handler async.
export class AuthController {
  public static login = async (
    req: Request<Record<string, string>, unknown, LoginDTO>,
    res: Response
  ): Promise<void> => {
    const result = await authService.login(req.body.email, req.body.password);
    res.status(200).json({ success: true, data: result });
  };

  public static me = (req: Request, res: Response): void => {
    if (!req.user) {
      throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
    }
    res.status(200).json({ success: true, data: req.user });
  };
}
