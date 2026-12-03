import { Request, Response } from 'express';
import { equipmentService } from '../container';
import {
  ICreateEquipmentDTO,
  IMoveEquipmentDTO,
  IUpdateEquipmentDTO,
  IUpdateEquipmentStatusDTO
} from '../dtos/equipment.dto';
import { DEFAULT_LIMIT, isUuid, parsePagination } from '../middlewares/validation';
import { isEquipmentStatus, isEquipmentType } from '../models/equipment.model';

// Express 5 envía al globalErrorHandler cualquier rechazo de un handler async.
export class EquipmentController {
  public static createEquipment = async (
    req: Request<Record<string, string>, unknown, ICreateEquipmentDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.createEquipment(req.body);
    res.status(201).json({ success: true, data: equipment });
  };

  // validateEquipmentQuery ya garantizó que los filtros son válidos.
  public static getEquipment = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as Record<string, unknown>;
    const result = await equipmentService.getEquipment({
      ...parsePagination(query),
      roomId: isUuid(query.roomId) ? query.roomId : undefined,
      estado: isEquipmentStatus(query.estado) ? query.estado : undefined,
      tipo: isEquipmentType(query.tipo) ? query.tipo : undefined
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

  public static getEquipmentById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.getEquipmentDetail(req.params.id);
    res.status(200).json({ success: true, data: equipment });
  };

  public static updateEquipment = async (
    req: Request<{ id: string }, unknown, IUpdateEquipmentDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.updateEquipment(req.params.id, req.body);
    res.status(200).json({ success: true, data: equipment });
  };

  public static moveEquipment = async (
    req: Request<{ id: string }, unknown, IMoveEquipmentDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.moveEquipment(req.params.id, req.body.roomId);
    res.status(200).json({ success: true, data: equipment });
  };

  public static setEquipmentStatus = async (
    req: Request<{ id: string }, unknown, IUpdateEquipmentStatusDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.setEquipmentStatus(req.params.id, req.body.estado);
    res.status(200).json({ success: true, data: equipment });
  };
}
