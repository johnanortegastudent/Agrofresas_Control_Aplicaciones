import { Request } from 'express';

// Roles de usuario
export enum UserRole {
  GESTOR = 'GESTOR',
  TRABAJADOR = 'TRABAJADOR'
}

// Estados de tarea
export enum TaskStatus {
  PENDIENTE = 'PENDIENTE',
  EN_PROGRESO = 'EN_PROGRESO',
  COMPLETADA = 'COMPLETADA',
  CANCELADA = 'CANCELADA'
}

// Prioridades
export enum Priority {
  BAJA = 'BAJA',
  MEDIA = 'MEDIA',
  ALTA = 'ALTA',
  URGENTE = 'URGENTE'
}

// Tipos de entrada de parte de trabajo
export enum WorkReportType {
  TEXTO = 'TEXTO',
  AUDIO = 'AUDIO'
}

// Tipos de evento
export enum EventType {
  INICIO = 'INICIO',
  FIN = 'FIN',
  NOTA = 'NOTA'
}

// Usuario
export interface User {
  id: string;
  email: string;
  password_hash: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

// Tarea
export interface Task {
  id: string;
  titulo: string;
  descripcion?: string;
  ubicacion: string;
  tipo_desinfeccion: string;
  prioridad: Priority;
  estado: TaskStatus;
  asignado_a?: string;
  creado_por: string;
  fecha_asignacion?: Date;
  fecha_inicio?: Date;
  fecha_fin?: Date;
  created_at: Date;
  updated_at: Date;
}

// Parte de trabajo
export interface WorkReport {
  id: string;
  tarea_id: string;
  trabajador_id: string;
  tipo_entrada: WorkReportType;
  contenido_original?: string;
  contenido_transcrito?: string;
  idioma_detectado?: string;
  idioma_traducido: string;
  audio_url?: string;
  duracion_audio?: number;
  timestamp_evento: Date;
  tipo_evento: EventType;
  created_at: Date;
}

// Producto
export interface Product {
  id: string;
  nombre: string;
  tipo: string;
  fabricante?: string;
  concentracion?: string;
  unidad_medida?: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

// Request con usuario autenticado
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    rol: UserRole;
  };
}

// JWT Payload
export interface JWTPayload {
  id: string;
  email: string;
  rol: UserRole;
}

// Response genérica
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
