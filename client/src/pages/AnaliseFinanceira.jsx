import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts'

const COLORS = ['#5c3317', '#d4882b', '#c4873b', '#16a34a', '#ef4444', '#8b5cf6']

const monthLabels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const monthKeys = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set_', 'out_', 'nov', 'dez']

export default function AnaliseFinanceira() {
  const { api } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [ano, setAno] = useState(new Date().getFullYear())

  const load = (year) => {
    setLoading(true)
    api(`/api/analise-financeira?ano=${year}`)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load(ano) }, [ano])

  const formatCurrency = (val) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(val)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!data) return <p className="text-gray-500">Erro ao carregar dados</p>

  // Dados mensais com acumulado
  let acumulado = 0
  const monthlyData = monthLabels.map((label, i) => {
    const val = data.orcamento.mensal?.[monthKeys[i]] || 0
    acumulado += val
    return { name: label, mensal: val, acumulado }
  })

  // Dados por tipo para pie chart
  const tipoPie = data.orcamento.por_tipo.map(t => ({
    name: t.tipo, value: t.total_anual,
  }))

  // Dados por centro de custo
  const centroCustoData = data.orcamento.por_centro_custo.slice(0, 10)

  // Dados por categoria
  const categoriaData = data.orcamento.por_categoria.slice(0, 8)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Analise Financeira</h1>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Ano:</label>
          <select
            value={ano}
            onChange={e => setAno(Number(e.target.value))}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
          >
            {data.anos_disponiveis.length > 0
              ? data.anos_disponiveis.map(a => <option key={a} value={a}>{a}</option>)
              : <option value={ano}>{ano}</option>
            }
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Orcamento Total ({ano})</p>
          <p className="text-2xl font-bold text-primary-800">{formatCurrency(data.orcamento.mensal?.total_anual || 0)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Total Orcado (Projectos)</p>
          <p className="text-2xl font-bold text-primary-700">{formatCurrency(data.projectos.totais.total_orcado)}</p>
        </div>
        <div className={`rounded-xl border p-5 ${
          data.projectos.totais.total_desvio > 0 ? 'bg-red-50 border-red-200' :
          data.projectos.totais.total_desvio < 0 ? 'bg-green-50 border-green-200' :
          'bg-white border-gray-200'
        }`}>
          <p className="text-sm text-gray-500">Desvio Total (Projectos)</p>
          <p className={`text-2xl font-bold ${
            data.projectos.totais.total_desvio > 0 ? 'text-red-600' :
            data.projectos.totais.total_desvio < 0 ? 'text-green-600' : 'text-gray-600'
          }`}>{formatCurrency(data.projectos.totais.total_desvio)}</p>
          <p className="text-xs text-gray-400 mt-1">
            Real: {formatCurrency(data.projectos.totais.total_real)}
          </p>
        </div>
      </div>

      {/* Monthly + Accumulated Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Evolucao Orcamental Mensal ({ano})</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip formatter={(val) => formatCurrency(val)} />
            <Legend />
            <Bar yAxisId="left" dataKey="mensal" name="Mensal" fill="#d4882b" radius={[4, 4, 0, 0]} />
            <Line yAxisId="right" type="monotone" dataKey="acumulado" name="Acumulado" stroke="#5c3317" strokeWidth={2} dot={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* By Type Pie */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Orcamento por Tipo</h3>
          {tipoPie.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={tipoPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                  {tipoPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={val => formatCurrency(val)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[280px] text-gray-400">Sem dados</div>
          )}
        </div>

        {/* By Category */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Orcamento por Categoria</h3>
          {categoriaData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoriaData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="categoria" width={120} tick={{ fontSize: 11 }} />
                <Tooltip formatter={val => formatCurrency(val)} />
                <Bar dataKey="total" fill="#c4873b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[280px] text-gray-400">Sem dados</div>
          )}
        </div>
      </div>

      {/* By Centro de Custo */}
      {centroCustoData.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Centros de Custo</h3>
          <div className="space-y-3">
            {centroCustoData.map((cc, i) => {
              const maxVal = centroCustoData[0]?.total || 1
              const pct = (cc.total / maxVal) * 100
              return (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{cc.centro_custo}</span>
                    <span className="text-gray-600">{formatCurrency(cc.total)}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className="h-2.5 rounded-full bg-gradient-to-r from-primary-800 to-gold-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Projectos Financial Detail */}
      {data.projectos.detalhes.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Analise Financeira de Projectos</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-gray-600 font-medium">Projecto</th>
                  <th className="px-4 py-2 text-right text-gray-600 font-medium">Orcamento</th>
                  <th className="px-4 py-2 text-right text-gray-600 font-medium">Custo Real</th>
                  <th className="px-4 py-2 text-right text-gray-600 font-medium">Desvio</th>
                  <th className="px-4 py-2 text-center text-gray-600 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.projectos.detalhes.map((p, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium">{p.nome}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(p.orcamento_total)}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(p.custo_real)}</td>
                    <td className={`px-4 py-2 text-right font-semibold ${
                      p.desvio > 0 ? 'text-red-600' : p.desvio < 0 ? 'text-green-600' : ''
                    }`}>{formatCurrency(p.desvio)}</td>
                    <td className="px-4 py-2 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        p.estado === 'Concluído' ? 'bg-green-100 text-green-700' :
                        p.estado === 'Em Execução' ? 'bg-blue-100 text-blue-700' :
                        p.estado === 'Suspenso' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>{p.estado}</span>
                    </td>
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
