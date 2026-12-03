import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validateUserPayload } from '../middlewares/validateUser.middleware';

const router = Router();

// La gestión de usuarios es exclusiva del ADMIN.
router.use(authenticate, authorize('ADMIN'));
router.get('/', UserController.getUsers);
router.post('/', validateUserPayload, UserController.createUser);
router.get('/:id', UserController.getUserById);
router.patch('/:id', UserController.updateUser);
router.delete('/:id', UserController.deleteUser);

export default router;
