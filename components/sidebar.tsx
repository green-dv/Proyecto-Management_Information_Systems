'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icons } from '@/app/icons';

interface SidebarProps {
  rol: string;
  nombreUsuario: string;
  correo: string;
}

// Íconos SVG inline (Tabler-style, outline)

const getRolLabel = (rol: string) => {
  const map: Record<string, string> = {
    administrador: 'Administrador',
    estudiante: 'Estudiante',
    docente: 'Docente',
    staff: 'Personal',
  };
  return map[rol] ?? rol.charAt(0).toUpperCase() + rol.slice(1);
};

interface NavLink {
  nombre: string;
  ruta: string;
  icono: React.ReactNode;
  badge?: number;
}

export default function Sidebar({ rol, nombreUsuario, correo }: SidebarProps) {
  const pathname = usePathname();

  const getMenuLinks = (): { seccion?: string; links: NavLink[] }[] => {
    if (rol === 'estudiante') {
      return [
        {
          seccion: 'Principal',
          links: [
            { nombre: 'Dashboard',     ruta: '/estudiante/dashboard', icono: Icons.dashboard },
            { nombre: 'Módulo actual', ruta: '/estudiante/modulo',    icono: Icons.modulo },
            { nombre: 'Sugerencias',   ruta: '/estudiante/sugerencias', icono: Icons.sugerencias },
          ],
        },
      ];
    }

    if (rol === 'administrador') {
      return [
        {
          seccion: 'Principal',
          links: [
            { nombre: 'Dashboard',     ruta: '/admin/dashboard',     icono: Icons.adminDash },
            { nombre: 'Inscripciones', ruta: '/admin/inscripciones', icono: Icons.inscripciones },
          ],
        },
        {
          seccion: 'Gestión',
          links: [
            { nombre: 'Usuarios',  ruta: '/admin/usuarios',  icono: Icons.usuarios },
            { nombre: 'Reportes',  ruta: '/admin/reportes',  icono: Icons.reportes },
          ],
        },
      ];
    }

    return [{ links: [] }];
  };

  const grupos = getMenuLinks();

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) window.location.href = '/login';
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  // Iniciales del usuario para el avatar
  const initials = nombreUsuario
    ? nombreUsuario.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : getRolLabel(rol).slice(0, 2).toUpperCase();

  return (
    <>

      <aside className="cba-sidebar">
        <div className="cba-sidebar-top-stripe" />

        {/* Logo */}
        <div className="cba-logo">
          <div className="cba-logo-letters">CB<span>A</span></div>
          <div className="cba-logo-text">
            <span className="cba-logo-title">La Paz</span>
            <span className="cba-logo-sub">Sistema CRM</span>
          </div>
        </div>

        {/* Role badge */}
        <div style={{ padding: '10px 12px 0', position: 'relative', zIndex: 1 }}>
          <div className="cba-role-badge">
            <span className="cba-role-dot" />
            {getRolLabel(rol)}
          </div>
        </div>

        {/* Navigation */}
        <nav className="cba-nav">
          {grupos.map((grupo, gi) => (
            <div key={gi}>
              {grupo.seccion && (
                <div className="cba-section-label">{grupo.seccion}</div>
              )}
              {grupo.links.map((link) => {
                const isActive = pathname === link.ruta;
                return (
                  <Link
                    key={link.ruta}
                    href={link.ruta}
                    className={`cba-nav-item${isActive ? ' active' : ''}`}
                  >
                    <span className="cba-nav-icon">{link.icono}</span>
                    {link.nombre}
                    {link.badge ? (
                      <span className="cba-nav-badge">{link.badge}</span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="cba-divider" />

        {/* Footer: user + logout */}
        <div className="cba-footer">
          <div className="cba-user">
            <div className="cba-avatar">{initials}</div>
            <div className="cba-user-info">
              <div className="cba-user-name">{nombreUsuario}</div>
              <div className="cba-user-role">{correo}</div>
            </div>
          </div>

          <button className="cba-logout" onClick={handleLogout}>
            <span className="cba-logout-icon">{Icons.logout}</span>
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
