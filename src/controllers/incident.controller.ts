import { Request, Response } from 'express';
import { incidentService } from '../container';
import { ICreateIncidentRequestDTO, IUpdateIncidentStatusDTO } from '../dtos/incident.dto';
import { DomainError } from '../errors/domain.error';
import { DEFAULT_LIMIT, isUuid, parsePagination } from '../middlewares/validation';
import { isIncidentPriority, isIncidentStatus } from '../models/incident.model';

const requireUser = (req: Request) => {
  if (!req.user) throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
  return req.user;
};

// Express 5 envía al globalErrorHandler cualquier rechazo de un handler async.
export class IncidentController {
  public static createIncident = async (
    req: Request<Record<string, string>, unknown, ICreateIncidentRequestDTO>,
    res: Response
  ): Promise<void> => {
    const user = requireUser(req);
    const incident = await incidentService.createIncident({ ...req.body, reportedBy: user.id });
    res.status(201).json({ success: true, data: incident });
  };

  // ADMIN ve todas; GUARDA e INSTRUCTOR solo las que reportaron.
  public static getIncidents = async (req: Request, res: Response): Promise<void> => {
    const user = requireUser(req);
    const query = req.query as Record<string, unknown>;
    const result = await incidentService.getIncidents({
      ...parsePagination(query),
      estado: isIncidentStatus(query.estado) ? query.estado : undefined,
      prioridad: isIncidentPriority(query.prioridad) ? query.prioridad : undefined,
      equipmentId: isUuid(query.equipmentId) ? query.equipmentId : undefined,
      reportedBy: user.rol === 'ADMIN' ? undefined : user.id
    });
    res.setHeader('X-Total-Count', String(result.total));
    res.status(200).json({
      success: true,
      total: result.total,
      page: Number(query.page ?? 1),
      limit: Number(query.limit ?? DEFAULT_LIMIT),
      data: result.items
    });
  };

  public static getIncidentById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = requireUser(req);
    const incident = await incidentService.getIncidentDetail(
      req.params.id,
      user.rol === 'ADMIN' ? undefined : user.id
    );
    res.status(200).json({ success: true, data: incident });
  };

  public static changeIncidentStatus = async (
    req: Request<{ id: string }, unknown, IUpdateIncidentStatusDTO>,
    res: Response
  ): Promise<void> => {
    const incident = await incidentService.changeStatus(req.params.id, req.body.estado);
    res.status(200).json({ success: true, data: incident });
  };
}
