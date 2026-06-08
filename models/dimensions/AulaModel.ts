import pool from '../../lib/db';

export class AulaModel {
  static async extraerBD() {
    const query = `
        SELECT id_aula, codigo_aula, capacidad_maxima, tipo_pizarra, 
            tiene_proyector, ubicacion_sede, tiene_computadora 
        FROM schema_db.aula;
    `;
    const result = await pool.query(query);
    return result.rows;
  }


  static async syncDimension() {
    const client = await pool.connect();
    try {
      // 1. EXTRACT: Obtenemos ambos conjuntos de datos
      const [oltpResult, dwhResult] = await Promise.all([
        client.query(`
          SELECT id_aula, codigo_aula, capacidad_maxima, tipo_pizarra, 
              tiene_proyector, ubicacion_sede, tiene_computadora 
          FROM schema_db.aula;
        `),
        client.query(`SELECT id_aula, codigo_aula, capacidad_maxima, tipo_pizarra, tiene_proyector, ubicacion_sede, tiene_computadora FROM schema_dwh.dim_aula`)
      ]);

      const oltpData = oltpResult.rows;
      const dwhMap = new Map(dwhResult.rows.map(r => [r.id_aula, r]));

      await client.query('BEGIN');

      for (const item of oltpData) {
        const dwhItem = dwhMap.get(item.id_aula);

        if (!dwhItem) {
          // 3a. INSERT: No existe en DWH
          await client.query(
            `INSERT INTO schema_dwh.dim_aula (id_aula, codigo_aula, capacidad_maxima, tipo_pizarra, tiene_proyector, ubicacion_sede, tiene_computadora) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [item.id_aula, item.codigo_aula, item.capacidad_maxima, item.tipo_pizarra, item.tiene_proyector, item.ubicacion_sede, item.tiene_computadora]
          );
        } else {
          // 2. COMPARAR: ¿Hay diferencias?
          const esDiferente = 
            item.codigo_aula !== dwhItem.codigo_aula ||
            item.capacidad_maxima !== dwhItem.capacidad_maxima ||
            item.tipo_pizarra !== dwhItem.tipo_pizarra ||
            item.tiene_proyector !== dwhItem.tiene_proyector ||
            item.tiene_computadora !== dwhItem.tiene_computadora ||
            item.ubicacion_sede !== dwhItem.ubicacion_sede;

          if (esDiferente) {
            await client.query(
              `UPDATE schema_dwh.dim_aula SET codigo_aula = $1, capacidad_maxima = $2, tipo_pizarra = $3, tiene_proyector = $4, ubicacion_sede = $5, tiene_computadora = $6 WHERE id_aula = $7`,
              [item.codigo_aula, item.capacidad_maxima, item.tipo_pizarra, item.tiene_proyector, item.ubicacion_sede, item.tiene_computadora, item.id_aula]
            );
          }
        }
      }
      await client.query('COMMIT');
      return { success: true, processed: oltpData.length };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}