import { ICreateIncidentDTO, IncidentFilters } from '../dtos/incident.dto';
import { Paginated } from '../dtos/pagination.dto';
import { Incident, IncidentStatus } from '../models/incident.model';

export interface IncidentRepository {
  create(input: ICreateIncidentDTO): Promise<Incident>;
  findAll(filters: IncidentFilters): Promise<Paginated<Incident>>;
  findById(id: string): Promise<Incident | null>;
  // Cambia el estado solo si sigue siendo `from` (evita carreras); null si ya cambió.
  updateStatus(id: string, from: IncidentStatus, to: IncidentStatus): Promise<Incident | null>;
}
