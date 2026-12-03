import { Request, Response } from 'express';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { loanService } from '../container';
import { ICreateLoanRequestDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import { LoanOwnership } from '../repositories/loan.repository';

const requireUser = (req: Request): AuthenticatedUser => {
  if (!req.user) {
    throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
  }
  return req.user;
};

// Alcance según el rol: el guarda ve lo que generó, el instructor lo que le
// asignaron y el administrador todo (sin filtro).
const ownershipFor = (user: AuthenticatedUser): LoanOwnership => {
  if (user.rol === 'INSTRUCTOR') return { instructorId: user.id };
  if (user.rol === 'GUARDA') return { guardaId: user.id };
  return {};
};

// Express 5 envía al globalErrorHandler cualquier rechazo de un handler async.
export class LoanController {
  public static createLoan = async (
    req: Request<Record<string, string>, unknown, ICreateLoanRequestDTO>,
    res: Response
  ): Promise<void> => {
    const user = requireUser(req);
    const loan = await loanService.createLoan({
      roomId: req.body.roomId,
      instructorId: req.body.instructorId,
      numeroPc: req.body.numeroPc,
      guardaId: user.id // el guarda autenticado, nunca del body
    });
    res.status(201).json({ success: true, data: loan });
  };

  public static getLoansByFilter = async (
    req: Request<Record<string, string>, unknown, unknown, { roomId?: string }>,
    res: Response
  ): Promise<void> => {
    const user = requireUser(req);
    // validateLoanSearchQuery ya garantizó que roomId es un UUID o no viene.
    const { roomId } = req.query;
    const loans = await loanService.getLoans({ roomId, ...ownershipFor(user) });
    res.status(200).json({ success: true, data: loans });
  };

  public static getLoanById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = requireUser(req);
    const loan = await loanService.getLoanDetail(req.params.id, ownershipFor(user));
    res.status(200).json({ success: true, data: loan });
  };

  public static acceptLoanInventory = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = requireUser(req);
    const loan = await loanService.acceptLoan(req.params.id, user.id);
    res.status(200).json({ success: true, data: loan });
  };
}
