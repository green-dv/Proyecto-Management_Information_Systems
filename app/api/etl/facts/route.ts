import { NextResponse } from 'next/server';
import { HechosFinanzasModel } from '@/models/facts/HechosFinanzasModel';
import { HechosRendimientoModel } from '@/models/facts/HechosRendimientoModel';
import { HechosMaterialModel } from '@/models/facts/HechosMaterialModel';
import { HechosOperacionesModel } from '@/models/facts/HechosOperacionesModel';
import { HechosPrediccionModel } from '@/models/facts/HechosPrediccionModel';
import pool from '@/lib/db';

export async function POST(request: Request) {
    const tareas = [
        { nombre: 'Finanzas', modelo: HechosFinanzasModel },
        { nombre: 'Rendimiento', modelo: HechosRendimientoModel },
        { nombre: 'Material Didáctico', modelo: HechosMaterialModel },
        { nombre: 'Operaciones Académicas', modelo: HechosOperacionesModel }
    ];

    const resultados = {
        exitosos: [] as string[],
        fallidos: [] as { hecho: string; error: string }[]
    };

    // Ejecución secuencial para no saturar las conexiones al contenedor
    for (const tarea of tareas) {
        try {
        // Nota: Si HechosPrediccionModel requiere datos previos, 
        // podrías pasarle los parámetros necesarios aquí
        await tarea.modelo.syncHechos();
        resultados.exitosos.push(tarea.nombre);
        } catch (error: any) {
        console.error(`Error en hechos ${tarea.nombre}:`, error);
        resultados.fallidos.push({
            hecho: tarea.nombre,
            error: error.message
        });
        }
    }

    const status = resultados.fallidos.length === 0 ? 200 : 207;
    
    return NextResponse.json({
        mensaje: resultados.fallidos.length === 0 
        ? 'Todas las tablas de hechos sincronizadas.' 
        : 'Algunas tablas de hechos fallaron.',
        detalles: resultados
    }, { status });
}