import { Request, Response } from 'express';
import { roomService } from '../container';
import { ICreateRoomDTO, IUpdateRoomDTO, IUpdateRoomStatusDTO } from '../dtos/room.dto';
import { DEFAULT_LIMIT, parsePagination } from '../middlewares/validation';
import { isRoomStatus } from '../models/room.model';

// Express 5 envía al globalErrorHandler cualquier rechazo de un handler async.
export class RoomController {
  public static createRoom = async (
    req: Request<Record<string, string>, unknown, ICreateRoomDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.createRoom(req.body);
    res.status(201).json({ success: true, data: room });
  };

  // validateRoomQuery ya garantizó que los filtros son válidos.
  public static getRooms = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as Record<string, unknown>;
    const result = await roomService.getRooms({
      ...parsePagination(query),
      estado: isRoomStatus(query.estado) ? query.estado : undefined,
      bloque: typeof query.bloque === 'string' ? query.bloque.trim() : undefined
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

  public static getRoomById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const room = await roomService.getRoomDetail(req.params.id);
    res.status(200).json({ success: true, data: room });
  };

  public static updateRoom = async (
    req: Request<{ id: string }, unknown, IUpdateRoomDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.updateRoom(req.params.id, req.body);
    res.status(200).json({ success: true, data: room });
  };

  public static setRoomStatus = async (
    req: Request<{ id: string }, unknown, IUpdateRoomStatusDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.setRoomStatus(req.params.id, req.body.estado);
    res.status(200).json({ success: true, data: room });
  };
}
