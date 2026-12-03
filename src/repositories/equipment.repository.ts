import { Paginated } from '../dtos/pagination.dto';
import {
  EquipmentFilters,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';
import { Equipment, EquipmentStatus } from '../models/equipment.model';

export interface EquipmentRepository {
  countComputersByRoom(roomId: string, excludeEquipmentId?: string): Promise<number>;
  create(input: ICreateEquipmentDTO): Promise<Equipment>;
  findAll(filters: EquipmentFilters): Promise<Paginated<Equipment>>;
  findById(id: string): Promise<Equipment | null>;
  update(id: string, input: IUpdateEquipmentDTO): Promise<Equipment | null>;
  move(id: string, roomId: string): Promise<Equipment | null>;
  setStatus(id: string, estado: EquipmentStatus): Promise<Equipment | null>;
}
