import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateEquipmentIdParameter,
  validateEquipmentMove,
  validateEquipmentPayload,
  validateEquipmentQuery,
  validateEquipmentStatus,
  validateEquipmentUpdate
} from '../middlewares/validateEquipment.middleware';

const router = Router();

// Consultar: los tres roles. Registrar, editar, trasladar y cambiar estado: solo ADMIN.
router.use(authenticate);
router.get('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateEquipmentQuery, EquipmentController.getEquipment);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateEquipmentIdParameter, EquipmentController.getEquipmentById);
router.post('/', authorize('ADMIN'), validateEquipmentPayload, EquipmentController.createEquipment);
router.patch('/:id', authorize('ADMIN'), validateEquipmentIdParameter, validateEquipmentUpdate, EquipmentController.updateEquipment);
router.patch('/:id/move', authorize('ADMIN'), validateEquipmentIdParameter, validateEquipmentMove, EquipmentController.moveEquipment);
router.patch('/:id/status', authorize('ADMIN'), validateEquipmentIdParameter, validateEquipmentStatus, EquipmentController.setEquipmentStatus);

export default router;
