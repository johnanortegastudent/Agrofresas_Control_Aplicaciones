import { Router } from 'express';
import { TasksController } from '../controllers/tasks.controller';
import { authenticateToken, requireGestor } from '../middleware/auth';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas de tareas
router.get('/', TasksController.getTasks);
router.get('/:id', TasksController.getTaskById);
router.post('/', requireGestor, TasksController.createTask);
router.put('/:id', TasksController.updateTask);
router.delete('/:id', requireGestor, TasksController.deleteTask);

// Acciones específicas de trabajador
router.post('/:id/start', TasksController.startTask);
router.post('/:id/complete', TasksController.completeTask);

export default router;
