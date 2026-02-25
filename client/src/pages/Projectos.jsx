import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const ESTADOS = ['Planeado', 'Em Execução', 'Concluído', 'Suspenso']

const emptyForm = {
  nome: '', gestor: '', data_inicio: '', data_fim: '', orcamento_id: '',
  orcamento_total: 0, custo_real: 0, progresso: 0, estado: 'Planeado',
}

export default function Projectos() {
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
    api('/api/projectos').then(setItems).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        ...form,
        orcamento_total: Number(form.orcamento_total) || 0,
        custo_real: Number(form.custo_real) || 0,
        progresso: Number(form.progresso) || 0,
        orcamento_id: form.orcamento_id || null,
      }
      if (editId) {
        await api(`/api/projectos/${editId}`, { method: 'PUT', body: JSON.stringify(payload) })
        setMsg('Projecto actualizado!')
      } else {
        await api('/api/projectos', { method: 'POST', body: JSON.stringify(payload) })
        setMsg('Projecto criado!')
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
      nome: item.nome || '', gestor: item.gestor || '',
      data_inicio: item.data_inicio || '', data_fim: item.data_fim || '',
      orcamento_id: item.orcamento_id || '', orcamento_total: item.orcamento_total || 0,
      custo_real: item.custo_real || 0, progresso: item.progresso || 0, estado: item.estado,
    })
    setEditId(item.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Tem certeza que deseja eliminar?')) return
    try {
      await api(`/api/projectos/${id}`, { method: 'DELETE' })
      load()
      setMsg('Eliminado com sucesso')
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
    }
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(val)

  const estadoColors = {
    'Planeado': 'bg-gray-100 text-gray-700',
    'Em Execução': 'bg-blue-100 text-blue-700',
    'Concluído': 'bg-green-100 text-green-700',
    'Suspenso': 'bg-red-100 text-red-700',
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Projectos</h1>
        {canEdit && (
          <button
            onClick={() => { setForm({ ...emptyForm }); setEditId(null); setShowForm(true) }}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + Novo Projecto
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
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editId ? 'Editar Projecto' : 'Novo Projecto'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Projecto *</label>
                  <input name="nome" value={form.nome} onChange={handleChange} required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gestor</label>
                  <input name="gestor" value={form.gestor} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data Inicio</label>
                  <input name="data_inicio" type="date" value={form.data_inicio} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data Fim</label>
                  <input name="data_fim" type="date" value={form.data_fim} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Orcamento Total (AOA)</label>
                  <input name="orcamento_total" type="number" value={form.orcamento_total} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Custo Real (AOA)</label>
                  <input name="custo_real" type="number" value={form.custo_real} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Progresso (%)</label>
                  <input name="progresso" type="number" min="0" max="100" value={form.progresso} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select name="estado" value={form.estado} onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                  {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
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

      {/* Cards */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-10 text-gray-400">Nenhum projecto registado</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{item.nome}</h3>
                  {item.gestor && <p className="text-sm text-gray-500">Gestor: {item.gestor}</p>}
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${estadoColors[item.estado]}`}>
                  {item.estado}
                </span>
              </div>

              {/* Progress */}
              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-500">Progresso</span>
                  <span className="font-medium">{item.progresso}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-primary-500 transition-all"
                    style={{ width: `${Math.min(item.progresso, 100)}%` }}
                  />
                </div>
              </div>

              {/* Finances */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs mb-3">
                <div className="bg-gray-50 rounded p-2">
                  <p className="text-gray-500">Orcamento</p>
                  <p className="font-semibold">{formatCurrency(item.orcamento_total)}</p>
                </div>
                <div className="bg-gray-50 rounded p-2">
                  <p className="text-gray-500">Custo Real</p>
                  <p className="font-semibold">{formatCurrency(item.custo_real)}</p>
                </div>
                <div className={`rounded p-2 ${item.desvio > 0 ? 'bg-red-50' : item.desvio < 0 ? 'bg-green-50' : 'bg-gray-50'}`}>
                  <p className="text-gray-500">Desvio</p>
                  <p className={`font-semibold ${item.desvio > 0 ? 'text-red-600' : item.desvio < 0 ? 'text-green-600' : ''}`}>
                    {formatCurrency(item.desvio)}
                  </p>
                </div>
              </div>

              {/* Dates */}
              <div className="flex gap-4 text-xs text-gray-500 mb-3">
                {item.data_inicio && <span>Inicio: {item.data_inicio}</span>}
                {item.data_fim && <span>Fim: {item.data_fim}</span>}
              </div>

              {/* Actions */}
              {canEdit && (
                <div className="flex gap-2 border-t border-gray-100 pt-3">
                  <button onClick={() => handleEdit(item)} className="text-primary-600 hover:text-primary-800 text-xs font-medium">Editar</button>
                  {user?.role === 'admin' && (
                    <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Eliminar</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
