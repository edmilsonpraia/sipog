const db = require('./database');
const bcrypt = require('bcryptjs');

console.log('Seeding database...');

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

// Seed admin user
const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@cgc.ao');
if (!adminExists) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare(
    'INSERT INTO users (nome, email, password_hash, role, departamento_id) VALUES (?, ?, ?, ?, ?)'
  ).run('Administrador', 'admin@cgc.ao', hash, 'admin', 1);
  console.log('Admin user created: admin@cgc.ao / admin123');
}

// Seed sample director
const dirExists = db.prepare('SELECT id FROM users WHERE email = ?').get('director@cgc.ao');
if (!dirExists) {
  const hash = bcrypt.hashSync('director123', 10);
  db.prepare(
    'INSERT INTO users (nome, email, password_hash, role, departamento_id) VALUES (?, ?, ?, ?, ?)'
  ).run('Director de Planeamento', 'director@cgc.ao', hash, 'director', 2);
  console.log('Director user created: director@cgc.ao / director123');
}

// Seed sample colaborador
const colabExists = db.prepare('SELECT id FROM users WHERE email = ?').get('colab@cgc.ao');
if (!colabExists) {
  const hash = bcrypt.hashSync('colab123', 10);
  db.prepare(
    'INSERT INTO users (nome, email, password_hash, role, departamento_id) VALUES (?, ?, ?, ?, ?)'
  ).run('Colaborador Finanças', 'colab@cgc.ao', hash, 'colaborador', 3);
  console.log('Colaborador user created: colab@cgc.ao / colab123');
}

// Seed sample fornecedores
const fornecedores = [
  { nome: 'TechSupply Lda', direccao: 'DTI', servico_produto: 'Equipamento Informático', telefone: '+244 923 000 001', email: 'info@techsupply.ao' },
  { nome: 'CleanPro SA', direccao: 'DOP', servico_produto: 'Serviços de Limpeza', telefone: '+244 923 000 002', email: 'geral@cleanpro.ao' },
  { nome: 'SafeGuard Lda', direccao: 'QHSE', servico_produto: 'EPIs e Segurança', telefone: '+244 923 000 003', email: 'vendas@safeguard.ao' },
];

const insertForn = db.prepare(
  'INSERT OR IGNORE INTO fornecedores (nome, direccao, servico_produto, telefone, email) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM fornecedores WHERE nome = ?)'
);

for (const f of fornecedores) {
  insertForn.run(f.nome, f.direccao, f.servico_produto, f.telefone, f.email, f.nome);
}

console.log('Database seeded successfully!');
process.exit(0);
