const express = require('express');
const db = require('../db/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/projectos
router.get('/', authenticateToken, (req, res) => {
  const rows = db.prepare(`
    SELECT p.*,
      (p.custo_real - p.orcamento_total) as desvio
    FROM projectos p
    ORDER BY p.id DESC
  `).all();
  res.json(rows);
});

// GET /api/projectos/:id
router.get('/:id', authenticateToken, (req, res) => {
  const row = db.prepare(`
    SELECT p.*, (p.custo_real - p.orcamento_total) as desvio
    FROM projectos p WHERE p.id = ?
  `).get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Projecto não encontrado' });
  res.json(row);
});

// POST /api/projectos
router.post('/', authenticateToken, authorizeRoles('admin', 'director'), (req, res) => {
  const { nome, gestor, data_inicio, data_fim, orcamento_id, orcamento_total, custo_real, progresso, estado } = req.body;

  if (!nome) {
    return res.status(400).json({ error: 'Nome do projecto é obrigatório' });
  }

  const result = db.prepare(`
    INSERT INTO projectos (nome, gestor, data_inicio, data_fim, orcamento_id, orcamento_total, custo_real, progresso, estado, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    nome, gestor || null, data_inicio || null, data_fim || null,
    orcamento_id || null, orcamento_total || 0, custo_real || 0,
    progresso || 0, estado || 'Planeado', req.user.id
  );

  res.status(201).json({ id: result.lastInsertRowid });
});

// PUT /api/projectos/:id
router.put('/:id', authenticateToken, authorizeRoles('admin', 'director'), (req, res) => {
  const { nome, gestor, data_inicio, data_fim, orcamento_id, orcamento_total, custo_real, progresso, estado } = req.body;

  const result = db.prepare(`
    UPDATE projectos SET nome=?, gestor=?, data_inicio=?, data_fim=?, orcamento_id=?,
      orcamento_total=?, custo_real=?, progresso=?, estado=?
    WHERE id=?
  `).run(
    nome, gestor || null, data_inicio || null, data_fim || null,
    orcamento_id || null, orcamento_total || 0, custo_real || 0,
    progresso || 0, estado || 'Planeado', req.params.id
  );

  if (result.changes === 0) return res.status(404).json({ error: 'Não encontrado' });
  res.json({ message: 'Actualizado com sucesso' });
});

// DELETE /api/projectos/:id
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const result = db.prepare('DELETE FROM projectos WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Não encontrado' });
  res.json({ message: 'Eliminado com sucesso' });
});

module.exports = router;
