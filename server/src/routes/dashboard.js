const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard
router.get('/', authenticateToken, (req, res) => {
  // Execução orçamental
  const orcamentoTotal = db.prepare('SELECT COALESCE(SUM(total_anual), 0) as total FROM orcamento').get();

  // Orçamento por tipo
  const orcamentoPorTipo = db.prepare(`
    SELECT tipo, COALESCE(SUM(total_anual), 0) as total
    FROM orcamento GROUP BY tipo
  `).all();

  // Orçamento mensal agregado
  const orcamentoMensal = db.prepare(`
    SELECT
      COALESCE(SUM(jan), 0) as jan, COALESCE(SUM(fev), 0) as fev,
      COALESCE(SUM(mar), 0) as mar, COALESCE(SUM(abr), 0) as abr,
      COALESCE(SUM(mai), 0) as mai, COALESCE(SUM(jun), 0) as jun,
      COALESCE(SUM(jul), 0) as jul, COALESCE(SUM(ago), 0) as ago,
      COALESCE(SUM(set_), 0) as set_, COALESCE(SUM(out_), 0) as out_,
      COALESCE(SUM(nov), 0) as nov, COALESCE(SUM(dez), 0) as dez
    FROM orcamento
  `).get();

  // Projectos
  const totalProjectos = db.prepare('SELECT COUNT(*) as total FROM projectos').get();
  const projectosPorEstado = db.prepare(`
    SELECT estado, COUNT(*) as total FROM projectos GROUP BY estado
  `).all();
  const mediaProgresso = db.prepare('SELECT COALESCE(AVG(progresso), 0) as media FROM projectos').get();
  const desvioTotal = db.prepare('SELECT COALESCE(SUM(custo_real - orcamento_total), 0) as desvio FROM projectos').get();

  // Plano de acção
  const totalAccoes = db.prepare('SELECT COUNT(*) as total FROM plano_accao').get();
  const mediaEstadoAccoes = db.prepare('SELECT COALESCE(AVG(estado_percentagem), 0) as media FROM plano_accao').get();

  // Fornecedores
  const totalFornecedores = db.prepare('SELECT COUNT(*) as total FROM fornecedores').get();
  const totalAvaliacoes = db.prepare('SELECT COUNT(*) as total FROM avaliacoes_fornecedor').get();
  const mediaAvaliacoes = db.prepare('SELECT COALESCE(AVG(media), 0) as media FROM avaliacoes_fornecedor').get();

  // Top fornecedores
  const topFornecedores = db.prepare(`
    SELECT f.nome, ROUND(AVG(af.media), 2) as media_geral, COUNT(af.id) as num_avaliacoes
    FROM fornecedores f
    JOIN avaliacoes_fornecedor af ON f.id = af.fornecedor_id
    GROUP BY f.id
    ORDER BY media_geral DESC
    LIMIT 5
  `).all();

  res.json({
    orcamento: {
      total: orcamentoTotal.total,
      por_tipo: orcamentoPorTipo,
      mensal: orcamentoMensal,
    },
    projectos: {
      total: totalProjectos.total,
      por_estado: projectosPorEstado,
      media_progresso: Math.round(mediaProgresso.media * 100) / 100,
      desvio_total: desvioTotal.desvio,
    },
    plano_accao: {
      total: totalAccoes.total,
      media_estado: Math.round(mediaEstadoAccoes.media * 100) / 100,
    },
    fornecedores: {
      total: totalFornecedores.total,
      total_avaliacoes: totalAvaliacoes.total,
      media_avaliacoes: Math.round(mediaAvaliacoes.media * 100) / 100,
      top: topFornecedores,
    },
  });
});

module.exports = router;
