// app/api/auth/register/route.ts
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';

export async function POST(request: Request) {
  const { tipo, email, password, nombre, apellido, zona, calle, numero, telefono, ci } = await request.json();
  const saltRounds = 10;
  const hash = await bcrypt.hash(password, saltRounds);

  const client = await pool.connect();
  try {
    let query = '';
    let values: any[] = [];

    if (tipo === 'estudiante') {
      query = `INSERT INTO schema_db.estudiante (ci, nombre, apellido, email, password, zona, calle, numero, telefono) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`;
      values = [ci, nombre, apellido, email, hash, zona, calle, numero, telefono];
    } else if (tipo === 'docente') {
      query = `INSERT INTO schema_db.docente (ci, nombres, apellidos, email, password, zona, calle, numero, telefono, fecha_comienzo_laboral) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`;
      values = [ci, nombre, apellido, email, hash, zona, calle, numero, telefono, new Date()];
    } else if (tipo === 'personal') {
      query = `INSERT INTO schema_db.personal (ci, nombre, rol, email, password, zona, calle, numero, telefono) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`;
      values = [ci, nombre, 'administrador', email, hash, zona, calle, numero, telefono];
    }

    await client.query(query, values);
    return NextResponse.json({ message: 'Usuario creado exitosamente' }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    client.release();
  }
}   