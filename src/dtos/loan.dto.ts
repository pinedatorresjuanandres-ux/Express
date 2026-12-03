// DTO interno: lo que el servicio necesita para crear el préstamo.
export interface ICreateLoanDTO {
  roomId: string;
  instructorId: string;
  guardaId: string;
  numeroPc: number;
}

// Cuerpo HTTP que envía el guarda. No incluye guardaId: sale del JWT,
// nunca del cliente, para evitar que alguien se haga pasar por otro guarda.
export interface ICreateLoanRequestDTO {
  roomId: string;
  instructorId: string;
  numeroPc: number;
}
