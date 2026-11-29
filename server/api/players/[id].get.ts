// ============================================
// GET /api/players/[id]
// Retrieve player progress from TiDB Cloud
// ============================================
import { getDbPool, initDatabaseSchema } from '~~/server/utils/db';

export default defineEventHandler(async (event) => {
  const playerId = getRouterParam(event, 'id');
  if (!playerId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID pemain wajib disertakan.',
    });
  }

  try {
    await initDatabaseSchema();
    const db = getDbPool();

    const [rows]: any = await db.query(
      'SELECT * FROM players WHERE id = ? LIMIT 1',
      [playerId]
    );

    if (!rows || rows.length === 0) {
      return {
        found: false,
        player: null,
      };
    }

    const p = rows[0];

    // Safely parse JSON columns if they come as string
    const parseJson = (val: any) => {
      if (!val) return {};
      if (typeof val === 'object') return val;
      try {
        return JSON.parse(val);
      } catch {
        return {};
      }
    };

    return {
      found: true,
      player: {
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        grade: p.grade,
        stars: p.stars,
        gems: p.gems,
        streak: p.streak,
        bestStreak: p.best_streak,
        totalQuestionsAnswered: p.total_answered,
        totalCorrect: p.total_correct,
        islandProgress: parseJson(p.island_progress),
        completedLessons: parseJson(p.completed_lessons),
        topicAccuracy: parseJson(p.topic_accuracy),
        badges: Array.isArray(parseJson(p.badges)) ? parseJson(p.badges) : [],
        language: p.language || 'id',
        lastPlayed: Number(p.last_played_at) || Date.now(),
      },
    };
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: `Gagal membaca dari TiDB Cloud: ${err.message}`,
    });
  }
});
