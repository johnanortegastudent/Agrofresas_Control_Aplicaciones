import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken, requireGestor } from '../middleware/auth';

const router = Router();

// Rutas públicas
router.post('/login', AuthController.login);

// Rutas protegidas
router.post('/register', authenticateToken, requireGestor, AuthController.register);
router.get('/me', authenticateToken, AuthController.me);

export default router;
