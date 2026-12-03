import { ICreateLoanDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import {
  Loan,
  LoanFilters,
  LoanRepository
} from '../repositories/loan.repository';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BIGINT = 9223372036854775807n;

export class LoanService {
  constructor(private readonly loanRepository: LoanRepository) {}

  public async createLoan(input: ICreateLoanDTO): Promise<Loan> {
    if (!Number.isInteger(input.numeroPc) || input.numeroPc <= 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El número de PCs debe ser un entero positivo.'
      );
    }

    const instructorId = input.instructorId.toLowerCase();
    if (!(await this.loanRepository.isActiveInstructor(instructorId))) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El instructor seleccionado no existe o no está activo.'
      );
    }

    return this.loanRepository.create({
      roomId: input.roomId.toLowerCase(),
      instructorId,
      guardaId: input.guardaId.toLowerCase(),
      numeroPc: input.numeroPc
    });
  }

  public async getLoans(filters: LoanFilters = {}): Promise<Loan[]> {
    if (filters.roomId !== undefined && !UUID_PATTERN.test(filters.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro roomId debe ser un UUID válido.'
      );
    }
    return this.loanRepository.findAll({
      roomId: filters.roomId?.toLowerCase(),
      instructorId: filters.instructorId?.toLowerCase(),
      guardaId: filters.guardaId?.toLowerCase()
    });
  }

  public async getLoanDetail(
    id: string,
    ownership: Pick<LoanFilters, 'instructorId' | 'guardaId'> = {}
  ): Promise<Loan> {
    this.validateId(id);
    const loan = await this.loanRepository.findById(id);
    if (!loan) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un préstamo con identificador ${id}.`
      );
    }
    if (
      (ownership.instructorId && loan.instructorId !== ownership.instructorId) ||
      (ownership.guardaId && loan.guardaId !== ownership.guardaId)
    ) {
      throw new DomainError('FORBIDDEN', 'No tienes permiso para consultar este préstamo.');
    }
    return loan;
  }

  public async acceptLoan(id: string, instructorId: string): Promise<Loan> {
    this.validateId(id);
    await this.getLoanDetail(id, { instructorId });
    const updatedLoan = await this.loanRepository.updateStatus(
      id,
      'PENDIENTE_APROBACION',
      'APROBADO_Y_FIRMADO'
    );
    if (updatedLoan) {
      return updatedLoan;
    }

    const currentLoan = await this.loanRepository.findById(id);
    if (!currentLoan) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un préstamo con identificador ${id}.`
      );
    }
    if (currentLoan.instructorId !== instructorId) {
      throw new DomainError('FORBIDDEN', 'No tienes permiso para aceptar este préstamo.');
    }
    throw new DomainError(
      'CONFLICT',
      'El préstamo ya fue aceptado y no puede aceptarse nuevamente.'
    );
  }

  // Entero positivo dentro del rango de BIGINT de PostgreSQL.
  private validateId(id: string): void {
    if (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > MAX_BIGINT) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del préstamo debe ser un entero positivo.'
      );
    }
  }
}
