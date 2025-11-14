# 🍓 Agrofresas - Control de Aplicaciones de Desinfección

Sistema completo de gestión y control de aplicaciones de desinfección con acceso en la nube, roles diferenciados y transcripción automática de audio multiidioma.

## 📋 Características Principales

### 🎯 Dos Roles de Usuario

#### 👨‍💼 Rol Gestor
- Dashboard completo con estadísticas
- Crear y asignar tareas de desinfección
- Supervisar todas las tareas en tiempo real
- Ver historial completo de partes de trabajo
- Gestionar usuarios del sistema
- Filtros y búsquedas avanzadas

#### 👷 Rol Trabajador (Interfaz Móvil PWA)
- Ver tareas asignadas
- Marcar inicio de tarea con un clic
- Marcar fin de tarea
- Agregar partes de trabajo de dos formas:
  - **Texto directo**: Escribir observaciones
  - **Audio**: Grabar audio que se transcribe y traduce automáticamente

### 🎤 Transcripción y Traducción Automática
- Transcripción de audio usando **OpenAI Whisper**
- Detección automática del idioma hablado
- Traducción automática al español
- Soporte para múltiples idiomas
- Almacenamiento del audio original

### 🔐 Seguridad
- Autenticación JWT
- Control de acceso por roles
- Tokens con expiración configurable
- Contraseñas hasheadas con bcrypt

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** + **Express** + **TypeScript**
- **PostgreSQL** (Base de datos)
- **OpenAI API** (Whisper + GPT-4 para traducción)
- **JWT** (Autenticación)
- **Multer** (Subida de archivos)

### Frontend
- **React** + **TypeScript**
- **Vite** (Build tool)
- **TailwindCSS** (Estilos)
- **Zustand** (State management)
- **React Router** (Navegación)
- **Axios** (HTTP client)
- **PWA** (Progressive Web App para móviles)

### Base de Datos
- **PostgreSQL 15**
- Esquema relacional con integridad referencial
- Índices para optimización de consultas
- Triggers para auditoría

### Infraestructura
- **Docker** + **Docker Compose**
- Contenedores separados para cada servicio
- Volúmenes persistentes

## 📦 Instalación

