import bcrypt from 'bcryptjs';
import { ICreateUserDTO } from '../dtos/user.dto';
import { PublicUser, UserRepository } from '../repositories/user.repository';

const BCRYPT_ROUNDS = 10;

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  // validateUserPayload ya garantizó formato de correo, rol válido y largo de contraseña.
  public async createUser(input: ICreateUserDTO): Promise<PublicUser> {
    const passwordHash = await bcrypt.hash(input.contrasena, BCRYPT_ROUNDS);
    return this.userRepository.create({
      email: input.correo.trim().toLowerCase(),
      nombre: input.nombre.trim(),
      rol: input.rol,
      passwordHash
    });
  }
}
