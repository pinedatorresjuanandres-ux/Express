export const EQUIPMENT_TYPES = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const EQUIPMENT_STATUSES = ['OPERATIVO', 'MANTENIMIENTO', 'FUERA_DE_SERVICIO'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export const isEquipmentType = (value: unknown): value is EquipmentType =>
  typeof value === 'string' && (EQUIPMENT_TYPES as readonly string[]).includes(value);

export const isEquipmentStatus = (value: unknown): value is EquipmentStatus =>
  typeof value === 'string' && (EQUIPMENT_STATUSES as readonly string[]).includes(value);

export interface Equipment {
  id: string;
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado: EquipmentStatus;
}
