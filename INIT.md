# 🚀 Inicialización del Sistema Agrofresas

Guía paso a paso para configurar y crear usuarios en el sistema.

## 📋 Prerrequisitos

- Docker y Docker Compose en ejecución
- Contenedores levantados: `docker-compose up -d`
- Usuario administrador creado en la base de datos

## 🔐 1. Crear Usuario Administrador

### Opción A: Desde la Base de Datos

```bash
# Conectar a la base de datos
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db
```

```sql
-- Crear usuario admin (contraseña: admin123)
INSERT INTO usuarios (email, password_hash, nombre, rol)
VALUES (
  'admin@agrofresas.com',
  '$2b$10$YourHashedPasswordHere',
  'Administrador',
  'GESTOR'
);

-- Salir
\q
```

### Opción B: Generar Hash de Contraseña

```bash
# Entrar al contenedor del backend
docker exec -it agrofresas-backend sh

# Ejecutar Node.js
node

# En la consola de Node:
const bcrypt = require('bcrypt');
bcrypt.hash('admin123', 10).then(hash => console.log(hash));
# Copiar el hash generado

# Salir (Ctrl+C dos veces)
```

## 👥 2. Crear Trabajadores

### Paso 1: Obtener Token de Autenticación

```bash
# Login como administrador
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@agrofresas.com",
    "password": "admin123"
  }'
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "be98218a-...",
      "email": "admin@agrofresas.com",
      "nombre": "Administrador",
      "rol": "GESTOR"
    }
  }
}
```

**⚠️ Importante:** Copia el valor del campo `token` para usarlo en las siguientes peticiones.

### Paso 2: Crear Trabajadores

Reemplaza `YOUR_TOKEN_HERE` con el token obtenido en el paso anterior.

#### Trabajador 1: María López

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "email": "maria.lopez@agrofresas.com",
    "password": "password123",
    "nombre": "María López",
    "rol": "TRABAJADOR"
  }'
```

#### Trabajador 2: Carlos García

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "email": "carlos.garcia@agrofresas.com",
    "password": "password123",
    "nombre": "Carlos García",
    "rol": "TRABAJADOR"
  }'
```

#### Trabajador 3: Ana Martínez

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "email": "ana.martinez@agrofresas.com",
    "password": "password123",
    "nombre": "Ana Martínez",
    "rol": "TRABAJADOR"
  }'
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Usuario creado exitosamente",
  "data": {
    "user": {
      "id": "d8475e6c-...",
      "email": "maria.lopez@agrofresas.com",
      "nombre": "María López",
      "rol": "TRABAJADOR",
      "created_at": "2025-11-20T17:58:22.853Z"
    }
  }
}
```

### Paso 3: Verificar Usuarios en la Base de Datos

```bash
# Ver todos los usuarios
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db -c "SELECT id, email, nombre, rol, activo FROM usuarios;"
```

**Salida esperada:**
```
                  id                  |            email            |     nombre      |    rol     | activo
--------------------------------------+-----------------------------+-----------------+------------+--------
 be98218a-7c22-47ba-93f3-cabd48921dc6 | admin@agrofresas.com        | Administrador   | GESTOR     | t
 d8475e6c-7c8f-484f-ae7c-7af7fd6370cd | maria.lopez@agrofresas.com  | María López     | TRABAJADOR | t
 adaf377e-7e1e-4027-a441-de0fb53358f9 | carlos.garcia@agrofresas.com| Carlos García   | TRABAJADOR | t
 ...
```

### Paso 4: Verificar Conteo de Usuarios

```bash
# Contar usuarios por rol
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db -c "SELECT rol, COUNT(*) FROM usuarios GROUP BY rol;"
```

## 🔍 3. Verificación Completa

### Ver Detalles de un Usuario Específico

```bash
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db -c "SELECT * FROM usuarios WHERE email = 'maria.lopez@agrofresas.com';"
```

### Probar Login de Trabajador

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maria.lopez@agrofresas.com",
    "password": "password123"
  }'
```

## 📝 Script de Inicialización Completo

Puedes usar este script bash para automatizar la creación:

```bash
#!/bin/bash

# Variables
API_URL="http://localhost:3001"
ADMIN_EMAIL="admin@agrofresas.com"
ADMIN_PASSWORD="admin123"

# 1. Obtener token
echo "🔐 Obteniendo token de autenticación..."
TOKEN=$(curl -s -X POST $API_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Error: No se pudo obtener el token"
  exit 1
fi

echo "✅ Token obtenido: ${TOKEN:0:20}..."

# 2. Crear trabajadores
declare -a TRABAJADORES=(
  "maria.lopez@agrofresas.com|María López"
  "carlos.garcia@agrofresas.com|Carlos García"
  "ana.martinez@agrofresas.com|Ana Martínez"
  "pedro.sanchez@agrofresas.com|Pedro Sánchez"
)

for trabajador in "${TRABAJADORES[@]}"; do
  IFS='|' read -r email nombre <<< "$trabajador"
  
  echo "👤 Creando usuario: $nombre..."
  
  RESPONSE=$(curl -s -X POST $API_URL/api/auth/register \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"email\":\"$email\",\"password\":\"password123\",\"nombre\":\"$nombre\",\"rol\":\"TRABAJADOR\"}")
  
  if echo "$RESPONSE" | grep -q '"success":true'; then
    echo "   ✅ Usuario creado: $email"
  else
    echo "   ⚠️  Error o usuario ya existe: $email"
  fi
done

echo ""
echo "🎉 Inicialización completada"
echo ""
echo "📊 Verificando usuarios en la base de datos..."
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db -c "SELECT email, nombre, rol FROM usuarios ORDER BY rol, nombre;"
```

**Guardar como:** `init-users.sh`

**Ejecutar:**
```bash
chmod +x init-users.sh
./init-users.sh
```

## 🎯 Credenciales Creadas

### Administrador (Gestor)
- **Email:** admin@agrofresas.com
- **Contraseña:** admin123
- **Rol:** GESTOR
- **URL:** http://localhost:3000

### Trabajadores
| Email | Contraseña | Nombre | Rol |
|-------|-----------|---------|-----|
| maria.lopez@agrofresas.com | password123 | María López | TRABAJADOR |
| carlos.garcia@agrofresas.com | password123 | Carlos García | TRABAJADOR |
| ana.martinez@agrofresas.com | password123 | Ana Martínez | TRABAJADOR |

## 🔧 Comandos Útiles

### Ver Logs del Backend
```bash
docker logs agrofresas-backend -f
```

### Ver Logs del Frontend
```bash
docker logs agrofresas-frontend -f
```

### Reiniciar Servicios
```bash
docker-compose restart
```

### Eliminar Todos los Usuarios (⚠️ Cuidado)
```bash
docker exec -it agrofresas-db psql -U postgres -d agrofresas_db -c "TRUNCATE TABLE usuarios CASCADE;"
```

### Backup de la Base de Datos
```bash
docker exec -it agrofresas-db pg_dump -U postgres agrofresas_db > backup.sql
```

### Restaurar Base de Datos
```bash
cat backup.sql | docker exec -i agrofresas-db psql -U postgres -d agrofresas_db
```

## ❓ Solución de Problemas

### Error: "El email ya está registrado"
El usuario ya existe. Usa un email diferente o elimina el usuario existente.

### Error: "Token inválido"
El token expiró o es incorrecto. Vuelve a hacer login para obtener un nuevo token.

### Error de Conexión
Verifica que los contenedores estén corriendo:
```bash
docker-compose ps
```

### Base de Datos no Responde
Reinicia el contenedor de la base de datos:
```bash
docker-compose restart postgres
```

## 🌤️ Configurar API del Clima (Opcional)

El sistema muestra información del clima en las ubicaciones GPS de las tareas. Para habilitar esta funcionalidad:

### 1. Obtener API Key de OpenWeatherMap (Gratuita)

1. Crea una cuenta gratuita en: https://home.openweathermap.org/users/sign_up
2. Ve a tu perfil de API keys: https://home.openweathermap.org/api_keys
3. Copia tu API key (se activa en ~10 minutos después del registro)

### 2. Configurar en el Frontend

```bash
# En el directorio frontend/
cp .env.example .env

# Editar .env y agregar tu API key:
echo "VITE_OPENWEATHER_API_KEY=tu_api_key_aqui" >> .env
```

### 3. Reiniciar Frontend

```bash
docker-compose restart frontend
```

**Nota:** Si no configuras la API key, el sistema mostrará "Sin información del clima" pero seguirá funcionando normalmente. Los mapas GPS funcionan independientemente.

**Límites del plan gratuito:**
- 1,000 llamadas/día
- 60 llamadas/minuto
- Datos actuales del clima

---

**Última actualización:** 21 de Noviembre, 2025
