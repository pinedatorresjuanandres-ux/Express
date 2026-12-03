export const INCIDENT_PRIORITIES = ['BAJA', 'MEDIA', 'ALTA'] as const;
export type IncidentPriority = (typeof INCIDENT_PRIORITIES)[number];

export const INCIDENT_STATUSES = ['PENDIENTE', 'EN_PROCESO', 'RESUELTA'] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];

// Flujo permitido: PENDIENTE -> EN_PROCESO -> RESUELTA (sin saltos ni retrocesos).
export const INCIDENT_TRANSITIONS: Record<IncidentStatus, readonly IncidentStatus[]> = {
  PENDIENTE: ['EN_PROCESO'],
  EN_PROCESO: ['RESUELTA'],
  RESUELTA: []
};

export const isIncidentPriority = (value: unknown): value is IncidentPriority =>
  typeof value === 'string' && (INCIDENT_PRIORITIES as readonly string[]).includes(value);

export const isIncidentStatus = (value: unknown): value is IncidentStatus =>
  typeof value === 'string' && (INCIDENT_STATUSES as readonly string[]).includes(value);

export interface Incident {
  id: string;
  equipmentId: string;
  reportedBy: string;
  descripcion: string;
  prioridad: IncidentPriority;
  estado: IncidentStatus;
  createdAt: Date;
}
