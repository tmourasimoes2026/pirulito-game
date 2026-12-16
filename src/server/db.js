import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export function getCurrentYearMonthBr(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit'
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value || String(date.getFullYear());
  const month = parts.find((p) => p.type === 'month')?.value || String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatYearMonthLabel(ym) {
  if (!ym || typeof ym !== 'string' || !/^\d{4}-\d{2}$/.test(ym)) return ym || '';
  const [y, m] = ym.split('-');
  return `${m}/${y}`;
}

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ranking (
      id SERIAL PRIMARY KEY,
      player_name VARCHAR(40) NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      capybara_coins INTEGER NOT NULL DEFAULT 0,
      thief_coins INTEGER NOT NULL DEFAULT 0,
      trash_collected INTEGER NOT NULL DEFAULT 0,
      phase_reached INTEGER NOT NULL DEFAULT 1,
      year_month CHAR(7),
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE ranking
    ADD COLUMN IF NOT EXISTS year_month CHAR(7);
  `);

  await pool.query(`
    UPDATE ranking
    SET year_month = to_char(created_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM')
    WHERE year_month IS NULL OR TRIM(year_month) = '';
  `);

  await pool.query(`
    ALTER TABLE ranking
    ALTER COLUMN year_month SET DEFAULT to_char(NOW() AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM');
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_ranking_score
    ON ranking (score DESC, created_at ASC);
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_ranking_year_month
    ON ranking (year_month, score DESC, created_at ASC);
  `);

  // Garante 1 linha por jogador por mês (mantendo sempre a maior pontuação daquele mês)
  await pool.query(`
    DELETE FROM ranking a
    USING ranking b
    WHERE LOWER(TRIM(a.player_name)) = LOWER(TRIM(b.player_name))
      AND a.year_month = b.year_month
      AND (a.score < b.score OR (a.score = b.score AND a.id > b.id));
  `);

  await pool.query(`
    DROP INDEX IF EXISTS idx_ranking_player_unique;
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_ranking_player_month_unique
    ON ranking (LOWER(TRIM(player_name)), year_month);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ranking_month_cycles (
      year_month CHAR(7) PRIMARY KEY,
      previous_month CHAR(7),
      archived_players INTEGER NOT NULL DEFAULT 0,
      is_rollover BOOLEAN NOT NULL DEFAULT FALSE,
      notice_message TEXT NOT NULL DEFAULT '',
      rolled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS dev_tasks (
      id SERIAL PRIMARY KEY,
      subject VARCHAR(160) NOT NULL,
      category VARCHAR(20) NOT NULL CHECK (category IN ('Nova', 'Inovação', 'Bug')),
      description TEXT NOT NULL,
      selected BOOLEAN NOT NULL DEFAULT FALSE,
      remote_ip VARCHAR(64) NOT NULL DEFAULT '',
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE dev_tasks
    ADD COLUMN IF NOT EXISTS remote_ip VARCHAR(64) NOT NULL DEFAULT '';
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_dev_tasks_selected
    ON dev_tasks (selected, created_at DESC);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS game_suggestions (
      id SERIAL PRIMARY KEY,
      player_name VARCHAR(40) NOT NULL,
      subject VARCHAR(160) NOT NULL,
      description TEXT NOT NULL,
      remote_ip VARCHAR(64) NOT NULL DEFAULT '',
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE game_suggestions
    ADD COLUMN IF NOT EXISTS remote_ip VARCHAR(64) NOT NULL DEFAULT '';
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_game_suggestions_created
    ON game_suggestions (created_at DESC);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS mp_chat_messages (
      id SERIAL PRIMARY KEY,
      room_code VARCHAR(16) NOT NULL DEFAULT 'GLOBAL',
      sender_name VARCHAR(40) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_mp_chat_room_created
    ON mp_chat_messages (room_code, created_at DESC);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS mp_match_history (
      id SERIAL PRIMARY KEY,
      room_code VARCHAR(16) NOT NULL,
      players_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      stage_reached INTEGER NOT NULL DEFAULT 1,
      total_score INTEGER NOT NULL DEFAULT 0,
      started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
      finished_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_mp_match_finished
    ON mp_match_history (finished_at DESC);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS player_profiles (
      player_name VARCHAR(40) PRIMARY KEY,
      birth_day SMALLINT NOT NULL CHECK (birth_day BETWEEN 1 AND 31),
      birth_month SMALLINT NOT NULL CHECK (birth_month BETWEEN 1 AND 12),
      birth_year SMALLINT NOT NULL CHECK (birth_year BETWEEN 1920 AND 2026),
      updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_player_profiles_name_lower
    ON player_profiles (LOWER(TRIM(player_name)));
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS game_saves (
      player_name VARCHAR(40) PRIMARY KEY,
      stage_number INTEGER NOT NULL DEFAULT 1,
      score INTEGER NOT NULL DEFAULT 0,
      lives INTEGER NOT NULL DEFAULT 20,
      capybara_coins INTEGER NOT NULL DEFAULT 0,
      thief_coins INTEGER NOT NULL DEFAULT 0,
      trash_collected INTEGER NOT NULL DEFAULT 0,
      day_time REAL NOT NULL DEFAULT 0.08,
      player_x REAL NOT NULL DEFAULT 140,
      collected_houses JSONB NOT NULL DEFAULT '[]'::jsonb,
      difficulty VARCHAR(20) NOT NULL DEFAULT 'medium',
      stage_enemy_score INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE game_saves
    ADD COLUMN IF NOT EXISTS difficulty VARCHAR(20) NOT NULL DEFAULT 'medium';
  `);

  await pool.query(`
    ALTER TABLE game_saves
    ADD COLUMN IF NOT EXISTS stage_enemy_score INTEGER NOT NULL DEFAULT 0;
  `);
}

export async function checkDbHealth() {
  await pool.query('SELECT 1');
}

export async function getTopRanking(limit = 20, yearMonth = null) {
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const targetMonth = yearMonth && /^\d{4}-\d{2}$/.test(yearMonth) ? yearMonth : getCurrentYearMonthBr();
  const result = await pool.query(
    `
    WITH totals AS (
      SELECT
        LOWER(TRIM(player_name)) AS norm_name,
        COALESCE(SUM(score), 0)::int AS accumulated_score
      FROM ranking
      GROUP BY LOWER(TRIM(player_name))
    )
    SELECT
      r.id,
      TRIM(r.player_name) AS player_name,
      r.score,
      r.capybara_coins,
      r.thief_coins,
      r.trash_collected,
      r.phase_reached,
      r.year_month,
      r.created_at,
      COALESCE(t.accumulated_score, r.score)::int AS accumulated_score
    FROM ranking r
    LEFT JOIN totals t ON t.norm_name = LOWER(TRIM(r.player_name))
    WHERE r.year_month = $1
    ORDER BY r.score DESC, r.created_at ASC
    LIMIT $2
    `,
    [targetMonth, safeLimit]
  );
  return result.rows;
}

export async function getAccumulatedRanking(limit = 20) {
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const result = await pool.query(
    `
    SELECT
      MIN(id)::int AS id,
      MAX(TRIM(player_name)) AS player_name,
      COALESCE(SUM(score), 0)::int AS score,
      COALESCE(SUM(score), 0)::int AS accumulated_score,
      COALESCE(SUM(capybara_coins), 0)::int AS capybara_coins,
      COALESCE(SUM(thief_coins), 0)::int AS thief_coins,
      COALESCE(SUM(trash_collected), 0)::int AS trash_collected,
      COALESCE(MAX(phase_reached), 1)::int AS phase_reached,
      COUNT(DISTINCT year_month)::int AS months_played,
      MAX(created_at) AS created_at
    FROM ranking
    GROUP BY LOWER(TRIM(player_name))
    ORDER BY SUM(score) DESC, MIN(created_at) ASC
    LIMIT $1
    `,
    [safeLimit]
  );
  return result.rows;
}

export async function getAvailableRankingMonths() {
  const current = getCurrentYearMonthBr();
  const result = await pool.query(
    `
    SELECT DISTINCT year_month
    FROM (
      SELECT year_month FROM ranking WHERE year_month IS NOT NULL
      UNION
      SELECT year_month FROM ranking_month_cycles
    ) m
    ORDER BY year_month DESC
    `
  );
  const months = result.rows.map((r) => String(r.year_month).trim()).filter(Boolean);
  if (!months.includes(current)) {
    months.unshift(current);
  }
  return months;
}

export async function getPlayerMonthlyHistory(playerName) {
  const result = await pool.query(
    `
    SELECT
      year_month,
      TRIM(player_name) AS player_name,
      score,
      capybara_coins,
      thief_coins,
      trash_collected,
      phase_reached,
      created_at
    FROM ranking
    WHERE LOWER(TRIM(player_name)) = LOWER(TRIM($1))
    ORDER BY year_month ASC
    `,
    [playerName]
  );
  return result.rows;
}

export async function ensureCurrentMonthCycle() {
  const currentMonth = getCurrentYearMonthBr();
  const existing = await pool.query(
    `SELECT year_month, previous_month, archived_players, is_rollover, notice_message, rolled_at
     FROM ranking_month_cycles WHERE year_month = $1`,
    [currentMonth]
  );
  if (existing.rows[0]) {
    return { ...existing.rows[0], createdNow: false };
  }

  const prevRes = await pool.query(
    `
    SELECT year_month
    FROM (
      SELECT year_month FROM ranking WHERE year_month < $1
      UNION
      SELECT year_month FROM ranking_month_cycles WHERE year_month < $1
    ) p
    ORDER BY year_month DESC
    LIMIT 1
    `,
    [currentMonth]
  );
  const previousMonth = prevRes.rows[0]?.year_month ? String(prevRes.rows[0].year_month).trim() : null;
  let archivedPlayers = 0;
  if (previousMonth) {
    const cntRes = await pool.query(
      'SELECT COUNT(*)::int AS total FROM ranking WHERE year_month = $1',
      [previousMonth]
    );
    archivedPlayers = cntRes.rows[0]?.total || 0;
  }

  const isRollover = Boolean(previousMonth);
  const labelCur = formatYearMonthLabel(currentMonth);
  const labelPrev = previousMonth ? formatYearMonthLabel(previousMonth) : '';
  const noticeMessage = isRollover
    ? `🗓️ Virou o mês! Os pontos do ranking mensal foram zerados para iniciar ${labelCur}. O histórico de ${labelPrev} continua salvo em "Por Mês" e "Acumulado"!`
    : `🗓️ Temporada ${labelCur} iniciada! Os pontos do mês ficam salvos no histórico e no ranking acumulado.`;

  const inserted = await pool.query(
    `
    INSERT INTO ranking_month_cycles (year_month, previous_month, archived_players, is_rollover, notice_message, rolled_at)
    VALUES ($1, $2, $3, $4, $5, NOW())
    ON CONFLICT (year_month) DO NOTHING
    RETURNING year_month, previous_month, archived_players, is_rollover, notice_message, rolled_at
    `,
    [currentMonth, previousMonth, archivedPlayers, isRollover, noticeMessage]
  );
  const row = inserted.rows[0] || (await pool.query(
    `SELECT year_month, previous_month, archived_players, is_rollover, notice_message, rolled_at
     FROM ranking_month_cycles WHERE year_month = $1`,
    [currentMonth]
  )).rows[0];
  return { ...row, createdNow: Boolean(inserted.rows[0]) };
}

export async function getCurrentRankingCycle() {
  return ensureCurrentMonthCycle();
}

export async function insertRankingEntry({
  playerName,
  score,
  capybaraCoins,
  thiefCoins,
  trashCollected,
  phaseReached
}) {
  const currentMonth = getCurrentYearMonthBr();
  const existingRes = await pool.query(
    `
    SELECT
      id,
      player_name,
      score,
      capybara_coins,
      thief_coins,
      trash_collected,
      phase_reached,
      year_month,
      created_at
    FROM ranking
    WHERE LOWER(TRIM(player_name)) = LOWER(TRIM($1))
      AND year_month = $2
    ORDER BY score DESC, id ASC
    LIMIT 1
    `,
    [playerName, currentMonth]
  );

  const existing = existingRes.rows[0];
  if (existing) {
    if (score > existing.score) {
      const updated = await pool.query(
        `
        UPDATE ranking
        SET
          player_name = $2,
          score = $3,
          capybara_coins = $4,
          thief_coins = $5,
          trash_collected = $6,
          phase_reached = $7,
          created_at = NOW()
        WHERE id = $1
        RETURNING
          id,
          player_name,
          score,
          capybara_coins,
          thief_coins,
          trash_collected,
          phase_reached,
          year_month,
          created_at
        `,
        [existing.id, playerName, score, capybaraCoins, thiefCoins, trashCollected, phaseReached]
      );
      return { ...updated.rows[0], isNewRecord: true };
    }
    return { ...existing, isNewRecord: false };
  }

  const result = await pool.query(
    `
    INSERT INTO ranking (
      player_name,
      score,
      capybara_coins,
      thief_coins,
      trash_collected,
      phase_reached,
      year_month
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING
      id,
      player_name,
      score,
      capybara_coins,
      thief_coins,
      trash_collected,
      phase_reached,
      year_month,
      created_at
    `,
    [playerName, score, capybaraCoins, thiefCoins, trashCollected, phaseReached, currentMonth]
  );
  return { ...result.rows[0], isNewRecord: true };
}

export async function getGameSave(playerName) {
  const result = await pool.query(
    `
    SELECT
      player_name,
      stage_number,
      score,
      lives,
      capybara_coins,
      thief_coins,
      trash_collected,
      day_time,
      player_x,
      collected_houses,
      difficulty,
      stage_enemy_score,
      updated_at
    FROM game_saves
    WHERE LOWER(player_name) = LOWER($1)
    LIMIT 1
    `,
    [playerName]
  );
  return result.rows[0] || null;
}

export async function upsertGameSave({
  playerName,
  stageNumber,
  score,
  lives,
  capybaraCoins,
  thiefCoins,
  trashCollected,
  dayTime,
  playerX,
  collectedHouses,
  difficulty = 'medium',
  stageEnemyScore = 0
}) {
  const result = await pool.query(
    `
    INSERT INTO game_saves (
      player_name,
      stage_number,
      score,
      lives,
      capybara_coins,
      thief_coins,
      trash_collected,
      day_time,
      player_x,
      collected_houses,
      difficulty,
      stage_enemy_score,
      updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, NOW())
    ON CONFLICT (player_name) DO UPDATE SET
      stage_number = EXCLUDED.stage_number,
      score = EXCLUDED.score,
      lives = EXCLUDED.lives,
      capybara_coins = EXCLUDED.capybara_coins,
      thief_coins = EXCLUDED.thief_coins,
      trash_collected = EXCLUDED.trash_collected,
      day_time = EXCLUDED.day_time,
      player_x = EXCLUDED.player_x,
      collected_houses = EXCLUDED.collected_houses,
      difficulty = EXCLUDED.difficulty,
      stage_enemy_score = EXCLUDED.stage_enemy_score,
      updated_at = NOW()
    RETURNING
      player_name,
      stage_number,
      score,
      lives,
      capybara_coins,
      thief_coins,
      trash_collected,
      day_time,
      player_x,
      collected_houses,
      difficulty,
      stage_enemy_score,
      updated_at
    `,
    [
      playerName,
      stageNumber,
      score,
      lives,
      capybaraCoins,
      thiefCoins,
      trashCollected,
      dayTime,
      playerX,
      JSON.stringify(collectedHouses),
      difficulty,
      stageEnemyScore
    ]
  );
  return result.rows[0];
}

export async function deleteGameSave(playerName) {
  await pool.query('DELETE FROM game_saves WHERE LOWER(player_name) = LOWER($1)', [playerName]);
}

export async function listDevTasks() {
  const result = await pool.query(
    `
    SELECT id, subject, category, description, selected, remote_ip, created_at, updated_at
    FROM dev_tasks
    ORDER BY created_at DESC, id DESC
    `
  );
  return result.rows;
}

export async function getSelectedDevTasks() {
  const result = await pool.query(
    `
    SELECT id, subject, category, description, selected, remote_ip, created_at, updated_at
    FROM dev_tasks
    WHERE selected = TRUE
    ORDER BY created_at ASC, id ASC
    `
  );
  return result.rows;
}

export async function createDevTask({ subject, category, description, remoteIp = '' }) {
  const result = await pool.query(
    `
    INSERT INTO dev_tasks (subject, category, description, remote_ip)
    VALUES ($1, $2, $3, $4)
    RETURNING id, subject, category, description, selected, remote_ip, created_at, updated_at
    `,
    [subject, category, description, remoteIp]
  );
  return result.rows[0];
}

export async function updateDevTask(id, { subject, category, description }) {
  const result = await pool.query(
    `
    UPDATE dev_tasks
    SET subject = $2, category = $3, description = $4, updated_at = NOW()
    WHERE id = $1
    RETURNING id, subject, category, description, selected, remote_ip, created_at, updated_at
    `,
    [id, subject, category, description]
  );
  return result.rows[0] || null;
}

export async function deleteDevTask(id) {
  const result = await pool.query('DELETE FROM dev_tasks WHERE id = $1 RETURNING id', [id]);
  return Boolean(result.rows[0]);
}

export async function setDevTaskSelected(id, selected) {
  const result = await pool.query(
    `
    UPDATE dev_tasks
    SET selected = $2, updated_at = NOW()
    WHERE id = $1
    RETURNING id, subject, category, description, selected, remote_ip, created_at, updated_at
    `,
    [id, Boolean(selected)]
  );
  return result.rows[0] || null;
}

export async function setAllDevTasksSelected(selected) {
  await pool.query('UPDATE dev_tasks SET selected = $1, updated_at = NOW()', [Boolean(selected)]);
  return listDevTasks();
}

export async function listGameSuggestions() {
  const result = await pool.query(
    `
    SELECT id, player_name, subject, description, remote_ip, created_at
    FROM game_suggestions
    ORDER BY created_at DESC, id DESC
    `
  );
  return result.rows;
}

export async function createGameSuggestion({ playerName, subject, description, remoteIp = '' }) {
  const result = await pool.query(
    `
    INSERT INTO game_suggestions (player_name, subject, description, remote_ip)
    VALUES ($1, $2, $3, $4)
    RETURNING id, player_name, subject, description, remote_ip, created_at
    `,
    [playerName, subject, description, remoteIp]
  );
  return result.rows[0];
}

export async function saveMpChatMessage({ roomCode = 'GLOBAL', senderName, message }) {
  const result = await pool.query(
    `
    INSERT INTO mp_chat_messages (room_code, sender_name, message)
    VALUES ($1, $2, $3)
    RETURNING id, room_code, sender_name, message, created_at
    `,
    [roomCode, senderName, message]
  );
  return result.rows[0];
}

export async function listMpChatMessages(roomCode = 'GLOBAL', limit = 40) {
  const safeLimit = Math.min(Math.max(Number(limit) || 40, 1), 100);
  const result = await pool.query(
    `
    SELECT id, room_code, sender_name, message, created_at
    FROM (
      SELECT id, room_code, sender_name, message, created_at
      FROM mp_chat_messages
      WHERE room_code = $1
      ORDER BY created_at DESC, id DESC
      LIMIT $2
    ) recent
    ORDER BY created_at ASC, id ASC
    `,
    [roomCode, safeLimit]
  );
  return result.rows;
}

export async function deleteMpChatMessagesBySender(senderName) {
  const clean = String(senderName || '').trim();
  if (!clean) return 0;
  const result = await pool.query(
    `DELETE FROM mp_chat_messages WHERE LOWER(sender_name) = LOWER($1)`,
    [clean]
  );
  return result.rowCount || 0;
}

export async function pruneOfflineMpChatMessages(onlineNames = []) {
  const normalized = Array.from(
    new Set(
      (Array.isArray(onlineNames) ? onlineNames : [])
        .map((n) => String(n || '').trim().toLowerCase())
        .filter(Boolean)
    )
  );
  if (normalized.length === 0) {
    const result = await pool.query(`DELETE FROM mp_chat_messages`);
    return result.rowCount || 0;
  }
  const result = await pool.query(
    `DELETE FROM mp_chat_messages WHERE LOWER(sender_name) <> ALL($1::text[])`,
    [normalized]
  );
  return result.rowCount || 0;
}

export async function insertMpMatchHistory({ roomCode, players, stageReached, totalScore, startedAt }) {
  const result = await pool.query(
    `
    INSERT INTO mp_match_history (room_code, players_json, stage_reached, total_score, started_at, finished_at)
    VALUES ($1, $2::jsonb, $3, $4, $5, NOW())
    RETURNING id, room_code, players_json, stage_reached, total_score, started_at, finished_at
    `,
    [roomCode, JSON.stringify(players || []), stageReached || 1, totalScore || 0, startedAt || new Date().toISOString()]
  );
  return result.rows[0];
}

export async function getPlayerProfile(playerName) {
  const result = await pool.query(
    `
    SELECT player_name, birth_day, birth_month, birth_year, updated_at
    FROM player_profiles
    WHERE LOWER(TRIM(player_name)) = LOWER(TRIM($1))
    LIMIT 1
    `,
    [playerName]
  );
  return result.rows[0] || null;
}

export async function upsertPlayerProfile({ playerName, birthDay, birthMonth, birthYear }) {
  const existing = await getPlayerProfile(playerName);
  if (existing) {
    const updated = await pool.query(
      `
      UPDATE player_profiles
      SET player_name = $2, birth_day = $3, birth_month = $4, birth_year = $5, updated_at = NOW()
      WHERE LOWER(TRIM(player_name)) = LOWER(TRIM($1))
      RETURNING player_name, birth_day, birth_month, birth_year, updated_at
      `,
      [existing.player_name, playerName, birthDay, birthMonth, birthYear]
    );
    return updated.rows[0];
  }
  const inserted = await pool.query(
    `
    INSERT INTO player_profiles (player_name, birth_day, birth_month, birth_year, updated_at)
    VALUES ($1, $2, $3, $4, NOW())
    RETURNING player_name, birth_day, birth_month, birth_year, updated_at
    `,
    [playerName, birthDay, birthMonth, birthYear]
  );
  return inserted.rows[0];
}
