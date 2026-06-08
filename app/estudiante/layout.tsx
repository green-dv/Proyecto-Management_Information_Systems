import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/sidebar'; // Ajusta la ruta si es diferente

export default async function EstudianteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = cookies();
  // Nota: Si estás en Next.js 15, cookies() es asíncrono, si es Next 14, va sin el await
  const sesionCookie = (await cookieStore).get('sesion_usuario');

  if (!sesionCookie) {
    redirect('/login');
  }

  const usuario = JSON.parse(sesionCookie.value);

  return (
    // 1. page-layout inicializa el flexbox de la pantalla completa
    <div className="page-layout bg-gray-50">
      
      {/* 2. El Sidebar "flota" a la izquierda */}
      <Sidebar rol={usuario.rol} nombreUsuario={usuario.nombre} correo={usuario.email} />

      {/* 3. page-main aplica el margin-left: 260px exacto de tu CSS */}
      <main className="page-main">
        
        {/* 4. page-content aplica los paddings (espaciados) correctos alrededor de tus tarjetas */}
        <div className="page-content">
          {children}
        </div>
        
      </main>
    </div>
  );
}