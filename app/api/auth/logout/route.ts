import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  // Eliminamos la cookie estableciendo su fecha de expiración en el pasado
  (await
        // Eliminamos la cookie estableciendo su fecha de expiración en el pasado
        cookies()).set('sesion_usuario', '', {
    httpOnly: true,
    expires: new Date(0), 
    path: '/',
  });

  return NextResponse.json({ exito: true, mensaje: 'Sesión cerrada correctamente' });
}