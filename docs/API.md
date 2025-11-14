# 📚 Documentación de API - Agrofresas

## Base URL
```
http://localhost:3001/api
```

## Autenticación

Todas las rutas protegidas requieren un token JWT en el header:
```
Authorization: Bearer <token>
```

---

## 🔐 Autenticación

### Login
Iniciar sesión y obtener token JWT.

**Endpoint:** `POST /auth/login`

**Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "usuario@ejemplo.com",
      "nombre": "Juan Pérez",
      "rol": "TRABAJADOR"
    }
  }
}
```

**Errores:**
- `400`: Campos faltantes
- `401`: Credenciales inválidas

---

### Registrar Usuario
Crear nuevo usuario (solo gestores).

**Endpoint:** `POST /auth/register`

**Headers:**
```
Authorization: Bearer <token_gestor>
```

**Body:**
```json
{
  "email": "nuevo@ejemplo.com",
  "password": "password123",
  "nombre": "María García",
  "rol": "TRABAJADOR"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Usuario creado exitosamente",
  "data": {
    "user": {
      "id": "uuid",
      "email": "nuevo@ejemplo.com",
      "nombre": "María García",
      "rol": "TRABAJADOR",
      "created_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

**Errores:**
- `400`: Campos faltantes o rol inválido
- `401`: No autenticado
- `403`: No es gestor
- `409`: Email ya existe

---

### Obtener Usuario Actual
Obtener información del usuario autenticado.

**Endpoint:** `GET /auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "usuario@ejemplo.com",
      "nombre": "Juan Pérez",
      "rol": "TRABAJADOR",
      "created_at": "2024-01-01T00:00:00Z"
    }
  }
}
```

---

## 📋 Tareas

### Obtener Todas las Tareas
Listar tareas según el rol del usuario.

**Endpoint:** `GET /tasks`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters (opcionales):**
- `estado`: Filtrar por estado (PENDIENTE, EN_PROGRESO, COMPLETADA, CANCELADA)
- `prioridad`: Filtrar por prioridad (BAJA, MEDIA, ALTA, URGENTE)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "uuid",
        "titulo": "Desinfección Invernadero A",
        "descripcion": "Aplicación de desinfectante X",
        "ubicacion": "Invernadero A - Sector 3",
        "tipo_desinfeccion": "Cloro activo 5%",
        "prioridad": "ALTA",
        "estado": "EN_PROGRESO",
        "asignado_a": "uuid-trabajador",
        "creado_por": "uuid-gestor",
        "trabajador_nombre": "Juan Pérez",
        "creador_nombre": "Admin",
        "fecha_asignacion": "2024-01-15T08:00:00Z",
        "fecha_inicio": "2024-01-15T09:00:00Z",
        "fecha_fin": null,
        "created_at": "2024-01-15T08:00:00Z",
        "updated_at": "2024-01-15T09:00:00Z"
      }
    ]
  }
}
```

**Comportamiento por Rol:**
- **Gestor**: Ve todas las tareas
- **Trabajador**: Solo ve tareas asignadas a él

---

### Obtener Tarea por ID
Obtener detalles de una tarea específica.

**Endpoint:** `GET /tasks/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "uuid",
      "titulo": "Desinfección Invernadero A",
      ...
    }
  }
}
```

**Errores:**
- `404`: Tarea no encontrada
- `403`: Sin permiso para ver esta tarea (trabajador viendo tarea de otro)

---

### Crear Tarea
Crear nueva tarea (solo gestores).

**Endpoint:** `POST /tasks`

**Headers:**
```
Authorization: Bearer <token_gestor>
```

**Body:**
```json
{
  "titulo": "Desinfección Zona B",
  "descripcion": "Aplicación preventiva",
  "ubicacion": "Zona B - Área 2",
  "tipo_desinfeccion": "Peróxido de hidrógeno 3%",
  "prioridad": "MEDIA",
  "asignado_a": "uuid-trabajador"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Tarea creada exitosamente",
  "data": {
    "task": {
      "id": "uuid",
      "titulo": "Desinfección Zona B",
      "estado": "PENDIENTE",
      ...
    }
  }
}
```

**Errores:**
- `400`: Campos requeridos faltantes
- `403`: No es gestor

---

### Actualizar Tarea
Actualizar información de una tarea.

**Endpoint:** `PUT /tasks/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Body (campos opcionales):**
```json
{
  "titulo": "Nuevo título",
  "descripcion": "Nueva descripción",
  "ubicacion": "Nueva ubicación",
  "tipo_desinfeccion": "Nuevo tipo",
  "prioridad": "URGENTE",
  "estado": "COMPLETADA",
  "asignado_a": "uuid-trabajador"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Tarea actualizada exitosamente",
  "data": {
    "task": { ... }
  }
}
```

**Comportamiento por Rol:**
- **Gestor**: Puede actualizar cualquier tarea
- **Trabajador**: Solo puede actualizar sus tareas asignadas

**Errores:**
- `404`: Tarea no encontrada
- `403`: Sin permiso para actualizar

---

### Eliminar Tarea
Eliminar una tarea (solo gestores).

**Endpoint:** `DELETE /tasks/:id`

**Headers:**
```
Authorization: Bearer <token_gestor>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Tarea eliminada exitosamente"
}
```

