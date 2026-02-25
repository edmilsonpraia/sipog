const express = require('express');
const db = require('../db/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/orcamento
router.get('/', authenticateToken, (req, res) => {
  const { ano, tipo, centro_custo } = req.query;
  let sql = 'SELECT * FROM orcamento WHERE 1=1';
  const params = [];

  if (ano) { sql += ' AND ano = ?'; params.push(ano); }
  if (tipo) { sql += ' AND tipo = ?'; params.push(tipo); }
  if (centro_custo) { sql += ' AND centro_custo LIKE ?'; params.push(`%${centro_custo}%`); }

  sql += ' ORDER BY id DESC';
  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

// GET /api/orcamento/:id
router.get('/:id', authenticateToken, (req, res) => {
  const row = db.prepare('SELECT * FROM orcamento WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Orçamento não encontrado' });
  res.json(row);
});

// POST /api/orcamento
router.post('/', authenticateToken, authorizeRoles('admin', 'director'), (req, res) => {
  const {
    id_acao_projecto, centro_custo, tipo, categoria, descricao,
    jan, fev, mar, abr, mai, jun, jul, ago, set_, out_, nov, dez, ano
  } = req.body;

  if (!centro_custo || !tipo) {
    return res.status(400).json({ error: 'Centro de custo e tipo são obrigatórios' });
  }

  const months = [jan, fev, mar, abr, mai, jun, jul, ago, set_, out_, nov, dez].map(v => Number(v) || 0);
  const total_anual = months.reduce((sum, v) => sum + v, 0);

  const result = db.prepare(`
    INSERT INTO orcamento (id_acao_projecto, centro_custo, tipo, categoria, descricao,
      jan, fev, mar, abr, mai, jun, jul, ago, set_, out_, nov, dez, total_anual, ano, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id_acao_projecto || null, centro_custo, tipo, categoria || null, descricao || null,
    ...months, total_anual, ano || new Date().getFullYear(), req.user.id
  );

  res.status(201).json({ id: result.lastInsertRowid, total_anual });
});

// PUT /api/orcamento/:id
router.put('/:id', authenticateToken, authorizeRoles('admin', 'director'), (req, res) => {
  const {
    id_acao_projecto, centro_custo, tipo, categoria, descricao,
    jan, fev, mar, abr, mai, jun, jul, ago, set_, out_, nov, dez, ano
  } = req.body;

  const months = [jan, fev, mar, abr, mai, jun, jul, ago, set_, out_, nov, dez].map(v => Number(v) || 0);
  const total_anual = months.reduce((sum, v) => sum + v, 0);

  const result = db.prepare(`
    UPDATE orcamento SET id_acao_projecto=?, centro_custo=?, tipo=?, categoria=?, descricao=?,
      jan=?, fev=?, mar=?, abr=?, mai=?, jun=?, jul=?, ago=?, set_=?, out_=?, nov=?, dez=?,
      total_anual=?, ano=?
    WHERE id=?
  `).run(
    id_acao_projecto || null, centro_custo, tipo, categoria || null, descricao || null,
    ...months, total_anual, ano || new Date().getFullYear(), req.params.id
  );

  if (result.changes === 0) return res.status(404).json({ error: 'Orçamento não encontrado' });
  res.json({ message: 'Actualizado com sucesso', total_anual });
});

// DELETE /api/orcamento/:id
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const result = db.prepare('DELETE FROM orcamento WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Orçamento não encontrado' });
  res.json({ message: 'Eliminado com sucesso' });
});

module.exports = router;