### Prerrequisitos
- Docker y Docker Compose instalados
- OpenAI API Key ([obtener aquí](https://platform.openai.com/api-keys))
- Puerto 3000 (frontend), 3001 (backend) y 5432 (database) disponibles

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd Agrofresas_Control_Aplicaciones
```

2. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Editar `.env` y agregar tu OpenAI API Key:
```env
OPENAI_API_KEY=sk-tu_api_key_aqui
```

3. **Configurar backend**
```bash
cd backend
cp .env.example .env
# Editar backend/.env si es necesario
```

4. **Configurar frontend**
```bash
cd frontend
cp .env.example .env
# Editar frontend/.env si es necesario
```

5. **Iniciar con Docker Compose**
```bash
# Desde la raíz del proyecto
docker-compose up -d
```

Esto iniciará:
- PostgreSQL en `localhost:5432`
- Backend API en `http://localhost:3001`
- Frontend en `http://localhost:3000`

6. **Crear usuario administrador**

Primero, necesitas generar el hash de la contraseña:
```bash
# Entrar al contenedor del backend
docker exec -it agrofresas-backend sh

# Ejecutar Node.js
node

# En la consola de Node:
const bcrypt = require('bcrypt');
bcrypt.hash('admin123', 10).then(hash => console.log(hash));
```

Luego, conectarse a la base de datos y actualizar el usuario admin:
```bash
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db

-- Reemplazar el hash con el generado anteriormente
UPDATE usuarios
SET password_hash = '$2b$10$hash_generado_aqui'
WHERE email = 'admin@agrofresas.com';
```

O crear un nuevo usuario gestor:
```sql
INSERT INTO usuarios (email, password_hash, nombre, rol)
VALUES ('admin@agrofresas.com', '$2b$10$hash_generado_aqui', 'Administrador', 'GESTOR');
```

## 🚀 Uso

### Acceder a la Aplicación

1. Abrir navegador en `http://localhost:3000`
2. Iniciar sesión con credenciales

### Credenciales por Defecto

**Gestor:**
- Email: `admin@agrofresas.com`
- Password: `admin123` (cambiar después de configurar)

### Crear Usuarios

1. Iniciar sesión como Gestor
2. Ir a la API directamente o usar un cliente como Postman
3. POST a `http://localhost:3001/api/auth/register`

Ejemplo:
```json
{
  "email": "trabajador@agrofresas.com",
  "password": "password123",
  "nombre": "Juan Pérez",
  "rol": "TRABAJADOR"
}
```

**Headers requeridos:**
```
Authorization: Bearer <token_del_gestor>
Content-Type: application/json
```

## 📱 Uso Móvil (PWA)

### Instalar como App en Móvil

#### Android (Chrome)
1. Abrir `http://localhost:3000` en Chrome
2. Menú → "Agregar a pantalla de inicio"
3. La app se instalará como aplicación nativa

#### iOS (Safari)
1. Abrir `http://localhost:3000` en Safari
2. Botón "Compartir" → "Agregar a pantalla de inicio"
3. La app se instalará como aplicación nativa

### Funcionalidades Móviles

- ✅ Funciona sin conexión (service worker)
- ✅ Acceso a micrófono para grabación de audio
- ✅ Interfaz optimizada para pantallas táctiles
- ✅ Notificaciones push (próximamente)

## 📖 API Endpoints

### Autenticación
```
POST   /api/auth/login          # Iniciar sesión
POST   /api/auth/register       # Registrar usuario (solo gestor)
GET    /api/auth/me             # Obtener usuario actual
```

### Tareas
```
GET    /api/tasks               # Obtener todas las tareas
GET    /api/tasks/:id           # Obtener tarea por ID
POST   /api/tasks               # Crear tarea (solo gestor)
PUT    /api/tasks/:id           # Actualizar tarea
DELETE /api/tasks/:id           # Eliminar tarea (solo gestor)
POST   /api/tasks/:id/start     # Iniciar tarea (trabajador)
POST   /api/tasks/:id/complete  # Completar tarea (trabajador)
```

### Partes de Trabajo
```
GET    /api/work-reports/tarea/:tareaId  # Obtener partes de una tarea
POST   /api/work-reports/text            # Crear parte de texto
POST   /api/work-reports/audio           # Crear parte de audio
```

Documentación completa en: [docs/API.md](./docs/API.md)

## 🗄️ Estructura de la Base de Datos

```sql
usuarios
├── id (UUID)
├── email
├── password_hash
├── nombre
├── rol (GESTOR | TRABAJADOR)
└── activo

tareas
├── id (UUID)
├── titulo
├── descripcion
├── ubicacion
├── tipo_desinfeccion
├── prioridad (BAJA | MEDIA | ALTA | URGENTE)
├── estado (PENDIENTE | EN_PROGRESO | COMPLETADA | CANCELADA)
├── asignado_a → usuarios.id
├── creado_por → usuarios.id
├── fecha_inicio
└── fecha_fin

partes_trabajo
├── id (UUID)
├── tarea_id → tareas.id
├── trabajador_id → usuarios.id
├── tipo_entrada (TEXTO | AUDIO)
├── contenido_original
├── contenido_transcrito
├── idioma_detectado
├── audio_url
└── tipo_evento (INICIO | FIN | NOTA)
```

## 🔧 Desarrollo

### Modo Desarrollo Local (sin Docker)

#### Backend
```bash
cd backend
npm install
cp .env.example .env
# Configurar PostgreSQL local y editar .env
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Scripts Disponibles

#### Backend
```bash
npm run dev      # Desarrollo con hot-reload
npm run build    # Compilar TypeScript
npm start        # Producción
```

#### Frontend
```bash
npm run dev      # Desarrollo con hot-reload
npm run build    # Build de producción
npm run preview  # Preview del build
```

## 🧪 Testing

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 📝 Configuración Avanzada

### Variables de Entorno Backend

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=agrofresas_db
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=clave_super_segura
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-...
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### Variables de Entorno Frontend

```env
VITE_API_URL=http://localhost:3001
```

## 🚢 Despliegue en Producción

### Consideraciones
1. Cambiar `JWT_SECRET` por uno seguro y único
2. Usar PostgreSQL gestionado (AWS RDS, etc.)
3. Configurar HTTPS
4. Configurar CORS adecuadamente
5. Usar variables de entorno para secretos
6. Implementar rate limiting
7. Configurar backups de base de datos

### Plataformas Recomendadas
- **Backend**: Railway, Render, AWS ECS
- **Frontend**: Vercel, Netlify, Cloudflare Pages
- **Base de Datos**: AWS RDS, Supabase, Neon

## 🤝 Contribuir

1. Fork el proyecto
2. Crear feature branch (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push al branch (`git push origin feature/nueva-funcionalidad`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto es privado y confidencial.

## 🆘 Soporte

Para soporte y preguntas:
- Email: soporte@agrofresas.com
- Documentación: [docs/](./docs/)

## 🎉 Características Futuras

- [ ] Notificaciones push en tiempo real
- [ ] Dashboard con gráficas avanzadas
- [ ] Exportación de reportes a PDF/Excel
- [ ] Geolocalización de tareas
- [ ] Fotos adjuntas en partes de trabajo
- [ ] Integración con calendario
- [ ] Sistema de alertas automáticas
- [ ] App móvil nativa (React Native)

---

Desarrollado con ❤️ para Agrofresas
