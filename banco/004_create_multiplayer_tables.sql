-- Script SQL: Tabelas do Multiplayer Cooperativo (Chat e Histórico de Partidas)

CREATE TABLE IF NOT EXISTS mp_chat_messages (
  id SERIAL PRIMARY KEY,
  room_code VARCHAR(16) NOT NULL DEFAULT 'GLOBAL',
  sender_name VARCHAR(40) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mp_chat_room_created
  ON mp_chat_messages (room_code, created_at DESC);

CREATE TABLE IF NOT EXISTS mp_match_history (
  id SERIAL PRIMARY KEY,
  room_code VARCHAR(16) NOT NULL,
  players_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  stage_reached INTEGER NOT NULL DEFAULT 1,
  total_score INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mp_match_finished
  ON mp_match_history (finished_at DESC);
