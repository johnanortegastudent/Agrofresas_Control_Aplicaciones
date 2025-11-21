import { Router } from 'express';
import { UsersController } from '../controllers/users.controller';
import { authenticateToken, requireGestor } from '../middleware/auth';

const router = Router();

// Todas las rutas requieren autenticación y rol de gestor
router.use(authenticateToken);
router.use(requireGestor);

// GET /api/users - Obtener todos los usuarios
router.get('/', UsersController.getUsers);

// GET /api/users/:id - Obtener usuario por ID
router.get('/:id', UsersController.getUserById);

// PATCH /api/users/:id - Actualizar usuario
router.patch('/:id', UsersController.updateUser);

// DELETE /api/users/:id - Eliminar usuario
router.delete('/:id', UsersController.deleteUser);

export default router;
