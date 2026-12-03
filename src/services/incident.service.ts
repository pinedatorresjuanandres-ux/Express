import { ICreateIncidentDTO, IncidentFilters } from '../dtos/incident.dto';
import { Paginated } from '../dtos/pagination.dto';
import { DomainError } from '../errors/domain.error';
import { Incident, INCIDENT_TRANSITIONS, IncidentStatus } from '../models/incident.model';
import { EquipmentRepository } from '../repositories/equipment.repository';
import { IncidentRepository } from '../repositories/incident.repository';

const notFound = (id: string): DomainError =>
  new DomainError('NOT_FOUND', `No existe una novedad con identificador ${id}.`);

export class IncidentService {
  constructor(
    private readonly incidentRepository: IncidentRepository,
    private readonly equipmentRepository: EquipmentRepository
  ) {}

  public async createIncident(input: ICreateIncidentDTO): Promise<Incident> {
    const equipmentId = input.equipmentId.toLowerCase();
    if (!(await this.equipmentRepository.findById(equipmentId))) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${input.equipmentId}.`);
    }
    return this.incidentRepository.create({
      ...input,
      equipmentId,
      descripcion: input.descripcion.trim()
    });
  }

  public getIncidents(filters: IncidentFilters): Promise<Paginated<Incident>> {
    return this.incidentRepository.findAll({
      ...filters,
      equipmentId: filters.equipmentId?.toLowerCase()
    });
  }

  // reportedBy: si viene, solo se permite ver la novedad a quien la reportó.
  public async getIncidentDetail(id: string, reportedBy?: string): Promise<Incident> {
    const incident = await this.incidentRepository.findById(id);
    if (!incident) throw notFound(id);
    if (reportedBy && incident.reportedBy !== reportedBy) {
      throw new DomainError('FORBIDDEN', 'No tienes permiso para consultar esta novedad.');
    }
    return incident;
  }

  public async changeStatus(id: string, estado: IncidentStatus): Promise<Incident> {
    const current = await this.getIncidentDetail(id);
    if (!INCIDENT_TRANSITIONS[current.estado].includes(estado)) {
      throw new DomainError(
        'CONFLICT',
        `No se puede pasar una novedad de ${current.estado} a ${estado}. El flujo es PENDIENTE -> EN_PROCESO -> RESUELTA.`
      );
    }
    const updated = await this.incidentRepository.updateStatus(id, current.estado, estado);
    if (!updated) {
      throw new DomainError('CONFLICT', 'La novedad cambió de estado mientras se procesaba la solicitud.');
    }
    return updated;
  }
}
