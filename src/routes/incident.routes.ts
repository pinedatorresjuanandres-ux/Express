import { Router } from 'express';
import { IncidentController } from '../controllers/incident.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateIncidentIdParameter,
  validateIncidentPayload,
  validateIncidentQuery,
  validateIncidentStatus
} from '../middlewares/validateIncident.middleware';

const router = Router();

// Reportar y consultar: los tres roles (cada uno ve las suyas; ADMIN ve todas).
// Cambiar estado: solo ADMIN.
router.use(authenticate);
router.post('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateIncidentPayload, IncidentController.createIncident);
router.get('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateIncidentQuery, IncidentController.getIncidents);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateIncidentIdParameter, IncidentController.getIncidentById);
router.patch('/:id/status', authorize('ADMIN'), validateIncidentIdParameter, validateIncidentStatus, IncidentController.changeIncidentStatus);

export default router;
