# 🚀 Guía de Instalación y Configuración

## Tabla de Contenidos
1. [Instalación Rápida](#instalación-rápida)
2. [Instalación Detallada](#instalación-detallada)
3. [Configuración](#configuración)
4. [Primer Uso](#primer-uso)
5. [Troubleshooting](#troubleshooting)

---

## Instalación Rápida

### Con Docker (Recomendado)

```bash
# 1. Clonar repositorio
git clone <repository-url>
cd Agrofresas_Control_Aplicaciones

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env y agregar OPENAI_API_KEY

# 3. Iniciar servicios
docker-compose up -d

# 4. Esperar a que los servicios estén listos (30-60 segundos)
docker-compose logs -f

# 5. Acceder a la aplicación
# Frontend: http://localhost:3000
# Backend: http://localhost:3001
```

---

## Instalación Detallada

### Opción 1: Docker Compose (Producción/Desarrollo)

#### Prerrequisitos
- Docker Desktop instalado ([Descargar](https://www.docker.com/products/docker-desktop))
- OpenAI API Key ([Obtener](https://platform.openai.com/api-keys))
- Al menos 2GB de RAM disponible
- 5GB de espacio en disco

#### Pasos

**1. Clonar el repositorio**
```bash
git clone <repository-url>
cd Agrofresas_Control_Aplicaciones
```

**2. Configurar variables de entorno**

Crear archivo `.env` en la raíz del proyecto:
```bash
cp .env.example .env
```

Editar `.env` con tu editor favorito:
```env
OPENAI_API_KEY=sk-tu_api_key_aqui
DB_PASSWORD=postgres_password_seguro
JWT_SECRET=clave_jwt_super_segura_y_larga_cambiar_en_produccion
```

**3. Iniciar servicios**
```bash
docker-compose up -d
```

Esto creará y arrancará:
- `agrofresas-db`: PostgreSQL database
- `agrofresas-backend`: API Node.js
- `agrofresas-frontend`: React app

**4. Verificar que los servicios estén corriendo**
```bash
docker-compose ps
```

Deberías ver algo como:
```
NAME                    STATUS              PORTS
agrofresas-db          Up 30 seconds       0.0.0.0:5432->5432/tcp
agrofresas-backend     Up 28 seconds       0.0.0.0:3001->3001/tcp
agrofresas-frontend    Up 27 seconds       0.0.0.0:3000->3000/tcp
```

**5. Ver logs (opcional)**
```bash
# Todos los servicios
docker-compose logs -f

# Solo backend
docker-compose logs -f backend

# Solo frontend
docker-compose logs -f frontend
```

**6. Crear usuario administrador**

Opción A - Usar script automático:
```bash
docker exec -it agrofresas-backend npm run create-admin
```

Opción B - Manual:
```bash
# Generar hash de contraseña
docker exec -it agrofresas-backend node -e "
const bcrypt = require('bcrypt');
bcrypt.hash('admin123', 10).then(hash => console.log(hash));
"

# Conectar a la base de datos
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db

# Insertar usuario admin (reemplazar HASH con el generado)
INSERT INTO usuarios (email, password_hash, nombre, rol)
VALUES ('admin@agrofresas.com', 'HASH_AQUI', 'Administrador', 'GESTOR');
```

---

### Opción 2: Instalación Local (Desarrollo)

#### Prerrequisitos
- Node.js 18+ ([Descargar](https://nodejs.org/))
- PostgreSQL 15+ ([Descargar](https://www.postgresql.org/download/))
- OpenAI API Key
- npm o yarn

#### Backend

**1. Instalar PostgreSQL**
```bash
# macOS (Homebrew)
brew install postgresql@15
brew services start postgresql@15

# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Windows
# Descargar e instalar desde postgresql.org
```

**2. Crear base de datos**
```bash
# Conectar a PostgreSQL
psql -U postgres

# En la consola de PostgreSQL
CREATE DATABASE agrofresas_db;
\q
```

**3. Ejecutar schema**
```bash
psql -U postgres -d agrofresas_db -f database/schema.sql
```

**4. Configurar backend**
```bash
cd backend
npm install

# Crear .env
cp .env.example .env
```

Editar `backend/.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=agrofresas_db
DB_USER=postgres
DB_PASSWORD=tu_password
JWT_SECRET=clave_super_segura
OPENAI_API_KEY=sk-tu_api_key
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

**5. Iniciar backend**
```bash
npm run dev
```

#### Frontend

**1. Configurar frontend**
```bash
cd frontend
npm install

# Crear .env
cp .env.example .env
```

Editar `frontend/.env`:
```env
VITE_API_URL=http://localhost:3001
```

**2. Iniciar frontend**
```bash
npm run dev
```

---

## Configuración

### Configuración de OpenAI API

1. Crear cuenta en [OpenAI Platform](https://platform.openai.com/)
2. Ir a [API Keys](https://platform.openai.com/api-keys)
3. Crear nueva API key
4. Copiar y pegar en `.env`:
```env
OPENAI_API_KEY=sk-proj-...
```

**Nota:** La API de OpenAI es de pago. Costos aproximados:
- Whisper (transcripción): $0.006 / minuto
- GPT-4 (traducción): $0.01-0.03 / 1K tokens

### Configuración de Seguridad

**Cambiar JWT Secret:**
```bash
# Generar secreto aleatorio (Linux/Mac)
openssl rand -base64 32

# O usar Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copiar resultado a `.env`:
```env
JWT_SECRET=resultado_aqui
```

**Cambiar Password de Base de Datos:**
```env
DB_PASSWORD=password_muy_seguro_y_largo
```

También actualizar en `docker-compose.yml`:
```yaml
services:
  postgres:
    environment:
      POSTGRES_PASSWORD: password_muy_seguro_y_largo
```

### Configuración de CORS

Para permitir acceso desde otros dominios, editar `backend/.env`:
```env
# Desarrollo
CORS_ORIGIN=http://localhost:3000

# Producción
CORS_ORIGIN=https://tudominio.com

# Múltiples orígenes (separados por coma)
CORS_ORIGIN=https://app.tudominio.com,https://tudominio.com
```

---

## Primer Uso

### 1. Acceder a la Aplicación

Abrir navegador en: `http://localhost:3000`

### 2. Iniciar Sesión

Usuario por defecto:
- **Email:** `admin@agrofresas.com`
- **Password:** `admin123`

**⚠️ IMPORTANTE:** Cambiar contraseña después del primer login.

### 3. Crear Usuarios

#### Desde la API (Postman/Insomnia)

**Request:**
```http
POST http://localhost:3001/api/auth/register
Authorization: Bearer <token_del_admin>
Content-Type: application/json

{
  "email": "trabajador1@agrofresas.com",
  "password": "password123",
  "nombre": "Juan Trabajador",
  "rol": "TRABAJADOR"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Usuario creado exitosamente",
  "data": {
    "user": {
      "id": "...",
      "email": "trabajador1@agrofresas.com",
      "nombre": "Juan Trabajador",
      "rol": "TRABAJADOR"
    }
  }
}
```

### 4. Crear Primera Tarea

**Request:**
```http
POST http://localhost:3001/api/tasks
Authorization: Bearer <token_del_gestor>
Content-Type: application/json

{
  "titulo": "Desinfección Invernadero A",
  "descripcion": "Aplicación preventiva mensual",
  "ubicacion": "Invernadero A - Sector 1",
  "tipo_desinfeccion": "Cloro activo 5%",
  "prioridad": "ALTA",
  "asignado_a": "<id_del_trabajador>"
}
```

### 5. Probar en Móvil

1. Asegurar que el móvil esté en la misma red WiFi
2. Encontrar IP local del ordenador:
   ```bash
   # Linux/Mac
   ifconfig | grep inet

   # Windows
   ipconfig
   ```
3. Abrir en el móvil: `http://<tu_ip>:3000`
   Ejemplo: `http://192.168.1.100:3000`
4. Agregar a pantalla de inicio (Chrome/Safari)

---

## Troubleshooting

### El backend no arranca

**Error:** `Error: connect ECONNREFUSED`

**Solución:**
```bash
# Verificar que PostgreSQL esté corriendo
docker-compose ps postgres

# Ver logs
docker-compose logs postgres

# Reiniciar servicio
docker-compose restart postgres
```

---

### Frontend no conecta con Backend

**Error:** `Network Error` o `CORS error`

**Solución 1:** Verificar CORS
```bash
# Verificar backend/.env
CORS_ORIGIN=http://localhost:3000
```

**Solución 2:** Verificar que backend esté corriendo
```bash
curl http://localhost:3001/health
```

---

### Error de OpenAI API

**Error:** `Error: OpenAI API key not found`

**Solución:**
```bash
# Verificar .env
cat .env | grep OPENAI

# Reiniciar backend
docker-compose restart backend
```

---

### Base de datos vacía

**Error:** `relation "usuarios" does not exist`

**Solución:**
```bash
# Ejecutar schema
docker exec -i agrofresas-db psql -U postgres -d agrofresas_db < database/schema.sql

# O recrear todo
docker-compose down -v
docker-compose up -d
```

---

### Puerto ya en uso

**Error:** `port is already allocated`

**Solución 1:** Cambiar puerto en `docker-compose.yml`
```yaml
services:
  frontend:
    ports:
      - "3001:3000"  # Usar 3001 en lugar de 3000
```

**Solución 2:** Matar proceso que usa el puerto
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <pid> /F
```

---

### Grabación de audio no funciona

**Problema:** No se puede grabar audio en el móvil

**Causas:**
1. No hay permisos de micrófono
2. El sitio no es HTTPS (requerido en producción)

**Solución:**
- Desarrollo: Usar `localhost` (permitido sin HTTPS)
- Producción: Configurar HTTPS obligatoriamente

---

### Logs útiles

```bash
# Ver todos los logs
docker-compose logs -f

# Solo errores
docker-compose logs -f | grep -i error

# Backend específico
docker-compose logs -f backend

# Últimas 100 líneas
docker-compose logs --tail=100 backend
```

---

## Comandos Útiles

### Docker

```bash
# Iniciar servicios
docker-compose up -d

# Detener servicios
docker-compose down

# Reiniciar un servicio
docker-compose restart backend

# Ver logs
docker-compose logs -f

# Reconstruir imagen
docker-compose build backend

# Entrar a contenedor
docker exec -it agrofresas-backend sh

# Ver uso de recursos
docker stats
```

### Base de Datos

```bash
# Conectar a PostgreSQL
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db

# Backup
docker exec agrofresas-db pg_dump -U postgres agrofresas_db > backup.sql

# Restore
docker exec -i agrofresas-db psql -U postgres -d agrofresas_db < backup.sql

# Ver tablas
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db -c "\dt"
```

---

## Próximos Pasos

1. ✅ Cambiar contraseña del admin
2. ✅ Crear usuarios trabajadores
3. ✅ Crear primera tarea
4. ✅ Probar en móvil
5. ✅ Configurar backups automáticos
6. ✅ Monitorear costos de OpenAI API

---

¿Necesitas ayuda? Consulta la [documentación completa](../README.md) o abre un issue.
