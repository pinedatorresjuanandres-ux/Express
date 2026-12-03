import { PaginationQuery } from './pagination.dto';
import { EquipmentStatus, EquipmentType } from '../models/equipment.model';

export interface ICreateEquipmentDTO {
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado?: EquipmentStatus;
}

export interface IUpdateEquipmentDTO {
  placaSena?: string;
  codigoActivo?: string;
  tipo?: EquipmentType;
}

export interface IMoveEquipmentDTO {
  roomId: string;
}

export interface IUpdateEquipmentStatusDTO {
  estado: EquipmentStatus;
}

export interface EquipmentFilters extends PaginationQuery {
  roomId?: string;
  estado?: EquipmentStatus;
  tipo?: EquipmentType;
}
