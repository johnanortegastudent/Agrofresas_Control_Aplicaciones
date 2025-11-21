export enum UserRole {
  GESTOR = 'GESTOR',
  TRABAJADOR = 'TRABAJADOR'
}

export enum TaskStatus {
  PENDIENTE = 'PENDIENTE',
  EN_PROGRESO = 'EN_PROGRESO',
  COMPLETADA = 'COMPLETADA',
  CANCELADA = 'CANCELADA'
}

export enum Priority {
  BAJA = 'BAJA',
  MEDIA = 'MEDIA',
  ALTA = 'ALTA',
  URGENTE = 'URGENTE'
}

export enum WorkReportType {
  TEXTO = 'TEXTO',
  AUDIO = 'AUDIO'
}

export enum EventType {
  INICIO = 'INICIO',
  FIN = 'FIN',
  NOTA = 'NOTA'
}

export interface User {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  created_at: string;
}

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
  fecha_asignacion?: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  latitude_inicio?: number;
  longitude_inicio?: number;
  latitude_fin?: number;
  longitude_fin?: number;
  created_at: string;
  updated_at: string;
  trabajador_nombre?: string;
  creador_nombre?: string;
}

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
  timestamp_evento: string;
  tipo_evento: EventType;
  created_at: string;
  trabajador_nombre?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
