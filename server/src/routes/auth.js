const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { authenticateToken, authorizeRoles, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email e password são obrigatórios' });
  }

  const user = db.prepare(`
    SELECT u.*, d.nome as departamento_nome, d.sigla as departamento_sigla
    FROM users u
    LEFT JOIN departamentos d ON u.departamento_id = d.id
    WHERE u.email = ?
  `).get(email);

  if (!user) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }

  if (!bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }

  const token = jwt.sign(
    {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role,
      departamento_id: user.departamento_id,
      departamento_nome: user.departamento_nome,
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role,
      departamento_id: user.departamento_id,
      departamento_nome: user.departamento_nome,
      departamento_sigla: user.departamento_sigla,
    },
  });
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  const user = db.prepare(`
    SELECT u.id, u.nome, u.email, u.role, u.departamento_id, d.nome as departamento_nome, d.sigla as departamento_sigla
    FROM users u
    LEFT JOIN departamentos d ON u.departamento_id = d.id
    WHERE u.id = ?
  `).get(req.user.id);

  if (!user) return res.status(404).json({ error: 'Utilizador não encontrado' });
  res.json(user);
});

// GET /api/auth/users - Admin only
router.get('/users', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const users = db.prepare(`
    SELECT u.id, u.nome, u.email, u.role, u.departamento_id, d.nome as departamento_nome, u.created_at
    FROM users u
    LEFT JOIN departamentos d ON u.departamento_id = d.id
    ORDER BY u.created_at DESC
  `).all();
  res.json(users);
});

// POST /api/auth/users - Admin only
router.post('/users', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { nome, email, password, role, departamento_id } = req.body;

  if (!nome || !email || !password || !role) {
    return res.status(400).json({ error: 'Campos obrigatórios em falta' });
  }

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) {
    return res.status(409).json({ error: 'Email já registado' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare(
    'INSERT INTO users (nome, email, password_hash, role, departamento_id) VALUES (?, ?, ?, ?, ?)'
  ).run(nome, email, hash, role, departamento_id || null);

  res.status(201).json({ id: result.lastInsertRowid, nome, email, role });
});

// GET /api/auth/departamentos
router.get('/departamentos', authenticateToken, (req, res) => {
  const deps = db.prepare('SELECT * FROM departamentos ORDER BY nome').all();
  res.json(deps);
});

module.exports = router;
