PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS chamados (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 titulo TEXT NOT NULL,
 descricao TEXT NOT NULL,
 local TEXT NOT NULL,
 categoria TEXT NOT NULL CHECK(categoria IN ('TI','Infraestrutura','Materiais','Outros')),
 impacto TEXT NOT NULL CHECK(impacto IN ('Baixo','Moderado','Crítico')),
 prioridade TEXT NOT NULL CHECK(prioridade IN ('Baixa','Média','Alta')),
 responsavel TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'Aberto' CHECK(status IN ('Aberto','Em andamento','Concluído')),
 criado_em TEXT NOT NULL,
 prazo_em TEXT NOT NULL,
 atualizado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS historico (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 chamado_id INTEGER NOT NULL REFERENCES chamados(id),
 evento TEXT NOT NULL,
 status_anterior TEXT,
 status_novo TEXT NOT NULL,
 criado_em TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_historico_chamado ON historico(chamado_id,id);
