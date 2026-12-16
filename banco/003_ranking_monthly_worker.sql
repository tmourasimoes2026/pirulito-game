-- Script SQL: Ranking Mensal + Acumulado + Worker de Virada de Mês

ALTER TABLE ranking
  ADD COLUMN IF NOT EXISTS year_month CHAR(7);

UPDATE ranking
SET year_month = to_char(created_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM')
WHERE year_month IS NULL OR TRIM(year_month) = '';

ALTER TABLE ranking
  ALTER COLUMN year_month SET DEFAULT to_char(NOW() AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM');

CREATE INDEX IF NOT EXISTS idx_ranking_year_month
  ON ranking (year_month, score DESC, created_at ASC);

DELETE FROM ranking a
USING ranking b
WHERE LOWER(TRIM(a.player_name)) = LOWER(TRIM(b.player_name))
  AND a.year_month = b.year_month
  AND (a.score < b.score OR (a.score = b.score AND a.id > b.id));

DROP INDEX IF EXISTS idx_ranking_player_unique;

CREATE UNIQUE INDEX IF NOT EXISTS idx_ranking_player_month_unique
  ON ranking (LOWER(TRIM(player_name)), year_month);

CREATE TABLE IF NOT EXISTS ranking_month_cycles (
  year_month CHAR(7) PRIMARY KEY,
  previous_month CHAR(7),
  archived_players INTEGER NOT NULL DEFAULT 0,
  is_rollover BOOLEAN NOT NULL DEFAULT FALSE,
  notice_message TEXT NOT NULL DEFAULT '',
  rolled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);
