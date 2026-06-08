import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const sesionCookie = request.cookies.get('sesion_usuario');
  const path = request.nextUrl.pathname;

  // Si no hay sesión y trata de acceder a rutas protegidas, al login
  if (!sesionCookie && path !== '/login') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Si hay sesión, verificamos los roles
  if (sesionCookie) {
    const usuario = JSON.parse(sesionCookie.value);
    const rol = usuario.rol.toLowerCase();

    // Reglas de acceso
    if (path.startsWith('/admin') && rol !== 'administrador') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }

    if (path.startsWith('/estudiante') && rol !== 'estudiante') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
    
    // Si un usuario autenticado entra a /login, lo mandamos a su inicio
    if (path === '/login') {
      if (rol === 'administrador') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      if (rol === 'estudiante') return NextResponse.redirect(new URL('/estudiante/dashboard', request.url));
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

// Configura en qué rutas se debe ejecutar este middleware
export const config = {
  matcher: ['/admin/:path*', '/estudiante/:path*', '/docente/:path*', '/login'],
};