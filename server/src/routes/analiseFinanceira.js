const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/analise-financeira
router.get('/', authenticateToken, (req, res) => {
  const { ano } = req.query;
  const currentYear = ano || new Date().getFullYear();

  // Receitas vs Despesas por tipo de orcamento
  const orcamentoPorTipo = db.prepare(`
    SELECT tipo,
      COALESCE(SUM(jan), 0) as jan, COALESCE(SUM(fev), 0) as fev,
      COALESCE(SUM(mar), 0) as mar, COALESCE(SUM(abr), 0) as abr,
      COALESCE(SUM(mai), 0) as mai, COALESCE(SUM(jun), 0) as jun,
      COALESCE(SUM(jul), 0) as jul, COALESCE(SUM(ago), 0) as ago,
      COALESCE(SUM(set_), 0) as set_, COALESCE(SUM(out_), 0) as out_,
      COALESCE(SUM(nov), 0) as nov, COALESCE(SUM(dez), 0) as dez,
      COALESCE(SUM(total_anual), 0) as total_anual
    FROM orcamento
    WHERE ano = ?
    GROUP BY tipo
  `).all(currentYear);

  // Orcamento por centro de custo
  const orcamentoPorCentro = db.prepare(`
    SELECT centro_custo, COALESCE(SUM(total_anual), 0) as total
    FROM orcamento
    WHERE ano = ?
    GROUP BY centro_custo
    ORDER BY total DESC
  `).all(currentYear);

  // Orcamento por categoria
  const orcamentoPorCategoria = db.prepare(`
    SELECT COALESCE(categoria, 'Sem Categoria') as categoria, COALESCE(SUM(total_anual), 0) as total
    FROM orcamento
    WHERE ano = ?
    GROUP BY categoria
    ORDER BY total DESC
  `).all(currentYear);

  // Orcamento mensal agregado
  const orcamentoMensal = db.prepare(`
    SELECT
      COALESCE(SUM(jan), 0) as jan, COALESCE(SUM(fev), 0) as fev,
      COALESCE(SUM(mar), 0) as mar, COALESCE(SUM(abr), 0) as abr,
      COALESCE(SUM(mai), 0) as mai, COALESCE(SUM(jun), 0) as jun,
      COALESCE(SUM(jul), 0) as jul, COALESCE(SUM(ago), 0) as ago,
      COALESCE(SUM(set_), 0) as set_, COALESCE(SUM(out_), 0) as out_,
      COALESCE(SUM(nov), 0) as nov, COALESCE(SUM(dez), 0) as dez,
      COALESCE(SUM(total_anual), 0) as total_anual
    FROM orcamento
    WHERE ano = ?
  `).get(currentYear);

  // Projectos - orcamento vs custo real
  const projectosFinancas = db.prepare(`
    SELECT nome, orcamento_total, custo_real, (custo_real - orcamento_total) as desvio, estado
    FROM projectos
    ORDER BY ABS(custo_real - orcamento_total) DESC
    LIMIT 10
  `).all();

  // Totais de projectos
  const projectosTotais = db.prepare(`
    SELECT
      COALESCE(SUM(orcamento_total), 0) as total_orcado,
      COALESCE(SUM(custo_real), 0) as total_real,
      COALESCE(SUM(custo_real - orcamento_total), 0) as total_desvio
    FROM projectos
  `).get();

  // Anos disponiveis
  const anosDisponiveis = db.prepare(
    'SELECT DISTINCT ano FROM orcamento ORDER BY ano DESC'
  ).all().map(r => r.ano);

  res.json({
    ano: currentYear,
    anos_disponiveis: anosDisponiveis,
    orcamento: {
      por_tipo: orcamentoPorTipo,
      por_centro_custo: orcamentoPorCentro,
      por_categoria: orcamentoPorCategoria,
      mensal: orcamentoMensal,
    },
    projectos: {
      detalhes: projectosFinancas,
      totais: projectosTotais,
    },
  });
});

module.exports = router;
