import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest, UserRole, TaskStatus } from '../types';

export class TasksController {
  /**
   * Obtener todas las tareas
   * Gestor: ve todas las tareas
   * Trabajador: solo ve sus tareas asignadas
   */
  static async getTasks(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      let query = `
        SELECT t.*,
               u1.nombre as trabajador_nombre,
               u2.nombre as creador_nombre
        FROM tareas t
        LEFT JOIN usuarios u1 ON t.asignado_a = u1.id
        LEFT JOIN usuarios u2 ON t.creado_por = u2.id
      `;

      const params: any[] = [];

      // Si es trabajador, solo ver sus tareas
      if (req.user.rol === UserRole.TRABAJADOR) {
        query += ' WHERE t.asignado_a = $1';
        params.push(req.user.id);
      }

      query += ' ORDER BY t.created_at DESC';

      const result = await pool.query(query, params);

      res.json({
        success: true,
        data: { tasks: result.rows },
      });
    } catch (error: any) {
      console.error('Error al obtener tareas:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Obtener una tarea por ID
   */
  static async getTaskById(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const { id } = req.params;

      const result = await pool.query(
        `SELECT t.*,
                u1.nombre as trabajador_nombre,
                u2.nombre as creador_nombre
         FROM tareas t
         LEFT JOIN usuarios u1 ON t.asignado_a = u1.id
         LEFT JOIN usuarios u2 ON t.creado_por = u2.id
         WHERE t.id = $1`,
        [id]
      );

      const task = result.rows[0];

      if (!task) {
        res.status(404).json({
          success: false,
          error: 'Tarea no encontrada',
        });
        return;
      }

      // Si es trabajador, verificar que sea su tarea
      if (req.user.rol === UserRole.TRABAJADOR && task.asignado_a !== req.user.id) {
        res.status(403).json({
          success: false,
          error: 'No tienes permiso para ver esta tarea',
        });
        return;
      }

      res.json({
        success: true,
        data: { task },
      });
    } catch (error: any) {
      console.error('Error al obtener tarea:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Crear nueva tarea (solo gestores)
   */
  static async createTask(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const {
        titulo,
        descripcion,
        ubicacion,
        tipo_desinfeccion,
        prioridad,
        asignado_a,
      } = req.body;

      if (!titulo || !ubicacion || !tipo_desinfeccion) {
        res.status(400).json({
          success: false,
          error: 'Título, ubicación y tipo de desinfección son requeridos',
        });
        return;
      }

      const result = await pool.query(
        `INSERT INTO tareas (titulo, descripcion, ubicacion, tipo_desinfeccion, prioridad, asignado_a, creado_por, fecha_asignacion)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          titulo,
          descripcion,
          ubicacion,
          tipo_desinfeccion,
          prioridad || 'MEDIA',
          asignado_a,
          req.user.id,
          asignado_a ? new Date() : null,
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Tarea creada exitosamente',
        data: { task: result.rows[0] },
      });
    } catch (error: any) {
      console.error('Error al crear tarea:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Actualizar tarea
   */
  static async updateTask(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const { id } = req.params;
      const updates = req.body;

      // Verificar que la tarea existe
      const taskResult = await pool.query('SELECT * FROM tareas WHERE id = $1', [id]);
      const task = taskResult.rows[0];

      if (!task) {
        res.status(404).json({
          success: false,
          error: 'Tarea no encontrada',
        });
        return;
      }

      // Si es trabajador, solo puede actualizar sus propias tareas
      if (req.user.rol === UserRole.TRABAJADOR && task.asignado_a !== req.user.id) {
        res.status(403).json({
          success: false,
          error: 'No tienes permiso para actualizar esta tarea',
        });
        return;
      }

      const allowedFields = ['titulo', 'descripcion', 'ubicacion', 'tipo_desinfeccion', 'prioridad', 'estado', 'asignado_a'];
      const fields: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      Object.keys(updates).forEach((key) => {
        if (allowedFields.includes(key)) {
          fields.push(`${key} = $${paramCount}`);
          values.push(updates[key]);
          paramCount++;
        }
      });

      if (fields.length === 0) {
        res.status(400).json({
          success: false,
          error: 'No hay campos válidos para actualizar',
        });
        return;
      }

      values.push(id);

      const result = await pool.query(
        `UPDATE tareas SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
        values
      );

      res.json({
        success: true,
        message: 'Tarea actualizada exitosamente',
        data: { task: result.rows[0] },
      });
    } catch (error: any) {
      console.error('Error al actualizar tarea:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Iniciar tarea (trabajador marca inicio)
   */
  static async startTask(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const { id } = req.params;
      const { latitude_inicio, longitude_inicio } = req.body;

      const result = await pool.query(
        `UPDATE tareas
         SET estado = $1, fecha_inicio = $2, latitude_inicio = $3, longitude_inicio = $4
         WHERE id = $5 AND asignado_a = $6
         RETURNING *`,
        [TaskStatus.EN_PROGRESO, new Date(), latitude_inicio, longitude_inicio, id, req.user.id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          error: 'Tarea no encontrada o no tienes permiso',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Tarea iniciada',
        data: { task: result.rows[0] },
      });
    } catch (error: any) {
      console.error('Error al iniciar tarea:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Finalizar tarea (trabajador marca fin)
   */
  static async completeTask(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const { id } = req.params;
      const { latitude_fin, longitude_fin } = req.body;

      const result = await pool.query(
        `UPDATE tareas
         SET estado = $1, fecha_fin = $2, latitude_fin = $3, longitude_fin = $4
         WHERE id = $5 AND asignado_a = $6
         RETURNING *`,
        [TaskStatus.COMPLETADA, new Date(), latitude_fin, longitude_fin, id, req.user.id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          error: 'Tarea no encontrada o no tienes permiso',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Tarea completada',
        data: { task: result.rows[0] },
      });
    } catch (error: any) {
      console.error('Error al completar tarea:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Eliminar tarea (solo gestores)
   */
  static async deleteTask(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await pool.query('DELETE FROM tareas WHERE id = $1 RETURNING id', [id]);

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          error: 'Tarea no encontrada',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Tarea eliminada exitosamente',
      });
    } catch (error: any) {
      console.error('Error al eliminar tarea:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}
