// ============================================
// GET /api/leaderboard
// Top adventurers ranking from TiDB Cloud
// ============================================
import { getDbPool, initDatabaseSchema } from '~~/server/utils/db';

export default defineEventHandler(async () => {
  try {
    await initDatabaseSchema();
    const db = getDbPool();

    const [rows]: any = await db.query(`
      SELECT id, name, avatar, grade, stars, gems, streak, best_streak
      FROM players
      ORDER BY stars DESC, gems DESC, best_streak DESC
      LIMIT 10
    `);

    return {
      success: true,
      leaderboard: rows || [],
    };
  } catch (err: any) {
    return {
      success: false,
      leaderboard: [],
      error: err.message,
    };
  }
});
