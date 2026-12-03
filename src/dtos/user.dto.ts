import { UserRole } from '../auth/roles';

export interface ICreateUserDTO {
  nombre: string;
  correo: string;
  rol: UserRole;
  contrasena: string;
}
