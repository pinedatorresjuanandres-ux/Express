import { Incident as PrismaIncident, Prisma, PrismaClient } from '@prisma/client';
import { ICreateIncidentDTO, IncidentFilters } from '../dtos/incident.dto';
import { Paginated } from '../dtos/pagination.dto';
import { translatePrismaError } from '../errors/prisma-error.mapper';
import { toSkipTake } from '../middlewares/validation';
import {
  Incident,
  IncidentStatus,
  isIncidentPriority,
  isIncidentStatus
} from '../models/incident.model';
import { IncidentRepository } from './incident.repository';

const toDomain = (incident: PrismaIncident): Incident => {
  if (!isIncidentPriority(incident.prioridad) || !isIncidentStatus(incident.estado)) {
    throw new Error(
      `Prioridad o estado de novedad no reconocido: ${incident.prioridad} / ${incident.estado}`
    );
  }
  return {
    id: incident.id.toString(),
    equipmentId: incident.equipmentId,
    reportedBy: incident.reportedBy,
    descripcion: incident.descripcion,
    prioridad: incident.prioridad,
    estado: incident.estado,
    createdAt: incident.createdAt
  };
};

export class PrismaIncidentRepository implements IncidentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateIncidentDTO): Promise<Incident> {
    try {
      return toDomain(await this.database.incident.create({ data: input }));
    } catch (error) {
      throw translatePrismaError(error, { P2003: 'El equipo o el usuario indicados no existen.' });
    }
  }

  public async findAll(filters: IncidentFilters): Promise<Paginated<Incident>> {
    const where: Prisma.IncidentWhereInput = {
      estado: filters.estado,
      prioridad: filters.prioridad,
      equipmentId: filters.equipmentId,
      reportedBy: filters.reportedBy
    };
    const [rows, total] = await this.database.$transaction([
      this.database.incident.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        ...toSkipTake(filters)
      }),
      this.database.incident.count({ where })
    ]);
    return { items: rows.map(toDomain), total };
  }

  public async findById(id: string): Promise<Incident | null> {
    const incident = await this.database.incident.findUnique({ where: { id: BigInt(id) } });
    return incident ? toDomain(incident) : null;
  }

  public async updateStatus(
    id: string,
    from: IncidentStatus,
    to: IncidentStatus
  ): Promise<Incident | null> {
    const { count } = await this.database.incident.updateMany({
      where: { id: BigInt(id), estado: from },
      data: { estado: to }
    });
    return count === 0 ? null : this.findById(id);
  }
}
