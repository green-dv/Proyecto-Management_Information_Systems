import pool from '@/lib/db';

export class HechosRendimientoModel {
  static async syncHechos() {
    const client = await pool.connect();
    
    try {
      const queryExtract = `
        SELECT 
          i.id_inscripcion AS id_inscripcion_oltp,
          de.sk_estudiante,
          dm.sk_modulo,
          dd.sk_docente,
          da.sk_aula,
          dt.id_tiempo,
          n.writing, 
          n.grammar, 
          n.vocabulary, 
          n.listening, 
          n.speaking,
          n.n_examen AS nota_examen_grado,
          ((COALESCE(n.writing, 0) + COALESCE(n.grammar, 0) + COALESCE(n.vocabulary, 0) + COALESCE(n.listening, 0) + COALESCE(n.speaking, 0)) / 5.0) AS promedio_final
        FROM schema_db.inscripcion i
        LEFT JOIN schema_db.nota n ON i.id_inscripcion = n.id_inscripcion
        LEFT JOIN schema_db.asignacion_academica aa ON i.id_modulo = aa.id_modulo
        -- CORRECCIÓN: Join contra el ID original de la dimensión, NO contra el sk_
        INNER JOIN schema_dwh.dim_estudiante de ON i.id_estudiante = de.id_estudiante
        INNER JOIN schema_dwh.dim_modulo dm ON i.id_modulo = dm.id_modulo
        INNER JOIN schema_dwh.dim_docente dd ON aa.id_docente = dd.id_docente
        INNER JOIN schema_dwh.dim_aula da ON aa.id_aula = da.id_aula
        INNER JOIN schema_dwh.dim_tiempo dt ON dt.fecha = i.fecha_inscripcion
      `;
      
      const { rows: datosOLTP } = await client.query(queryExtract);

      if (datosOLTP.length === 0) return { success: true, processed: 0 };

      await client.query('BEGIN');

      for (const hecho of datosOLTP) {
        const queryUpsert = `
          INSERT INTO schema_dwh.hechos_rendimiento_estudiantil (
            id_inscripcion_oltp, sk_estudiante, id_tiempo, sk_modulo, 
            sk_docente, sk_aula, nota_writing, nota_grammar, nota_vocabulary, 
            nota_listening, nota_speaking, nota_examen_grado, promedio_final
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
          ON CONFLICT (id_inscripcion_oltp) 
          DO UPDATE SET 
            nota_writing = EXCLUDED.nota_writing,
            nota_grammar = EXCLUDED.nota_grammar,
            nota_vocabulary = EXCLUDED.nota_vocabulary,
            nota_listening = EXCLUDED.nota_listening,
            nota_speaking = EXCLUDED.nota_speaking,
            nota_examen_grado = EXCLUDED.nota_examen_grado,
            promedio_final = EXCLUDED.promedio_final;
        `;
        
        const values = [
          hecho.id_inscripcion_oltp, hecho.sk_estudiante, hecho.id_tiempo, 
          hecho.sk_modulo, hecho.sk_docente, hecho.sk_aula, 
          hecho.writing, hecho.grammar, hecho.vocabulary, 
          hecho.listening, hecho.speaking, hecho.nota_examen_grado, 
          hecho.promedio_final
        ];

        await client.query(queryUpsert, values);
      }

      await client.query('COMMIT');
      return { success: true, processed: datosOLTP.length };

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}