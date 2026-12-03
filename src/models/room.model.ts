export const ROOM_STATUSES = ['OPERATIVO', 'MANTENIMIENTO', 'INACTIVO'] as const;
export type RoomStatus = (typeof ROOM_STATUSES)[number];

export const isRoomStatus = (value: unknown): value is RoomStatus =>
  typeof value === 'string' && (ROOM_STATUSES as readonly string[]).includes(value);

export interface Room {
  id: string;
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: RoomStatus;
}
