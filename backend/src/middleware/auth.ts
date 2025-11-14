import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, JWTPayload, UserRole } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta_super_segura';

// Middleware para verificar token JWT
export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({
      success: false,
      error: 'Token de autenticación requerido'
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      error: 'Token inválido o expirado'
    });
    return;
  }
};

// Middleware para verificar rol de Gestor
export const requireGestor = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Usuario no autenticado'
    });
    return;
  }

  if (req.user.rol !== UserRole.GESTOR) {
    res.status(403).json({
      success: false,
      error: 'Acceso denegado. Se requiere rol de Gestor'
    });
    return;
  }

  next();
};

// Middleware para verificar rol de Trabajador
export const requireTrabajador = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Usuario no autenticado'
    });
    return;
  }

  if (req.user.rol !== UserRole.TRABAJADOR) {
    res.status(403).json({
      success: false,
      error: 'Acceso denegado. Se requiere rol de Trabajador'
    });
    return;
  }

  next();
};

// Middleware para permitir ambos roles
export const requireAuthenticated = authenticateToken;
