import { Router } from 'express';
import { RoomController } from '../controllers/room.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateRoomIdParameter,
  validateRoomPayload,
  validateRoomQuery,
  validateRoomStatus,
  validateRoomUpdate
} from '../middlewares/validateRoom.middleware';

const router = Router();

// Consultar: los tres roles. Crear y modificar: solo ADMIN.
router.use(authenticate);
router.get('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateRoomQuery, RoomController.getRooms);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateRoomIdParameter, RoomController.getRoomById);
router.post('/', authorize('ADMIN'), validateRoomPayload, RoomController.createRoom);
router.patch('/:id', authorize('ADMIN'), validateRoomIdParameter, validateRoomUpdate, RoomController.updateRoom);
router.patch('/:id/status', authorize('ADMIN'), validateRoomIdParameter, validateRoomStatus, RoomController.setRoomStatus);

export default router;
