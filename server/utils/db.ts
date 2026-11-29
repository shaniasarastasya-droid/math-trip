// ============================================
// MathQuest Kids — TiDB Cloud Database Utility
// Powered by mysql2/promise connection pool
// ============================================
import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;
let isSchemaInitialized = false;

/**
 * Get or create MySQL connection pool for TiDB Cloud
 */
export function getDbPool(): mysql.Pool {
  if (!pool) {
    const host = process.env.TIDB_HOST || 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com';
    const port = Number(process.env.TIDB_PORT) || 4000;
    const user = process.env.TIDB_USER || 'frMcFy9mson4Gne.root';
    const password = process.env.TIDB_PASSWORD || 'lvPkXVxY5GkZa2Um';
    const database = process.env.TIDB_DATABASE || 'mathtrip';

    pool = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
      },
    });
  }
  return pool;
}

/**
 * Initialize TiDB database schema if not exists
 */
export async function initDatabaseSchema(): Promise<void> {
  if (isSchemaInitialized) return;

  const db = getDbPool();

  // 1. Players / Progress Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS players (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(100) NOT NULL DEFAULT 'Petualang Matematika',
      avatar VARCHAR(20) DEFAULT '🦊',
      grade INT DEFAULT 1,
      stars INT DEFAULT 0,
      gems INT DEFAULT 0,
      streak INT DEFAULT 0,
      best_streak INT DEFAULT 0,
      total_answered INT DEFAULT 0,
      total_correct INT DEFAULT 0,
      island_progress JSON,
      completed_lessons JSON,
      topic_accuracy JSON,
      badges JSON,
      language VARCHAR(10) DEFAULT 'id',
      last_played_at BIGINT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 2. Activity / Quest Logs Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS quest_logs (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      player_id VARCHAR(64) NOT NULL,
      island_id VARCHAR(64) NOT NULL,
      stage_number INT NOT NULL,
      score INT NOT NULL,
      total_questions INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_player (player_id),
      INDEX idx_island (island_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  isSchemaInitialized = true;
}
