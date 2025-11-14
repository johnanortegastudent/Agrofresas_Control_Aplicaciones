import { Router } from 'express';
import { WorkReportsController } from '../controllers/workreports.controller';
import { authenticateToken } from '../middleware/auth';
import { upload } from '../config/multer';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas de partes de trabajo
router.get('/tarea/:tareaId', WorkReportsController.getWorkReports);
router.post('/text', WorkReportsController.createTextReport);
router.post('/audio', upload.single('audio'), WorkReportsController.createAudioReport);

export default router;
