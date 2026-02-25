const express = require('express');
const db = require('../db/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/plano-accao
router.get('/', authenticateToken, (req, res) => {
  const rows = db.prepare(`
    SELECT pa.*, d.nome as departamento_nome, d.sigla as departamento_sigla
    FROM plano_accao pa
    LEFT JOIN departamentos d ON pa.departamento_id = d.id
    ORDER BY pa.id DESC
  `).all();
  res.json(rows);
});

// GET /api/plano-accao/:id
router.get('/:id', authenticateToken, (req, res) => {
  const row = db.prepare(`
    SELECT pa.*, d.nome as departamento_nome
    FROM plano_accao pa
    LEFT JOIN departamentos d ON pa.departamento_id = d.id
    WHERE pa.id = ?
  `).get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Plano de acção não encontrado' });
  res.json(row);
});

// POST /api/plano-accao
router.post('/', authenticateToken, authorizeRoles('admin', 'director'), (req, res) => {
  const {
    id_acao, objectivo_estrategico, accao, departamento_id, responsavel,
    data_inicio, data_fim, indicador, meta, orcamento_id, estado_percentagem, observacoes
  } = req.body;

  if (!objectivo_estrategico || !accao) {
    return res.status(400).json({ error: 'Objectivo estratégico e acção são obrigatórios' });
  }

  const result = db.prepare(`
    INSERT INTO plano_accao (id_acao, objectivo_estrategico, accao, departamento_id, responsavel,
      data_inicio, data_fim, indicador, meta, orcamento_id, estado_percentagem, observacoes, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id_acao || null, objectivo_estrategico, accao, departamento_id || null, responsavel || null,
    data_inicio || null, data_fim || null, indicador || null, meta || null,
    orcamento_id || null, estado_percentagem || 0, observacoes || null, req.user.id
  );

  res.status(201).json({ id: result.lastInsertRowid });
});

// PUT /api/plano-accao/:id
router.put('/:id', authenticateToken, authorizeRoles('admin', 'director'), (req, res) => {
  const {
    id_acao, objectivo_estrategico, accao, departamento_id, responsavel,
    data_inicio, data_fim, indicador, meta, orcamento_id, estado_percentagem, observacoes
  } = req.body;

  const result = db.prepare(`
    UPDATE plano_accao SET id_acao=?, objectivo_estrategico=?, accao=?, departamento_id=?,
      responsavel=?, data_inicio=?, data_fim=?, indicador=?, meta=?, orcamento_id=?,
      estado_percentagem=?, observacoes=?
    WHERE id=?
  `).run(
    id_acao || null, objectivo_estrategico, accao, departamento_id || null, responsavel || null,
    data_inicio || null, data_fim || null, indicador || null, meta || null,
    orcamento_id || null, estado_percentagem || 0, observacoes || null, req.params.id
  );

  if (result.changes === 0) return res.status(404).json({ error: 'Não encontrado' });
  res.json({ message: 'Actualizado com sucesso' });
});

// DELETE /api/plano-accao/:id
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const result = db.prepare('DELETE FROM plano_accao WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Não encontrado' });
  res.json({ message: 'Eliminado com sucesso' });
});

module.exports = router;
