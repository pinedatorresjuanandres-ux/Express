import { PaginationQuery } from './pagination.dto';
import { IncidentPriority, IncidentStatus } from '../models/incident.model';

// El cliente no elige quién reporta: se toma de la identidad autenticada.
export interface ICreateIncidentRequestDTO {
  equipmentId: string;
  descripcion: string;
  prioridad: IncidentPriority;
}

export interface ICreateIncidentDTO extends ICreateIncidentRequestDTO {
  reportedBy: string;
}

export interface IUpdateIncidentStatusDTO {
  estado: IncidentStatus;
}

export interface IncidentFilters extends PaginationQuery {
  estado?: IncidentStatus;
  prioridad?: IncidentPriority;
  equipmentId?: string;
  reportedBy?: string;
}
