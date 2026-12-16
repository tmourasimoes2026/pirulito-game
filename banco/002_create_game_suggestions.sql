-- Script SQL: Tabela de Sugestões dos Jogadores (Botão na Tela de Pausa)
-- Sincronizada com external/pirulito/sugestoes.json

CREATE TABLE IF NOT EXISTS game_suggestions (
  id SERIAL PRIMARY KEY,
  player_name VARCHAR(40) NOT NULL,
  subject VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  remote_ip VARCHAR(64) NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

ALTER TABLE game_suggestions
  ADD COLUMN IF NOT EXISTS remote_ip VARCHAR(64) NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_game_suggestions_created
  ON game_suggestions (created_at DESC);
