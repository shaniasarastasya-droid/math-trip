// ============================================
// GET /api/db/status
// Check TiDB Cloud connection & schema health
// ============================================
import { getDbPool, initDatabaseSchema } from '~~/server/utils/db';

export default defineEventHandler(async () => {
  try {
    await initDatabaseSchema();
    const db = getDbPool();

    const [versionRows]: any = await db.query('SELECT VERSION() as version');
    const [playersCountRows]: any = await db.query('SELECT COUNT(*) as total FROM players');

    return {
      status: 'connected',
      database: 'TiDB Cloud (Serverless)',
      cluster: 'MathTrip',
      host: process.env.TIDB_HOST,
      version: versionRows[0]?.version || 'unknown',
      playersCount: playersCountRows[0]?.total || 0,
      timestamp: new Date().toISOString(),
    };
  } catch (err: any) {
    return {
      status: 'error',
      message: err.message,
      timestamp: new Date().toISOString(),
    };
  }
});
