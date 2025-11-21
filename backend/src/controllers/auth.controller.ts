import { Response } from 'express';
import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import pool from '../config/database';
import { AuthRequest, UserRole, JWTPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta_super_segura';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export class AuthController {
  /**
   * Login de usuario
   */
  static async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({
          success: false,
          error: 'Email y contraseña son requeridos',
        });
        return;
      }

      // Buscar usuario
      const result = await pool.query(
        'SELECT * FROM usuarios WHERE email = $1 AND activo = true',
        [email]
      );

      const user = result.rows[0];

      if (!user) {
        res.status(401).json({
          success: false,
          error: 'Credenciales inválidas',
        });
        return;
      }

      // Verificar contraseña
      const validPassword = await bcrypt.compare(password, user.password_hash);

      if (!validPassword) {
        res.status(401).json({
          success: false,
          error: 'Credenciales inválidas',
        });
        return;
      }

      // Crear token JWT
      const payload: JWTPayload = {
        id: user.id,
        email: user.email,
        rol: user.rol,
      };

      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        success: true,
        message: 'Login exitoso',
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
            nombre: user.nombre,
            rol: user.rol,
          },
        },
      });
    } catch (error: any) {
      console.error('Error en login:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Registro de usuario (solo gestores pueden crear usuarios)
   */
  static async register(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password, nombre, rol } = req.body;

      if (!email || !password || !nombre || !rol) {
        res.status(400).json({
          success: false,
          error: 'Todos los campos son requeridos',
        });
        return;
      }

      // Validar rol
      if (!Object.values(UserRole).includes(rol)) {
        res.status(400).json({
          success: false,
          error: 'Rol inválido',
        });
        return;
      }

      // Verificar si el email ya existe
      const existingUser = await pool.query(
        'SELECT id FROM usuarios WHERE email = $1',
        [email]
      );

      if (existingUser.rows.length > 0) {
        res.status(409).json({
          success: false,
          error: 'El email ya está registrado',
        });
        return;
      }

      // Hashear contraseña
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // Crear usuario
      const result = await pool.query(
        `INSERT INTO usuarios (email, password_hash, nombre, rol)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, nombre, rol, created_at`,
        [email, passwordHash, nombre, rol]
      );

      const newUser = result.rows[0];

      res.status(201).json({
        success: true,
        message: 'Usuario creado exitosamente',
        data: {
          user: {
            id: newUser.id,
            email: newUser.email,
            nombre: newUser.nombre,
            rol: newUser.rol,
            created_at: newUser.created_at,
          },
        },
      });
    } catch (error: any) {
      console.error('Error en registro:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Obtener información del usuario actual
   */
  static async me(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const result = await pool.query(
        'SELECT id, email, nombre, rol, created_at FROM usuarios WHERE id = $1',
        [req.user.id]
      );

      const user = result.rows[0];

      if (!user) {
        res.status(404).json({
          success: false,
          error: 'Usuario no encontrado',
        });
        return;
      }

      res.json({
        success: true,
        data: { user },
      });
    } catch (error: any) {
      console.error('Error al obtener usuario:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}
