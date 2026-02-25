const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

// On Vercel, use /tmp (ephemeral). Locally, use project directory.
const isVercel = process.env.VERCEL === '1';
const dbPath = isVercel ? '/tmp/sipog.db' : path.join(__dirname, '..', '..', 'sipog.db');

const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS departamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    sigla TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'director', 'colaborador')),
    departamento_id INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (departamento_id) REFERENCES departamentos(id)
  );

  CREATE TABLE IF NOT EXISTS orcamento (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    id_acao_projecto TEXT,
    centro_custo TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('Operacional', 'Projecto')),
    categoria TEXT,
    descricao TEXT,
    jan REAL DEFAULT 0,
    fev REAL DEFAULT 0,
    mar REAL DEFAULT 0,
    abr REAL DEFAULT 0,
    mai REAL DEFAULT 0,
    jun REAL DEFAULT 0,
    jul REAL DEFAULT 0,
    ago REAL DEFAULT 0,
    set_ REAL DEFAULT 0,
    out_ REAL DEFAULT 0,
    nov REAL DEFAULT 0,
    dez REAL DEFAULT 0,
    total_anual REAL DEFAULT 0,
    ano INTEGER DEFAULT (CAST(strftime('%Y', 'now') AS INTEGER)),
    created_by INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS plano_accao (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    id_acao TEXT,
    objectivo_estrategico TEXT NOT NULL,
    accao TEXT NOT NULL,
    departamento_id INTEGER,
    responsavel TEXT,
    data_inicio TEXT,
    data_fim TEXT,
    indicador TEXT,
    meta TEXT,
    orcamento_id INTEGER,
    estado_percentagem REAL DEFAULT 0,
    observacoes TEXT,
    created_by INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (departamento_id) REFERENCES departamentos(id),
    FOREIGN KEY (orcamento_id) REFERENCES orcamento(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS projectos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    gestor TEXT,
    data_inicio TEXT,
    data_fim TEXT,
    orcamento_id INTEGER,
    orcamento_total REAL DEFAULT 0,
    custo_real REAL DEFAULT 0,
    progresso REAL DEFAULT 0,
    estado TEXT DEFAULT 'Planeado' CHECK(estado IN ('Planeado', 'Em Execução', 'Concluído', 'Suspenso')),
    created_by INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (orcamento_id) REFERENCES orcamento(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS fornecedores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    direccao TEXT,
    servico_produto TEXT,
    telefone TEXT,
    email TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS avaliacoes_fornecedor (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fornecedor_id INTEGER NOT NULL,
    avaliador_id INTEGER NOT NULL,
    area_avaliadora TEXT,
    valor_produto INTEGER CHECK(valor_produto BETWEEN 1 AND 5),
    caracteristicas INTEGER CHECK(caracteristicas BETWEEN 1 AND 5),
    comunicacao INTEGER CHECK(comunicacao BETWEEN 1 AND 5),
    cumprimento_prazos INTEGER CHECK(cumprimento_prazos BETWEEN 1 AND 5),
    capacidade_tecnica INTEGER CHECK(capacidade_tecnica BETWEEN 1 AND 5),
    melhoria_continua INTEGER CHECK(melhoria_continua BETWEEN 1 AND 5),
    media REAL,
    classificacao TEXT,
    observacoes TEXT,
    data_avaliacao TEXT DEFAULT (date('now')),
    FOREIGN KEY (fornecedor_id) REFERENCES fornecedores(id),
    FOREIGN KEY (avaliador_id) REFERENCES users(id)
  );
`);

// Auto-seed: if no users exist, seed the database
const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get();
if (userCount.c === 0) {
  // Seed departamentos
  const departamentos = [
    { nome: 'Administração', sigla: 'ADM' },
    { nome: 'Planeamento e Orçamento', sigla: 'DPO' },
    { nome: 'Finanças', sigla: 'DFI' },
    { nome: 'Recursos Humanos', sigla: 'DRH' },
    { nome: 'QHSE', sigla: 'QHSE' },
    { nome: 'Operações', sigla: 'DOP' },
    { nome: 'Comercial', sigla: 'DCO' },
    { nome: 'Logística', sigla: 'DLO' },
    { nome: 'Tecnologias de Informação', sigla: 'DTI' },
  ];

  const insertDept = db.prepare(
    'INSERT OR IGNORE INTO departamentos (nome, sigla) VALUES (?, ?)'
  );
  for (const d of departamentos) {
    insertDept.run(d.nome, d.sigla);
  }

  // Seed users
  const users = [
    { nome: 'Administrador', email: 'admin@cgc.ao', password: 'admin123', role: 'admin', dept: 1 },
    { nome: 'Director de Planeamento', email: 'director@cgc.ao', password: 'director123', role: 'director', dept: 2 },
    { nome: 'Colaborador Finanças', email: 'colab@cgc.ao', password: 'colab123', role: 'colaborador', dept: 3 },
  ];

  const insertUser = db.prepare(
    'INSERT INTO users (nome, email, password_hash, role, departamento_id) VALUES (?, ?, ?, ?, ?)'
  );
  for (const u of users) {
    insertUser.run(u.nome, u.email, bcrypt.hashSync(u.password, 10), u.role, u.dept);
  }

  // Seed fornecedores
  const fornecedores = [
    { nome: 'TechSupply Lda', direccao: 'DTI', servico_produto: 'Equipamento Informático', telefone: '+244 923 000 001', email: 'info@techsupply.ao' },
    { nome: 'CleanPro SA', direccao: 'DOP', servico_produto: 'Serviços de Limpeza', telefone: '+244 923 000 002', email: 'geral@cleanpro.ao' },
    { nome: 'SafeGuard Lda', direccao: 'QHSE', servico_produto: 'EPIs e Segurança', telefone: '+244 923 000 003', email: 'vendas@safeguard.ao' },
  ];

  const insertForn = db.prepare(
    'INSERT INTO fornecedores (nome, direccao, servico_produto, telefone, email) VALUES (?, ?, ?, ?, ?)'
  );
  for (const f of fornecedores) {
    insertForn.run(f.nome, f.direccao, f.servico_produto, f.telefone, f.email);
  }

  console.log('Database auto-seeded successfully');
}

module.exports = db;
