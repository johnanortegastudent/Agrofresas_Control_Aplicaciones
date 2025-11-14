import bcrypt from 'bcrypt';
import pool from '../config/database';

async function createAdmin() {
  try {
    const email = 'admin@agrofresas.com';
    const password = 'admin123';
    const nombre = 'Administrador';
    const rol = 'GESTOR';

    // Hash de la contraseña
    const passwordHash = await bcrypt.hash(password, 10);

    // Insertar usuario
    const result = await pool.query(
      `INSERT INTO usuarios (email, password_hash, nombre, rol)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE
       SET password_hash = $2, nombre = $3, rol = $4
       RETURNING id, email, nombre, rol`,
      [email, passwordHash, nombre, rol]
    );

    console.log('✅ Usuario administrador creado/actualizado:');
    console.log(result.rows[0]);
    console.log('\nCredenciales:');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log('\n⚠️  IMPORTANTE: Cambiar la contraseña después del primer login\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear usuario administrador:', error);
    process.exit(1);
  }
}

createAdmin();
