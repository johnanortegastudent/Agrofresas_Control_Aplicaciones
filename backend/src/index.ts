import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';

// Importar rutas
import authRoutes from './routes/auth.routes';
import tasksRoutes from './routes/tasks.routes';
import workReportsRoutes from './routes/workreports.routes';
import usersRoutes from './routes/users.routes';

// Cargar variables de entorno
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(helmet()); // Seguridad
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev')); // Logging

// Servir archivos estáticos (audios)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Ruta de health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'API Agrofresas funcionando correctamente',
    timestamp: new Date().toISOString(),
  });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/work-reports', workReportsRoutes);
app.use('/api/users', usersRoutes);

// Ruta no encontrada
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
  });
});

// Manejo de errores global
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Error interno del servidor',
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║   🍓 Agrofresas Control de Aplicaciones API      ║
║                                                   ║
║   🚀 Servidor corriendo en puerto ${PORT}           ║
║   🌍 Entorno: ${process.env.NODE_ENV || 'development'}                    ║
║   📅 Fecha: ${new Date().toLocaleDateString('es-ES')}                   ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
  `);
});

export default app;
