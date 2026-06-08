// app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';

export async function POST(request: Request) {
  const { email, password } = await request.json();

  const client = await pool.connect();
  try {
    const query = `
      SELECT id_estudiante AS id, nombre, apellido, email, password, 'estudiante' AS rol FROM schema_db.estudiante WHERE email = $1
      UNION SELECT id_docente AS id, nombres AS nombre, apellidos AS apellido, email, password, 'docente' AS rol FROM schema_db.docente WHERE email = $1
      UNION SELECT id_personal AS id, nombre, '' AS apellido, email, password, rol FROM schema_db.personal WHERE email = $1;
    `;

    const { rows } = await client.query(query, [email]);
    const usuario = rows[0];

    if (!usuario) return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });

    // VALIDACIÓN DE ENCRIPTACIÓN
    const match = await bcrypt.compare(password, usuario.password);
    
    if (!match) return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });

    delete usuario.password;

    (await cookies()).set('sesion_usuario', JSON.stringify(usuario), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 8,
      path: '/',
    });

    return NextResponse.json({ exito: true, usuario });
  } finally {
    client.release();
  }
}