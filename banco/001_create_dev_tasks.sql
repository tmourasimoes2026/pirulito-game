-- Script SQL: Tabela de Tarefas Dev (Tela Ctrl + Shift + 5)
-- Sincronizada com external/pirulito/tarefas.json para os itens selecionados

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

ALTER TABLE dev_tasks
  ADD COLUMN IF NOT EXISTS remote_ip VARCHAR(64) NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_dev_tasks_selected
  ON dev_tasks (selected, created_at DESC);
