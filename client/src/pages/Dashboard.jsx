import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#5c3317', '#d4882b', '#16a34a', '#ef4444', '#c4873b']

export default function Dashboard() {
  const { api } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/api/dashboard')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!data) return <p className="text-gray-500">Erro ao carregar dados</p>

  const monthLabels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  const monthKeys = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set_', 'out_', 'nov', 'dez']

  const monthlyData = monthLabels.map((label, i) => ({
    name: label,
    valor: data.orcamento.mensal?.[monthKeys[i]] || 0,
  }))

  const projectosPie = data.projectos.por_estado.map(e => ({
    name: e.estado,
    value: e.total,
  }))

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(val)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Painel de Controlo Empresarial</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard
          title="Orcamento Total"
          value={formatCurrency(data.orcamento.total)}
          subtitle={`${data.orcamento.por_tipo.length} tipos`}
          color="blue"
        />
        <KpiCard
          title="Total de Projectos"
          value={data.projectos.total}
          subtitle={`${data.projectos.media_progresso}% progresso medio`}
          color="green"
        />
        <KpiCard
          title="Accoes no Plano"
          value={data.plano_accao.total}
          subtitle={`${data.plano_accao.media_estado}% execucao media`}
          color="yellow"
        />
        <KpiCard
          title="Fornecedores"
          value={data.fornecedores.total}
          subtitle={`${data.fornecedores.total_avaliacoes} avaliacoes`}
          color="purple"
        />
      </div>

      {/* Desvio financeiro */}
      <div className={`mb-8 p-4 rounded-lg border ${
        data.projectos.desvio_total > 0
          ? 'bg-red-50 border-red-200'
          : data.projectos.desvio_total < 0
          ? 'bg-green-50 border-green-200'
          : 'bg-gray-50 border-gray-200'
      }`}>
        <p className="text-sm font-medium text-gray-600">Desvio Financeiro Total dos Projectos</p>
        <p className={`text-2xl font-bold ${
          data.projectos.desvio_total > 0 ? 'text-red-600' : data.projectos.desvio_total < 0 ? 'text-green-600' : 'text-gray-600'
        }`}>
          {formatCurrency(data.projectos.desvio_total)}
        </p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Budget */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Orcamento Mensal</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(val) => formatCurrency(val)} />
              <Bar dataKey="valor" fill="#d4882b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Projects by Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Projectos por Estado</h3>
          {projectosPie.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={projectosPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, value }) => `${name}: ${value}`}>
                  {projectosPie.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">Sem projectos registados</div>
          )}
        </div>
      </div>

      {/* Top Fornecedores */}
      {data.fornecedores.top.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Fornecedores</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 text-gray-600">#</th>
                  <th className="text-left py-2 text-gray-600">Fornecedor</th>
                  <th className="text-center py-2 text-gray-600">Media</th>
                  <th className="text-center py-2 text-gray-600">Avaliacoes</th>
                </tr>
              </thead>
              <tbody>
                {data.fornecedores.top.map((f, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="py-2 font-medium">{i + 1}</td>
                    <td className="py-2">{f.nome}</td>
                    <td className="py-2 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        f.media_geral >= 4 ? 'bg-green-100 text-green-700' :
                        f.media_geral >= 3 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {f.media_geral}
                      </span>
                    </td>
                    <td className="py-2 text-center text-gray-500">{f.num_avaliacoes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function KpiCard({ title, value, subtitle, color }) {
  const colors = {
    blue: 'bg-primary-50 border-primary-200 text-primary-800',
    green: 'bg-green-50 border-green-200 text-green-600',
    yellow: 'bg-amber-50 border-amber-200 text-amber-700',
    purple: 'bg-orange-50 border-orange-200 text-orange-700',
  }

  return (
    <div className={`rounded-xl border p-5 ${colors[color]}`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
      <p className="text-xs mt-1 opacity-60">{subtitle}</p>
    </div>
  )
}
