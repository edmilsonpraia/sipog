const express = require('express');
const db = require('../db/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/fornecedores
router.get('/', authenticateToken, (req, res) => {
  const rows = db.prepare('SELECT * FROM fornecedores ORDER BY nome').all();
  res.json(rows);
});

// POST /api/fornecedores
router.post('/', authenticateToken, authorizeRoles('admin', 'director'), (req, res) => {
  const { nome, direccao, servico_produto, telefone, email } = req.body;
  if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });

  const result = db.prepare(
    'INSERT INTO fornecedores (nome, direccao, servico_produto, telefone, email) VALUES (?, ?, ?, ?, ?)'
  ).run(nome, direccao || null, servico_produto || null, telefone || null, email || null);

  res.status(201).json({ id: result.lastInsertRowid });
});

// PUT /api/fornecedores/:id
router.put('/:id', authenticateToken, authorizeRoles('admin', 'director'), (req, res) => {
  const { nome, direccao, servico_produto, telefone, email } = req.body;
  const result = db.prepare(
    'UPDATE fornecedores SET nome=?, direccao=?, servico_produto=?, telefone=?, email=? WHERE id=?'
  ).run(nome, direccao || null, servico_produto || null, telefone || null, email || null, req.params.id);

  if (result.changes === 0) return res.status(404).json({ error: 'Não encontrado' });
  res.json({ message: 'Actualizado com sucesso' });
});

// DELETE /api/fornecedores/:id
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const result = db.prepare('DELETE FROM fornecedores WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Não encontrado' });
  res.json({ message: 'Eliminado com sucesso' });
});

// --- Avaliações ---

// GET /api/fornecedores/:id/avaliacoes
router.get('/:id/avaliacoes', authenticateToken, (req, res) => {
  const rows = db.prepare(`
    SELECT af.*, u.nome as avaliador_nome
    FROM avaliacoes_fornecedor af
    LEFT JOIN users u ON af.avaliador_id = u.id
    WHERE af.fornecedor_id = ?
    ORDER BY af.data_avaliacao DESC
  `).all(req.params.id);
  res.json(rows);
});

// GET /api/fornecedores/avaliacoes/todas
router.get('/avaliacoes/todas', authenticateToken, (req, res) => {
  const rows = db.prepare(`
    SELECT af.*, f.nome as fornecedor_nome, f.direccao, f.servico_produto, u.nome as avaliador_nome
    FROM avaliacoes_fornecedor af
    LEFT JOIN fornecedores f ON af.fornecedor_id = f.id
    LEFT JOIN users u ON af.avaliador_id = u.id
    ORDER BY af.data_avaliacao DESC
  `).all();
  res.json(rows);
});

// POST /api/fornecedores/:id/avaliacoes
router.post('/:id/avaliacoes', authenticateToken, (req, res) => {
  const fornecedor_id = req.params.id;
  const {
    area_avaliadora, valor_produto, caracteristicas, comunicacao,
    cumprimento_prazos, capacidade_tecnica, melhoria_continua, observacoes
  } = req.body;

  const scores = [valor_produto, caracteristicas, comunicacao, cumprimento_prazos, capacidade_tecnica, melhoria_continua];
  if (scores.some(s => !s || s < 1 || s > 5)) {
    return res.status(400).json({ error: 'Todas as pontuações devem estar entre 1 e 5' });
  }

  const media = scores.reduce((sum, s) => sum + Number(s), 0) / scores.length;
  let classificacao;
  if (media >= 4.5) classificacao = 'Excelente';
  else if (media >= 3.5) classificacao = 'Muito Bom';
  else if (media >= 2.5) classificacao = 'Bom';
  else if (media >= 1.5) classificacao = 'Moderado';
  else classificacao = 'Mau';

  const result = db.prepare(`
    INSERT INTO avaliacoes_fornecedor (fornecedor_id, avaliador_id, area_avaliadora,
      valor_produto, caracteristicas, comunicacao, cumprimento_prazos, capacidade_tecnica,
      melhoria_continua, media, classificacao, observacoes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    fornecedor_id, req.user.id, area_avaliadora || null,
    valor_produto, caracteristicas, comunicacao, cumprimento_prazos, capacidade_tecnica,
    melhoria_continua, Math.round(media * 100) / 100, classificacao, observacoes || null
  );

  res.status(201).json({ id: result.lastInsertRowid, media, classificacao });
});

module.exports = router;
