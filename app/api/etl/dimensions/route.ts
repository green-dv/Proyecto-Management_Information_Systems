import { NextResponse } from 'next/server';
// Asumimos que tienes modelos para cada dimensión
import { EstudianteModel } from '@/models/dimensions/EstudianteModel';
import { ModuloModel } from '@/models/dimensions/ModuloModel';
import { DocenteModel } from '@/models/dimensions/DocenteModel';
import { PersonalModel } from '@/models/dimensions/PersonalModel';
import { AulaModel } from '@/models/dimensions/AulaModel';
import { LibroModel } from '@/models/dimensions/LibroModel';

export async function POST(request: Request) {
  // Definimos las dimensiones y sus modelos correspondientes
  const tareas = [
    { nombre: 'Estudiantes', modelo: EstudianteModel },
    { nombre: 'Módulos', modelo: ModuloModel },
    { nombre: 'Docentes', modelo: DocenteModel },
    { nombre: 'Personal', modelo: PersonalModel },
    { nombre: 'Aulas', modelo: AulaModel },
    { nombre: 'Libros', modelo: LibroModel },
  ];

  const resultados = {
    exitosos: [] as string[],
    fallidos: [] as { dimension: string; error: string }[]
  };

  // Procesamos cada dimensión una por una
  for (const tarea of tareas) {
    try {
      await tarea.modelo.syncDimension();
      resultados.exitosos.push(tarea.nombre);
    } catch (error: any) {
      console.error(`Error en dimensión ${tarea.nombre}:`, error);
      resultados.fallidos.push({
        dimension: tarea.nombre,
        error: error.message
      });
    }
  }

  // Respuesta detallada
  const status = resultados.fallidos.length === 0 ? 200 : 207; // 207 Multi-Status
  
  return NextResponse.json({
    mensaje: resultados.fallidos.length === 0 
      ? 'Todas las dimensiones sincronizadas correctamente.' 
      : 'Algunas dimensiones fallaron.',
    detalles: resultados
  }, { status });
}