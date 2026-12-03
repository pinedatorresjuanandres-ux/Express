export interface ICreateLoanDTO {
  roomId: string;
  instructorId: string;
  guardaId: string;
  numeroPc: number;
}

// El cliente no puede elegir el guarda: se obtiene de la identidad autenticada.
export interface ICreateLoanRequestDTO {
  roomId: string;
  instructorId: string;
  numeroPc: number;
}
