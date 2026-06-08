import pool from '../../lib/db';

export class ModuloModel {
  static async extraerBD() {
    const query = `
      SELECT 
        m.id_modulo,
        ni.nombre AS nivel,
        nm.nombre AS nombre,
        m.paralelo,
        p.nombre AS programa,
        tm.nombre AS tipo
      FROM schema_db.modulo m
      INNER JOIN schema_db.nombre_modulo nm ON m.id_nombre = nm.id_nombre
      INNER JOIN schema_db.nivel ni ON nm.id_nivel = ni.id_nivel
      INNER JOIN schema_db.programa p ON nm.id_programa = p.id_programa
      INNER JOIN schema_db.tipo_modulo tm ON m.id_tipo = tm.id_tipo;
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
          SELECT m.id_modulo, ni.nombre AS nivel, nm.nombre AS nombre, 
                 m.paralelo, p.nombre AS programa, tm.nombre AS tipo
          FROM schema_db.modulo m
          INNER JOIN schema_db.nombre_modulo nm ON m.id_nombre = nm.id_nombre
          INNER JOIN schema_db.nivel ni ON nm.id_nivel = ni.id_nivel
          INNER JOIN schema_db.programa p ON nm.id_programa = p.id_programa
          INNER JOIN schema_db.tipo_modulo tm ON m.id_tipo = tm.id_tipo
        `),
        client.query(`SELECT id_modulo, nivel, nombre, paralelo, programa, tipo FROM schema_dwh.dim_modulo`)
      ]);

      const oltpData = oltpResult.rows;
      const dwhMap = new Map(dwhResult.rows.map(r => [r.id_modulo, r]));

      await client.query('BEGIN');

      for (const item of oltpData) {
        const dwhItem = dwhMap.get(item.id_modulo);

        if (!dwhItem) {
          // 3a. INSERT: No existe en DWH
          await client.query(
            `INSERT INTO schema_dwh.dim_modulo (id_modulo, nivel, nombre, paralelo, programa, tipo) VALUES ($1, $2, $3, $4, $5, $6)`,
            [item.id_modulo, item.nivel, item.nombre, item.paralelo, item.programa, item.tipo]
          );
        } else {
          // 2. COMPARAR: ¿Hay diferencias?
          const esDiferente = 
            item.nivel !== dwhItem.nivel ||
            item.nombre !== dwhItem.nombre ||
            item.paralelo !== dwhItem.paralelo ||
            item.programa !== dwhItem.programa ||
            item.tipo !== dwhItem.tipo;

          if (esDiferente) {
            await client.query(
              `UPDATE schema_dwh.dim_modulo SET nivel = $1, nombre = $2, paralelo = $3, programa = $4, tipo = $5 WHERE id_modulo = $6`,
              [item.nivel, item.nombre, item.paralelo, item.programa, item.tipo, item.id_modulo]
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