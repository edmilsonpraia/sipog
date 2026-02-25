import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Orcamento from './pages/Orcamento'
import PlanoAccao from './pages/PlanoAccao'
import Projectos from './pages/Projectos'
import Fornecedores from './pages/Fornecedores'
import AnaliseFinanceira from './pages/AnaliseFinanceira'
import Avaliacao from './pages/Avaliacao'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/orcamento" element={<Orcamento />} />
        <Route path="/plano-accao" element={<PlanoAccao />} />
        <Route path="/projectos" element={<Projectos />} />
        <Route path="/fornecedores" element={<Fornecedores />} />
        <Route path="/avaliacao" element={<Avaliacao />} />
        <Route path="/analise-financeira" element={<AnaliseFinanceira />} />
      </Route>
    </Routes>
  )
}
