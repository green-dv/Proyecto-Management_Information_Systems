import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import pool from '@/lib/db';

export async function GET() {
  const cookieStore = cookies();
  const sesionCookie = (await cookieStore).get('sesion_usuario');

  if (!sesionCookie) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const usuario = JSON.parse(sesionCookie.value);

  // Verificación de seguridad secundaria
  if (usuario.rol !== 'estudiante') {
    return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
  }

  const idEstudiante = usuario.id;
  const client = await pool.connect();

  try {
    // 1. Consultar historial de módulos con notas (Rendimiento y Módulos pasados)
    const queryHistorial = `
      SELECT 
        m.id_modulo, 
        nm.nombre AS nombre,                 -- CORRECCIÓN: Alias principal para el frontend
        prog.nombre AS nombre_programa,      -- CORRECCIÓN: Alias para evitar colisión
        tm.nombre AS tipo_modulo,            -- CORRECCIÓN: Alias para evitar colisión
        n.writing, 
        n.grammar, 
        n.vocabulary, 
        n.listening, 
        n.speaking, 
        n.n_examen AS nota_examen_grado,
        ((COALESCE(n.writing, 0) + COALESCE(n.grammar, 0) + COALESCE(n.vocabulary, 0) + COALESCE(n.listening, 0) + COALESCE(n.speaking, 0)) / 5.0) AS promedio_modulo
      FROM schema_db.inscripcion i
      INNER JOIN schema_db.modulo m ON i.id_modulo = m.id_modulo
      INNER JOIN schema_db.nombre_modulo nm on m.id_nombre = nm.id_nombre
      INNER JOIN schema_db.tipo_modulo tm on m.id_tipo = tm.id_tipo
      INNER JOIN schema_db.programa prog on nm.id_programa = prog.id_programa
      INNER JOIN schema_db.nota n ON i.id_inscripcion = n.id_inscripcion
      WHERE i.id_estudiante = $1
      ORDER BY i.fecha_inscripcion ASC;
    `;
    
    const { rows: modulosPasados } = await client.query(queryHistorial, [idEstudiante]);

    // 2. Consultar módulo actual (Inscripción más reciente sin notas registradas)
    const queryActual = `
      SELECT 
        m.id_modulo,
        nm.nombre AS nombre_modulo,
        tm.nombre AS tipo,
        d.nombres AS docente_nombres,
        d.apellidos AS docente_apellidos,
        a.codigo_aula AS aula,
        i.fecha_inscripcion
      FROM schema_db.inscripcion i
      INNER JOIN schema_db.modulo m ON i.id_modulo = m.id_modulo
      INNER JOIN schema_db.nombre_modulo nm on m.id_nombre = nm.id_nombre
      LEFT JOIN schema_db.asignacion_academica aa ON m.id_modulo = aa.id_modulo
      INNER JOIN schema_db.tipo_modulo tm on m.id_tipo = tm.id_tipo
      LEFT JOIN schema_db.docente d ON aa.id_docente = d.id_docente
      LEFT JOIN schema_db.aula a ON aa.id_aula = a.id_aula
      WHERE i.id_estudiante = $1 
      AND NOT EXISTS (
        SELECT 1 FROM schema_db.nota n WHERE n.id_inscripcion = i.id_inscripcion
      )
      ORDER BY i.fecha_inscripcion DESC
      LIMIT 1;
    `;

    const { rows: actualRows } = await client.query(queryActual, [idEstudiante]);
    const moduloActual = actualRows.length > 0 ? actualRows[0] : null;

    // 3. Cálculos en Memoria (Promedio General y Progreso)
    let sumaPromedios = 0;
    modulosPasados.forEach(mod => {
      sumaPromedios += parseFloat(mod.promedio_modulo);
    });

    const promedioGeneral = modulosPasados.length > 0 
      ? (sumaPromedios / modulosPasados.length).toFixed(2) 
      : "0.00";

    // Asumimos un total de módulos para el programa (Ajusta este número, ej: 18 o 24)
    const TOTAL_MODULOS_PROGRAMA = 18; 
    const progresoPorcentaje = Math.min(((modulosPasados.length / TOTAL_MODULOS_PROGRAMA) * 100), 100).toFixed(1);

    // 4. Determinar "Módulo Destacado"
    const moduloDestacado = moduloActual 
      ? { estado: 'Cursando', nombre: moduloActual.nombre_modulo } 
      : (modulosPasados.length > 0 
          ? { estado: 'Último completado', nombre: modulosPasados[modulosPasados.length - 1].nombre }
          : { estado: 'Sin inscripciones', nombre: 'Ninguno' });

    // 5. Construir y enviar la respuesta
    return NextResponse.json({
      exito: true,
      data: {
        promedioGeneral,
        progresoPorcentaje,
        moduloDestacado,
        moduloActual: moduloActual,
        modulosPasados: modulosPasados,
        rendimiento: modulosPasados.map(m => ({
            nombre: m.nombre, // Ahora mapeará correctamente gracias al alias "AS nombre"
            promedio: parseFloat(m.promedio_modulo).toFixed(2)
        }))
      }
    }, { status: 200 }); // Asegurado el status 200 de éxito

  } catch (error: any) {
    console.error('Error al cargar dashboard del estudiante:', error);
    return NextResponse.json({ error: 'Fallo al procesar los datos del dashboard' }, { status: 500 });
  } finally {
    client.release();
  }
}