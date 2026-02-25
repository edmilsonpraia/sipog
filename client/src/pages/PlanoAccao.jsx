import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const emptyForm = {
  id_acao: '', objectivo_estrategico: '', accao: '', departamento_id: '', responsavel: '',
  data_inicio: '', data_fim: '', indicador: '', meta: '', orcamento_id: '', estado_percentagem: 0, observacoes: '',
}

export default function PlanoAccao() {
  const { api, user } = useAuth()
  const [items, setItems] = useState([])
  const [departamentos, setDepartamentos] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...emptyForm })
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  const canEdit = user?.role === 'admin' || user?.role === 'director'

  const load = () => {
    setLoading(true)
    Promise.all([
      api('/api/plano-accao'),
      api('/api/auth/departamentos'),
    ]).then(([accoes, deps]) => {
      setItems(accoes)
      setDepartamentos(deps)
    }).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...form, departamento_id: form.departamento_id || null, orcamento_id: form.orcamento_id || null, estado_percentagem: Number(form.estado_percentagem) || 0 }
      if (editId) {
        await api(`/api/plano-accao/${editId}`, { method: 'PUT', body: JSON.stringify(payload) })
        setMsg('Accao actualizada!')
      } else {
        await api('/api/plano-accao', { method: 'POST', body: JSON.stringify(payload) })
        setMsg('Accao criada!')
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
      id_acao: item.id_acao || '', objectivo_estrategico: item.objectivo_estrategico || '',
      accao: item.accao || '', departamento_id: item.departamento_id || '',
      responsavel: item.responsavel || '', data_inicio: item.data_inicio || '',
      data_fim: item.data_fim || '', indicador: item.indicador || '', meta: item.meta || '',
      orcamento_id: item.orcamento_id || '', estado_percentagem: item.estado_percentagem || 0,
      observacoes: item.observacoes || '',
    })
    setEditId(item.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Tem certeza que deseja eliminar?')) return
    try {
      await api(`/api/plano-accao/${id}`, { method: 'DELETE' })
      load()
      setMsg('Eliminado com sucesso')
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
    }
  }

  const getProgressColor = (pct) => {
    if (pct >= 80) return 'bg-green-500'
    if (pct >= 50) return 'bg-yellow-500'
    if (pct >= 20) return 'bg-orange-500'
    return 'bg-red-500'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Plano de Accao</h1>
        {canEdit && (
          <button
            onClick={() => { setForm({ ...emptyForm }); setEditId(null); setShowForm(true) }}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + Nova Accao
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
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editId ? 'Editar Accao' : 'Nova Accao'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ID Accao</label>
                  <input name="id_acao" value={form.id_acao} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Departamento</label>
                  <select name="departamento_id" value={form.departamento_id} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                    <option value="">Seleccionar...</option>
                    {departamentos.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Objectivo Estrategico *</label>
                <input name="objectivo_estrategico" value={form.objectivo_estrategico} onChange={handleChange} required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Accao *</label>
                <textarea name="accao" value={form.accao} onChange={handleChange} required rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Responsavel</label>
                  <input name="responsavel" value={form.responsavel} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Indicador</label>
                  <input name="indicador" value={form.indicador} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meta</label>
                  <input name="meta" value={form.meta} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estado (%)</label>
                  <input name="estado_percentagem" type="number" min="0" max="100" value={form.estado_percentagem} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Observacoes</label>
                <textarea name="observacoes" value={form.observacoes} onChange={handleChange} rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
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

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-10 text-gray-400">Nenhuma accao registada</div>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {item.id_acao && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{item.id_acao}</span>}
                    {item.departamento_sigla && (
                      <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">{item.departamento_sigla}</span>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-800">{item.objectivo_estrategico}</h3>
                  <p className="text-sm text-gray-600 mt-0.5">{item.accao}</p>
                  <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                    {item.responsavel && <span>Responsavel: {item.responsavel}</span>}
                    {item.data_inicio && <span>Inicio: {item.data_inicio}</span>}
                    {item.data_fim && <span>Fim: {item.data_fim}</span>}
                    {item.indicador && <span>Indicador: {item.indicador}</span>}
                    {item.meta && <span>Meta: {item.meta}</span>}
                  </div>
                </div>
                {canEdit && (
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => handleEdit(item)} className="text-primary-600 hover:text-primary-800 text-xs font-medium">Editar</button>
                    {user?.role === 'admin' && (
                      <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Eliminar</button>
                    )}
                  </div>
                )}
              </div>
              {/* Progress bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-gray-500">Execucao</span>
                  <span className="font-medium">{item.estado_percentagem}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${getProgressColor(item.estado_percentagem)}`}
                    style={{ width: `${Math.min(item.estado_percentagem, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
