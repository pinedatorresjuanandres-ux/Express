import { Paginated } from '../dtos/pagination.dto';
import { ICreateRoomDTO, IUpdateRoomDTO, RoomFilters } from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import { Room, RoomStatus } from '../models/room.model';
import { EquipmentRepository } from '../repositories/equipment.repository';
import { RoomRepository } from '../repositories/room.repository';

const notFound = (id: string): DomainError =>
  new DomainError('NOT_FOUND', `No existe un salón con identificador ${id}.`);

export class RoomService {
  constructor(
    private readonly roomRepository: RoomRepository,
    private readonly equipmentRepository: EquipmentRepository
  ) {}

  public createRoom(input: ICreateRoomDTO): Promise<Room> {
    return this.roomRepository.create({
      ...input,
      nombre: input.nombre.trim(),
      bloque: input.bloque.trim()
    });
  }

  public getRooms(filters: RoomFilters): Promise<Paginated<Room>> {
    return this.roomRepository.findAll(filters);
  }

  public async getRoomDetail(id: string): Promise<Room> {
    const room = await this.roomRepository.findById(id.toLowerCase());
    if (!room) throw notFound(id);
    return room;
  }

  public async updateRoom(id: string, input: IUpdateRoomDTO): Promise<Room> {
    const roomId = id.toLowerCase();
    if (input.capacidadPcs !== undefined) {
      await this.getRoomDetail(roomId);
      const installed = await this.equipmentRepository.countComputersByRoom(roomId);
      if (input.capacidadPcs < installed) {
        throw new DomainError(
          'VALIDATION_ERROR',
          `La capacidad no puede ser menor que los ${installed} computadores instalados en el salón.`
        );
      }
    }

    const room = await this.roomRepository.update(roomId, {
      nombre: input.nombre?.trim(),
      bloque: input.bloque?.trim(),
      capacidadPcs: input.capacidadPcs
    });
    if (!room) throw notFound(id);
    return room;
  }

  public async setRoomStatus(id: string, estado: RoomStatus): Promise<Room> {
    const room = await this.roomRepository.setStatus(id.toLowerCase(), estado);
    if (!room) throw notFound(id);
    return room;
  }
}
