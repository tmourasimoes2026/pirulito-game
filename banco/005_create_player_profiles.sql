-- Script SQL: Perfil de Jogadores com Data de Aniversário (Dia, Mês e Ano)

CREATE TABLE IF NOT EXISTS player_profiles (
  player_name VARCHAR(40) PRIMARY KEY,
  birth_day SMALLINT NOT NULL CHECK (birth_day BETWEEN 1 AND 31),
  birth_month SMALLINT NOT NULL CHECK (birth_month BETWEEN 1 AND 12),
  birth_year SMALLINT NOT NULL CHECK (birth_year BETWEEN 1920 AND 2026),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_player_profiles_name_lower
  ON player_profiles (LOWER(TRIM(player_name)));
