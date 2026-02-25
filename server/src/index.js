const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const orcamentoRoutes = require('./routes/orcamento');
const planoAccaoRoutes = require('./routes/planoAccao');
const projectosRoutes = require('./routes/projectos');
const fornecedoresRoutes = require('./routes/fornecedores');
const dashboardRoutes = require('./routes/dashboard');
const analiseFinanceiraRoutes = require('./routes/analiseFinanceira');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orcamento', orcamentoRoutes);
app.use('/api/plano-accao', planoAccaoRoutes);
app.use('/api/projectos', projectosRoutes);
app.use('/api/fornecedores', fornecedoresRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/analise-financeira', analiseFinanceiraRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SIPOG CGC API running' });
});

// Only listen when running locally (not on Vercel)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`SIPOG CGC Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
