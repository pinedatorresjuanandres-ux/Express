import { Equipment as PrismaEquipment, Prisma, PrismaClient } from '@prisma/client';
import { Paginated } from '../dtos/pagination.dto';
import {
  EquipmentFilters,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';
import { isPrismaNotFound, translatePrismaError } from '../errors/prisma-error.mapper';
import { toSkipTake } from '../middlewares/validation';
import {
  Equipment,
  EquipmentStatus,
  isEquipmentStatus,
  isEquipmentType
} from '../models/equipment.model';
import { EquipmentRepository } from './equipment.repository';

const DUPLICATE_CODES = { P2002: 'La placa SENA o el código de activo ya están registrados.' };

const toDomain = (equipment: PrismaEquipment): Equipment => {
  if (!isEquipmentType(equipment.tipo) || !isEquipmentStatus(equipment.estado)) {
    throw new Error(
      `Tipo o estado de equipo no reconocido en la base de datos: ${equipment.tipo} / ${equipment.estado}`
    );
  }
  return {
    id: equipment.id,
    placaSena: equipment.placaSena,
    codigoActivo: equipment.codigoActivo,
    tipo: equipment.tipo,
    roomId: equipment.roomId,
    estado: equipment.estado
  };
};

export class PrismaEquipmentRepository implements EquipmentRepository {
  constructor(private readonly database: PrismaClient) {}

  public countComputersByRoom(roomId: string, excludeEquipmentId?: string): Promise<number> {
    return this.database.equipment.count({
      where: {
        roomId,
        tipo: 'COMPUTADOR',
        ...(excludeEquipmentId ? { NOT: { id: excludeEquipmentId } } : {})
      }
    });
  }

  public async create(input: ICreateEquipmentDTO): Promise<Equipment> {
    try {
      const equipment = await this.database.equipment.create({
        data: { ...input, estado: input.estado ?? 'OPERATIVO' }
      });
      return toDomain(equipment);
    } catch (error) {
      throw translatePrismaError(error, { ...DUPLICATE_CODES, P2003: 'El salón indicado no existe.' });
    }
  }

  public async findAll(filters: EquipmentFilters): Promise<Paginated<Equipment>> {
    const where: Prisma.EquipmentWhereInput = {
      roomId: filters.roomId,
      estado: filters.estado,
      tipo: filters.tipo
    };
    const [rows, total] = await this.database.$transaction([
      this.database.equipment.findMany({
        where,
        orderBy: { placaSena: 'asc' },
        ...toSkipTake(filters)
      }),
      this.database.equipment.count({ where })
    ]);
    return { items: rows.map(toDomain), total };
  }

  public async findById(id: string): Promise<Equipment | null> {
    const equipment = await this.database.equipment.findUnique({ where: { id } });
    return equipment ? toDomain(equipment) : null;
  }

  public async update(id: string, input: IUpdateEquipmentDTO): Promise<Equipment | null> {
    try {
      return toDomain(await this.database.equipment.update({ where: { id }, data: input }));
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw translatePrismaError(error, DUPLICATE_CODES);
    }
  }

  public async move(id: string, roomId: string): Promise<Equipment | null> {
    try {
      return toDomain(await this.database.equipment.update({ where: { id }, data: { roomId } }));
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw translatePrismaError(error, { P2003: 'El salón destino no existe.' });
    }
  }

  public async setStatus(id: string, estado: EquipmentStatus): Promise<Equipment | null> {
    try {
      return toDomain(await this.database.equipment.update({ where: { id }, data: { estado } }));
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw translatePrismaError(error);
    }
  }
}
