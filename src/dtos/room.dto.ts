import { PaginationQuery } from './pagination.dto';
import { RoomStatus } from '../models/room.model';

export interface ICreateRoomDTO {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado?: RoomStatus;
}

export interface IUpdateRoomDTO {
  nombre?: string;
  bloque?: string;
  capacidadPcs?: number;
}

export interface IUpdateRoomStatusDTO {
  estado: RoomStatus;
}

export interface RoomFilters extends PaginationQuery {
  estado?: RoomStatus;
  bloque?: string;
}
