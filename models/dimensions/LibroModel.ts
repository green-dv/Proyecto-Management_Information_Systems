import pool from '../../lib/db';

export class LibroModel {
  static async extraerBD() {
    const query = `
        SELECT id_libro, titulo, autores, isbn, tipo 
        FROM schema_db.libro;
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
          SELECT id_libro, titulo, autores, isbn, tipo 
          FROM schema_db.libro;
        `),
        client.query(`SELECT id_libro, titulo, autores, isbn, tipo FROM schema_dwh.dim_libro`)
      ]);

      const oltpData = oltpResult.rows;
      const dwhMap = new Map(dwhResult.rows.map(r => [r.id_libro, r]));

      await client.query('BEGIN');

      for (const item of oltpData) {
        const dwhItem = dwhMap.get(item.id_libro);

        if (!dwhItem) {
          // 3a. INSERT: No existe en DWH
          await client.query(
            `INSERT INTO schema_dwh.dim_libro (id_libro, titulo, autores, isbn, tipo) VALUES ($1, $2, $3, $4, $5)`,
            [item.id_libro, item.titulo, item.autores, item.isbn, item.tipo]
          );
        } else {
          // 2. COMPARAR: ¿Hay diferencias?
          const esDiferente = 
            item.titulo !== dwhItem.titulo ||
            item.autores !== dwhItem.autores ||
            item.isbn !== dwhItem.isbn ||
            item.tipo !== dwhItem.tipo;

          if (esDiferente) {
            await client.query(
              `UPDATE schema_dwh.dim_libro SET titulo = $1, autores = $2, isbn = $3, tipo = $4 WHERE id_libro = $5`,
              [item.titulo, item.autores, item.isbn, item.tipo, item.id_libro]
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