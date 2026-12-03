import { Prisma, PrismaClient, Room as PrismaRoom } from '@prisma/client';
import { Paginated } from '../dtos/pagination.dto';
import { ICreateRoomDTO, IUpdateRoomDTO, RoomFilters } from '../dtos/room.dto';
import { isPrismaNotFound, translatePrismaError } from '../errors/prisma-error.mapper';
import { toSkipTake } from '../middlewares/validation';
import { isRoomStatus, Room, RoomStatus } from '../models/room.model';
import { RoomRepository } from './room.repository';

const DUPLICATE_NAME = { P2002: 'Ya existe un salón con ese nombre.' };

const toDomain = (room: PrismaRoom): Room => {
  if (!isRoomStatus(room.estado)) {
    throw new Error(`Estado de salón no reconocido en la base de datos: ${room.estado}`);
  }
  return {
    id: room.id,
    nombre: room.nombre,
    bloque: room.bloque,
    capacidadPcs: room.capacidadPcs,
    estado: room.estado
  };
};

export class PrismaRoomRepository implements RoomRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateRoomDTO): Promise<Room> {
    try {
      const room = await this.database.room.create({
        data: {
          nombre: input.nombre,
          bloque: input.bloque,
          capacidadPcs: input.capacidadPcs,
          estado: input.estado ?? 'OPERATIVO'
        }
      });
      return toDomain(room);
    } catch (error) {
      throw translatePrismaError(error, DUPLICATE_NAME);
    }
  }

  public async findAll(filters: RoomFilters): Promise<Paginated<Room>> {
    const where: Prisma.RoomWhereInput = { estado: filters.estado, bloque: filters.bloque };
    const [rows, total] = await this.database.$transaction([
      this.database.room.findMany({ where, orderBy: { nombre: 'asc' }, ...toSkipTake(filters) }),
      this.database.room.count({ where })
    ]);
    return { items: rows.map(toDomain), total };
  }

  public async findById(id: string): Promise<Room | null> {
    const room = await this.database.room.findUnique({ where: { id } });
    return room ? toDomain(room) : null;
  }

  public async update(id: string, input: IUpdateRoomDTO): Promise<Room | null> {
    try {
      return toDomain(await this.database.room.update({ where: { id }, data: input }));
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw translatePrismaError(error, DUPLICATE_NAME);
    }
  }

  public async setStatus(id: string, estado: RoomStatus): Promise<Room | null> {
    try {
      return toDomain(await this.database.room.update({ where: { id }, data: { estado } }));
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw translatePrismaError(error);
    }
  }
}
