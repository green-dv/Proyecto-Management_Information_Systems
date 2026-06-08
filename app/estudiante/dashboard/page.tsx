'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardEstudiante() {
    const handleLogout = async () => {
    try {
        const res = await fetch('/api/auth/logout', { method: 'POST' });
        
        if (res.ok) {
        console.log("Sesion cerrada");
        window.location.href = '/login'; 
        }
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center">
            <button onClick={() => handleLogout()}>
                Cerrar sesion
            </button>
        </div>
    );
}