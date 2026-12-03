import { Router } from 'express';
import { LoanController } from '../controllers/loan.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateLoanIdParameter,
  validateLoanPayload,
  validateLoanSearchQuery
} from '../middlewares/validateLoan.middleware';

const router = Router();

// Todas las rutas de préstamos exigen token (401 si falta o no es válido).
router.use(authenticate);

router.post('/', authorize('GUARDA'), validateLoanPayload, LoanController.createLoan);
router.get(
  '/search',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateLoanSearchQuery,
  LoanController.getLoansByFilter
);
router.get(
  '/:id',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateLoanIdParameter,
  LoanController.getLoanById
);
router.put(
  '/:id/accept',
  authorize('INSTRUCTOR'),
  validateLoanIdParameter,
  LoanController.acceptLoanInventory
);

export default router;
