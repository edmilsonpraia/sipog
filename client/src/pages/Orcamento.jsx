import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set_', 'out_', 'nov', 'dez']
const MESES_LABEL = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

const emptyForm = {
  id_acao_projecto: '', centro_custo: '', tipo: 'Operacional', categoria: '', descricao: '',
  jan: 0, fev: 0, mar: 0, abr: 0, mai: 0, jun: 0, jul: 0, ago: 0, set_: 0, out_: 0, nov: 0, dez: 0,
  ano: new Date().getFullYear(),
}

export default function Orcamento() {
  const { api, user } = useAuth()
  const [items, setItems] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...emptyForm })
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  const canEdit = user?.role === 'admin' || user?.role === 'director'

  const load = () => {
    setLoading(true)
    api('/api/orcamento').then(setItems).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: MESES.includes(name) ? Number(value) || 0 : value }))
  }

  const total = MESES.reduce((sum, m) => sum + (Number(form[m]) || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editId) {
        await api(`/api/orcamento/${editId}`, { method: 'PUT', body: JSON.stringify(form) })
        setMsg('Orcamento actualizado!')
      } else {
        await api('/api/orcamento', { method: 'POST', body: JSON.stringify(form) })
        setMsg('Orcamento criado!')
      }
      setShowForm(false)
      setForm({ ...emptyForm })
      setEditId(null)
      load()
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
    }
  }

  const handleEdit = (item) => {
    setForm({
      id_acao_projecto: item.id_acao_projecto || '',
      centro_custo: item.centro_custo || '',
      tipo: item.tipo,
      categoria: item.categoria || '',
      descricao: item.descricao || '',
      jan: item.jan, fev: item.fev, mar: item.mar, abr: item.abr,
      mai: item.mai, jun: item.jun, jul: item.jul, ago: item.ago,
      set_: item.set_, out_: item.out_, nov: item.nov, dez: item.dez,
      ano: item.ano,
    })
    setEditId(item.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Tem certeza que deseja eliminar?')) return
    try {
      await api(`/api/orcamento/${id}`, { method: 'DELETE' })
      load()
      setMsg('Eliminado com sucesso')
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
    }
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(val)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Orcamento</h1>
        {canEdit && (
          <button
            onClick={() => { setForm({ ...emptyForm }); setEditId(null); setShowForm(true) }}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            + Novo Orcamento
          </button>
        )}
      </div>

      {msg && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Erro') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {msg}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editId ? 'Editar Orcamento' : 'Novo Orcamento'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ID Accao/Projecto</label>
                  <input name="id_acao_projecto" value={form.id_acao_projecto} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Centro de Custo *</label>
                  <input name="centro_custo" value={form.centro_custo} onChange={handleChange} required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
                  <select name="tipo" value={form.tipo} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                    <option value="Operacional">Operacional</option>
                    <option value="Projecto">Projecto</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                  <input name="categoria" value={form.categoria} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descricao</label>
                  <input name="descricao" value={form.descricao} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ano</label>
                  <input name="ano" type="number" value={form.ano} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>

              {/* Monthly values */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Valores Mensais (AOA)</label>
                <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                  {MESES.map((m, i) => (
                    <div key={m}>
                      <label className="block text-xs text-gray-500 mb-0.5">{MESES_LABEL[i]}</label>
                      <input name={m} type="number" value={form[m]} onChange={handleChange}
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-sm font-semibold text-primary-600">Total Anual: {formatCurrency(total)}</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg text-sm font-medium">
                  {editId ? 'Actualizar' : 'Guardar'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg text-sm font-medium">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-10 text-gray-400">Nenhum orcamento registado</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-gray-600 font-medium">ID</th>
                <th className="px-4 py-3 text-left text-gray-600 font-medium">Centro Custo</th>
                <th className="px-4 py-3 text-left text-gray-600 font-medium">Tipo</th>
                <th className="px-4 py-3 text-left text-gray-600 font-medium">Categoria</th>
                <th className="px-4 py-3 text-left text-gray-600 font-medium">Descricao</th>
                <th className="px-4 py-3 text-right text-gray-600 font-medium">Total Anual</th>
                <th className="px-4 py-3 text-center text-gray-600 font-medium">Ano</th>
                {canEdit && <th className="px-4 py-3 text-center text-gray-600 font-medium">Accoes</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map(item => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{item.id_acao_projecto || item.id}</td>
                  <td className="px-4 py-3">{item.centro_custo}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      item.tipo === 'Operacional' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                    }`}>{item.tipo}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.categoria}</td>
                  <td className="px-4 py-3 text-gray-600">{item.descricao}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatCurrency(item.total_anual)}</td>
                  <td className="px-4 py-3 text-center">{item.ano}</td>
                  {canEdit && (
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => handleEdit(item)} className="text-primary-600 hover:text-primary-800 mr-2 text-xs font-medium">Editar</button>
                      {user?.role === 'admin' && (
                        <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Eliminar</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
