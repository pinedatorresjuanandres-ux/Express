import { Paginated } from '../dtos/pagination.dto';
import {
  EquipmentFilters,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';
import { DomainError } from '../errors/domain.error';
import { Equipment, EquipmentStatus, EquipmentType } from '../models/equipment.model';
import { EquipmentRepository } from '../repositories/equipment.repository';
import { RoomRepository } from '../repositories/room.repository';

const notFound = (id: string): DomainError =>
  new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);

export class EquipmentService {
  constructor(
    private readonly equipmentRepository: EquipmentRepository,
    private readonly roomRepository: RoomRepository
  ) {}

  public async createEquipment(input: ICreateEquipmentDTO): Promise<Equipment> {
    const roomId = input.roomId.toLowerCase();
    await this.ensureRoomAccepts(roomId, input.tipo);
    return this.equipmentRepository.create({
      ...input,
      placaSena: input.placaSena.trim(),
      codigoActivo: input.codigoActivo.trim(),
      roomId
    });
  }

  public getEquipment(filters: EquipmentFilters): Promise<Paginated<Equipment>> {
    return this.equipmentRepository.findAll({ ...filters, roomId: filters.roomId?.toLowerCase() });
  }

  public async getEquipmentDetail(id: string): Promise<Equipment> {
    const equipment = await this.equipmentRepository.findById(id.toLowerCase());
    if (!equipment) throw notFound(id);
    return equipment;
  }

  public async updateEquipment(id: string, input: IUpdateEquipmentDTO): Promise<Equipment> {
    const current = await this.getEquipmentDetail(id);
    // Convertir un equipo en COMPUTADOR ocupa un cupo de la capacidad del salón.
    if (input.tipo === 'COMPUTADOR' && current.tipo !== 'COMPUTADOR') {
      await this.ensureRoomAccepts(current.roomId, 'COMPUTADOR', current.id);
    }
    const equipment = await this.equipmentRepository.update(current.id, {
      placaSena: input.placaSena?.trim(),
      codigoActivo: input.codigoActivo?.trim(),
      tipo: input.tipo
    });
    if (!equipment) throw notFound(id);
    return equipment;
  }

  public async moveEquipment(id: string, roomId: string): Promise<Equipment> {
    const current = await this.getEquipmentDetail(id);
    const targetRoomId = roomId.toLowerCase();
    if (current.estado === 'FUERA_DE_SERVICIO') {
      throw new DomainError('CONFLICT', 'Un equipo fuera de servicio no puede ser trasladado.');
    }
    if (current.roomId === targetRoomId) return current;

    await this.ensureRoomAccepts(targetRoomId, current.tipo);
    const equipment = await this.equipmentRepository.move(current.id, targetRoomId);
    if (!equipment) throw notFound(id);
    return equipment;
  }

  public async setEquipmentStatus(id: string, estado: EquipmentStatus): Promise<Equipment> {
    const equipment = await this.equipmentRepository.setStatus(id.toLowerCase(), estado);
    if (!equipment) throw notFound(id);
    return equipment;
  }

  // El salón debe existir, estar OPERATIVO y, para computadores, tener cupo libre.
  private async ensureRoomAccepts(
    roomId: string,
    tipo: EquipmentType,
    excludeEquipmentId?: string
  ): Promise<void> {
    const room = await this.roomRepository.findById(roomId);
    if (!room) {
      throw new DomainError('NOT_FOUND', `No existe un salón con identificador ${roomId}.`);
    }
    if (room.estado !== 'OPERATIVO') {
      throw new DomainError('VALIDATION_ERROR', `El salón ${room.nombre} no está OPERATIVO.`);
    }
    if (tipo === 'COMPUTADOR') {
      const installed = await this.equipmentRepository.countComputersByRoom(roomId, excludeEquipmentId);
      if (installed >= room.capacidadPcs) {
        throw new DomainError(
          'VALIDATION_ERROR',
          `El salón ${room.nombre} ya tiene ${installed} computadores y su capacidad es ${room.capacidadPcs}.`
        );
      }
    }
  }
}
