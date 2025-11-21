import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../types';

export class UsersController {
  /**
   * Obtener todos los usuarios (solo gestores)
   */
  static async getUsers(req: AuthRequest, res: Response): Promise<void> {
    try {
      const result = await pool.query(
        `SELECT id, email, nombre, rol, activo, created_at 
         FROM usuarios 
         WHERE activo = true
         ORDER BY nombre ASC`
      );

      res.json({
        success: true,
        data: {
          users: result.rows,
        },
      });
    } catch (error: any) {
      console.error('Error al obtener usuarios:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Obtener usuario por ID
   */
  static async getUserById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT id, email, nombre, rol, activo, created_at 
         FROM usuarios 
         WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          error: 'Usuario no encontrado',
        });
        return;
      }

      res.json({
        success: true,
        data: {
          user: result.rows[0],
        },
      });
    } catch (error: any) {
      console.error('Error al obtener usuario:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Actualizar usuario (solo activar/desactivar por ahora)
   */
  static async updateUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { activo } = req.body;

      const result = await pool.query(
        `UPDATE usuarios 
         SET activo = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING id, email, nombre, rol, activo`,
        [activo, id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          error: 'Usuario no encontrado',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Usuario actualizado',
        data: {
          user: result.rows[0],
        },
      });
    } catch (error: any) {
      console.error('Error al actualizar usuario:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Eliminar usuario
   */
  static async deleteUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // No permitir eliminar al usuario actual
      if (req.user?.id === id) {
        res.status(400).json({
          success: false,
          error: 'No puedes eliminarte a ti mismo',
        });
        return;
      }

      const result = await pool.query('DELETE FROM usuarios WHERE id = $1 RETURNING id', [id]);

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          error: 'Usuario no encontrado',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Usuario eliminado exitosamente',
      });
    } catch (error: any) {
      console.error('Error al eliminar usuario:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}
