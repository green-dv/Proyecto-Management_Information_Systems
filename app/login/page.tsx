'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    useEffect(() => {
        // Esto impide que el navegador use la versión en caché al volver atrás
        window.history.pushState(null, '', window.location.href);
        window.onpopstate = function () {
        window.history.pushState(null, '', window.location.href);
        };
    }, []);
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        
        console.log(res);
        if (!res.ok) {
            setError(data.error);
            return;
        }

        // Control de Accesos (Redirección basada en Rol)
        const rol = data.usuario.rol.toLowerCase();
        
        if (rol === 'administrador') {
        router.push('/admin/dashboard');
        } else if (rol === 'estudiante') {
        router.push('/estudiante/dashboard');
        } else if (rol === 'docente') {
        router.push('/docente/dashboard');
        } else {
        // Para otros roles del personal (ej. recepcionista)
        router.push('/staff/dashboard');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="w-full max-w-md rounded bg-white p-8 shadow">
            <h2 className="mb-6 text-center text-2xl font-bold">Iniciar Sesión</h2>
            
            {error && (
            <div className="mb-4 rounded bg-red-100 p-2 text-center text-red-600">
                {error}
            </div>
            )}

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
                <label className="mb-1 block text-sm font-medium">Correo Electrónico</label>
                <input
                type="email"
                required
                className="w-full rounded border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                />
            </div>
            
            <div>
                <label className="mb-1 block text-sm font-medium">Contraseña</label>
                <input
                type="password"
                required
                className="w-full rounded border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            <button
                type="submit"
                className="mt-4 rounded bg-blue-600 py-2 text-white transition hover:bg-blue-700"
            >
                Ingresar
            </button>
            </form>
        </div>
        </div>
    );
}