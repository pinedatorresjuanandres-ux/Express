import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validateLoginPayload } from '../middlewares/validateAuth.middleware';

const router = Router();

router.post('/login', validateLoginPayload, AuthController.login); // pública
router.get('/me', authenticate, AuthController.me); // requiere token

export default router;
