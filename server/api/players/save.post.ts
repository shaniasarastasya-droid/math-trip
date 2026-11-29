// ============================================
// POST /api/players/save
// Save or sync player progress into TiDB Cloud
// ============================================
import { getDbPool, initDatabaseSchema } from '~~/server/utils/db';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    if (!body || !body.id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'ID pemain wajib disertakan.',
      });
    }

    await initDatabaseSchema();
    const db = getDbPool();

    const {
      id,
      name = 'Petualang Matematika',
      avatar = '🦊',
      grade = 1,
      stars = 0,
      gems = 0,
      streak = 0,
      bestStreak = 0,
      totalQuestionsAnswered = 0,
      totalCorrect = 0,
      islandProgress = {},
      completedLessons = {},
      topicAccuracy = {},
      badges = [],
      language = 'id',
      lastPlayed = Date.now(),
    } = body;

    const query = `
      INSERT INTO players (
        id, name, avatar, grade, stars, gems, streak, best_streak,
        total_answered, total_correct, island_progress, completed_lessons,
        topic_accuracy, badges, language, last_played_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        avatar = VALUES(avatar),
        grade = VALUES(grade),
        stars = VALUES(stars),
        gems = VALUES(gems),
        streak = VALUES(streak),
        best_streak = VALUES(best_streak),
        total_answered = VALUES(total_answered),
        total_correct = VALUES(total_correct),
        island_progress = VALUES(island_progress),
        completed_lessons = VALUES(completed_lessons),
        topic_accuracy = VALUES(topic_accuracy),
        badges = VALUES(badges),
        language = VALUES(language),
        last_played_at = VALUES(last_played_at);
    `;

    await db.query(query, [
      id,
      name,
      avatar,
      grade,
      stars,
      gems,
      streak,
      bestStreak,
      totalQuestionsAnswered,
      totalCorrect,
      JSON.stringify(islandProgress),
      JSON.stringify(completedLessons),
      JSON.stringify(topicAccuracy),
      JSON.stringify(badges),
      language,
      lastPlayed,
    ]);

    return {
      success: true,
      syncedAt: new Date().toISOString(),
      playerId: id,
    };
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      statusMessage: `Gagal menyimpan ke TiDB Cloud: ${err.message}`,
    });
  }
});