**Errores:**
- `404`: Tarea no encontrada
- `403`: No es gestor

---

### Iniciar Tarea
Marcar inicio de tarea (trabajadores).

**Endpoint:** `POST /tasks/:id/start`

**Headers:**
```
Authorization: Bearer <token_trabajador>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Tarea iniciada",
  "data": {
    "task": {
      "id": "uuid",
      "estado": "EN_PROGRESO",
      "fecha_inicio": "2024-01-15T09:30:00Z",
      ...
    }
  }
}
```

**Errores:**
- `404`: Tarea no encontrada o no asignada al trabajador

---

### Completar Tarea
Marcar tarea como completada (trabajadores).

**Endpoint:** `POST /tasks/:id/complete`

**Headers:**
```
Authorization: Bearer <token_trabajador>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Tarea completada",
  "data": {
    "task": {
      "id": "uuid",
      "estado": "COMPLETADA",
      "fecha_fin": "2024-01-15T11:00:00Z",
      ...
    }
  }
}
```

---

## 📝 Partes de Trabajo

### Obtener Partes de una Tarea
Listar todos los partes de trabajo de una tarea.

**Endpoint:** `GET /work-reports/tarea/:tareaId`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "id": "uuid",
        "tarea_id": "uuid-tarea",
        "trabajador_id": "uuid-trabajador",
        "trabajador_nombre": "Juan Pérez",
        "tipo_entrada": "AUDIO",
        "contenido_original": "The task has been completed successfully",
        "contenido_transcrito": "La tarea ha sido completada exitosamente",
        "idioma_detectado": "en",
        "idioma_traducido": "es",
        "audio_url": "/uploads/audio-123456.webm",
        "duracion_audio": 5,
        "tipo_evento": "NOTA",
        "timestamp_evento": "2024-01-15T10:30:00Z",
        "created_at": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

---

### Crear Parte de Trabajo (Texto)
Agregar parte de trabajo con texto.

**Endpoint:** `POST /work-reports/text`

**Headers:**
```
Authorization: Bearer <token_trabajador>
```

**Body:**
```json
{
  "tarea_id": "uuid-tarea",
  "contenido": "Aplicación completada sin incidencias. Zona A lista.",
  "tipo_evento": "NOTA"
}
```

**Tipos de Evento:**
- `INICIO`: Inicio de tarea
- `FIN`: Fin de tarea
- `NOTA`: Observación general

**Response (201):**
```json
{
  "success": true,
  "message": "Parte de trabajo creado exitosamente",
  "data": {
    "report": {
      "id": "uuid",
      "tipo_entrada": "TEXTO",
      "contenido_original": "Aplicación completada sin incidencias. Zona A lista.",
      "contenido_transcrito": "Aplicación completada sin incidencias. Zona A lista.",
      "idioma_detectado": "es",
      ...
    }
  }
}
```

**Errores:**
- `400`: Campos faltantes
- `403`: No asignado a la tarea

---

### Crear Parte de Trabajo (Audio)
Agregar parte de trabajo con audio (se transcribe y traduce automáticamente).

**Endpoint:** `POST /work-reports/audio`

**Headers:**
```
Authorization: Bearer <token_trabajador>
Content-Type: multipart/form-data
```

**Body (form-data):**
```
tarea_id: uuid-tarea
tipo_evento: NOTA
audio: [archivo de audio]
```

**Formatos de Audio Soportados:**
- MP3
- WAV
- WebM
- OGG
- M4A
- Máximo 25MB

**Response (201):**
```json
{
  "success": true,
  "message": "Parte de trabajo de audio creado exitosamente",
  "data": {
    "report": {
      "id": "uuid",
      "tipo_entrada": "AUDIO",
      "contenido_original": "The disinfection was applied successfully",
      "contenido_transcrito": "La desinfección fue aplicada exitosamente",
      "idioma_detectado": "en",
      "idioma_traducido": "es",
      "audio_url": "/uploads/audio-123456.webm",
      ...
    }
  }
}
```

**Proceso Automático:**
1. Audio se sube al servidor
2. OpenAI Whisper transcribe el audio
3. Se detecta el idioma automáticamente
4. Si no es español, se traduce a español con GPT-4
5. Se guarda el audio original y ambos textos

**Errores:**
- `400`: Archivo faltante o formato inválido
- `403`: No asignado a la tarea
- `500`: Error en transcripción/traducción

---

## 🔴 Códigos de Error

| Código | Significado |
|--------|-------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado |
| 400 | Bad Request - Datos inválidos |
| 401 | Unauthorized - No autenticado |
| 403 | Forbidden - Sin permisos |
| 404 | Not Found - Recurso no encontrado |
| 409 | Conflict - Conflicto (ej: email duplicado) |
| 500 | Internal Server Error - Error del servidor |

---

## 📌 Notas Adicionales

### Idiomas Soportados en Transcripción
Whisper soporta más de 50 idiomas, incluyendo:
- Español (es)
- Inglés (en)
- Francés (fr)
- Alemán (de)
- Italiano (it)
- Portugués (pt)
- Y muchos más...

### Límites de Rate
- **Producción**: 100 requests/minuto por usuario
- **Desarrollo**: Sin límite

### Paginación
Actualmente no implementada. Próximamente:
```
GET /tasks?page=1&limit=20
```

---

Última actualización: 2024-01-15
