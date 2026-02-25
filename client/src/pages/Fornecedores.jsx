import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const emptyFornecedor = { nome: '', direccao: '', servico_produto: '', telefone: '', email: '' }
const emptyAvaliacao = {
  area_avaliadora: '', tipo_servico: '', valor_produto: 0, caracteristicas: 0, comunicacao: 0,
  cumprimento_prazos: 0, capacidade_tecnica: 0, melhoria_continua: 0, observacoes: '',
}

const criterios = [
  {
    key: 'valor_produto',
    numero: 1,
    pergunta: 'Valor do produto/servico e competitivo relativamente ao mercado?',
  },
  {
    key: 'caracteristicas',
    numero: 2,
    pergunta: 'As caracteristicas dos produtos/servicos satisfazem as exigencias ou requisitos pre-estabelecidos?',
  },
  {
    key: 'comunicacao',
    numero: 3,
    pergunta: 'O fornecedor mostra-se disponivel para esclarecer duvidas sobre o produto/servico?',
  },
  {
    key: 'cumprimento_prazos',
    numero: 4,
    pergunta: 'Os produtos/servicos sao entregues nas datas acordadas?',
  },
  {
    key: 'capacidade_tecnica',
    numero: 5,
    pergunta: 'Qual e o nivel da capacidade do fornecedor/prestador em resolver os problemas detectados?',
  },
  {
    key: 'melhoria_continua',
    numero: 6,
    pergunta: 'O Fornecedor/Prestador, apresenta a capacidade de melhoria continua dos seus produtos/servicos?',
  },
]

const niveis = [
  { value: 5, label: 'Excelente', color: 'bg-green-500', colorLight: 'bg-green-50 border-green-300 text-green-700' },
  { value: 4, label: 'Muito Bom', color: 'bg-blue-500', colorLight: 'bg-blue-50 border-blue-300 text-blue-700' },
  { value: 3, label: 'Bom', color: 'bg-yellow-500', colorLight: 'bg-yellow-50 border-yellow-300 text-yellow-700' },
  { value: 2, label: 'Moderado', color: 'bg-orange-500', colorLight: 'bg-orange-50 border-orange-300 text-orange-700' },
  { value: 1, label: 'Mau', color: 'bg-red-500', colorLight: 'bg-red-50 border-red-300 text-red-700' },
]

const ratingLabels = { 1: 'Mau', 2: 'Moderado', 3: 'Bom', 4: 'Muito Bom', 5: 'Excelente' }

function getClassificacaoStyle(classificacao) {
  switch (classificacao) {
    case 'Excelente': return 'bg-green-100 text-green-700'
    case 'Muito Bom': return 'bg-blue-100 text-blue-700'
    case 'Bom': return 'bg-yellow-100 text-yellow-700'
    case 'Moderado': return 'bg-orange-100 text-orange-700'
    case 'Mau': return 'bg-red-100 text-red-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

export default function Fornecedores() {
  const { api, user } = useAuth()
  const [fornecedores, setFornecedores] = useState([])
  const [showFornForm, setShowFornForm] = useState(false)
  const [fornForm, setFornForm] = useState({ ...emptyFornecedor })
  const [editingForn, setEditingForn] = useState(null)
  const [showAvalForm, setShowAvalForm] = useState(false)
  const [avalForm, setAvalForm] = useState({ ...emptyAvaliacao })
  const [selectedForn, setSelectedForn] = useState(null)
  const [avaliacoes, setAvaliacoes] = useState([])
  const [showAvaliacoes, setShowAvaliacoes] = useState(false)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  const canManage = user?.role === 'admin' || user?.role === 'director'

  const load = () => {
    setLoading(true)
    api('/api/fornecedores').then(setFornecedores).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleFornSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingForn) {
        await api(`/api/fornecedores/${editingForn.id}`, { method: 'PUT', body: JSON.stringify(fornForm) })
        setMsg('Fornecedor actualizado!')
      } else {
        await api('/api/fornecedores', { method: 'POST', body: JSON.stringify(fornForm) })
        setMsg('Fornecedor criado!')
      }
      setShowFornForm(false)
      setFornForm({ ...emptyFornecedor })
      setEditingForn(null)
      load()
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
    }
  }

  const handleAvalSubmit = async (e) => {
    e.preventDefault()
    // Validate all criteria are filled
    const incomplete = criterios.filter(c => !avalForm[c.key] || avalForm[c.key] === 0)
    if (incomplete.length > 0) {
      setMsg('Erro: Por favor, avalie todos os criterios antes de submeter.')
      setTimeout(() => setMsg(''), 4000)
      return
    }
    try {
      const result = await api(`/api/fornecedores/${selectedForn.id}/avaliacoes`, {
        method: 'POST',
        body: JSON.stringify(avalForm),
      })
      setMsg(`Avaliacao registada com sucesso! Media: ${result.media} - ${result.classificacao}`)
      setShowAvalForm(false)
      setAvalForm({ ...emptyAvaliacao })
      setTimeout(() => setMsg(''), 5000)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
    }
  }

  const viewAvaliacoes = async (forn) => {
    try {
      const data = await api(`/api/fornecedores/${forn.id}/avaliacoes`)
      setAvaliacoes(data)
      setSelectedForn(forn)
      setShowAvaliacoes(true)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
    }
  }

  const openAvalForm = (forn) => {
    setSelectedForn(forn)
    setAvalForm({ ...emptyAvaliacao, tipo_servico: forn.servico_produto || '' })
    setShowAvalForm(true)
  }

  const openEditForn = (forn) => {
    setEditingForn(forn)
    setFornForm({
      nome: forn.nome || '',
      direccao: forn.direccao || '',
      servico_produto: forn.servico_produto || '',
      telefone: forn.telefone || '',
      email: forn.email || '',
    })
    setShowFornForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Tem certeza que deseja eliminar este fornecedor?')) return
    try {
      await api(`/api/fornecedores/${id}`, { method: 'DELETE' })
      load()
      setMsg('Eliminado com sucesso')
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
    }
  }

  const avalMedia = (() => {
    const filled = criterios.filter(c => avalForm[c.key] > 0)
    if (filled.length === 0) return 0
    return filled.reduce((sum, c) => sum + Number(avalForm[c.key]), 0) / criterios.length
  })()

  const getClassificacao = (media) => {
    if (media >= 4.5) return 'Excelente'
    if (media >= 3.5) return 'Muito Bom'
    if (media >= 2.5) return 'Bom'
    if (media >= 1.5) return 'Moderado'
    return 'Mau'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Avaliacao de Fornecedores</h1>
        {canManage && (
          <button
            onClick={() => { setFornForm({ ...emptyFornecedor }); setEditingForn(null); setShowFornForm(true) }}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + Novo Fornecedor
          </button>
        )}
      </div>

      {msg && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Erro') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {msg}
        </div>
      )}

      {/* New/Edit Fornecedor Modal */}
      {showFornForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editingForn ? 'Editar Fornecedor' : 'Novo Fornecedor'}</h2>
              <button onClick={() => { setShowFornForm(false); setEditingForn(null) }} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleFornSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Fornecedor *</label>
                <input value={fornForm.nome} onChange={e => setFornForm(p => ({ ...p, nome: e.target.value }))} required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Direccao</label>
                  <input value={fornForm.direccao} onChange={e => setFornForm(p => ({ ...p, direccao: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Servico/Produto</label>
                  <input value={fornForm.servico_produto} onChange={e => setFornForm(p => ({ ...p, servico_produto: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input value={fornForm.telefone} onChange={e => setFornForm(p => ({ ...p, telefone: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={fornForm.email} onChange={e => setFornForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg text-sm font-medium">
                  {editingForn ? 'Actualizar' : 'Guardar'}
                </button>
                <button type="button" onClick={() => { setShowFornForm(false); setEditingForn(null) }} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg text-sm font-medium">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FO.CGC.01.DPOC - Questionario de Avaliacao de Fornecedor */}
      {showAvalForm && selectedForn && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Document Header - FO.CGC.01.DPOC style */}
            <div className="bg-primary-900 text-white px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src="/logo-cgc.jpg" alt="CGC" className="w-10 h-10 rounded bg-white p-0.5 object-contain" />
                  <div>
                    <h2 className="text-lg font-bold">Questionario de Avaliacao de Fornecedor</h2>
                    <p className="text-primary-300 text-xs">FO.CGC.01.DPOC - Copia Group of Companies, SA</p>
                  </div>
                </div>
                <button onClick={() => setShowAvalForm(false)} className="text-primary-300 hover:text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Document Objective */}
            <div className="bg-primary-50 border-b border-primary-200 px-6 py-3">
              <p className="text-xs text-primary-800 leading-relaxed">
                <strong>Objectivo:</strong> O presente questionario tem como objectivo avaliar o desempenho dos fornecedores/prestadores de servicos
                da CGC, SA, de modo a garantir a qualidade dos produtos e servicos adquiridos.
              </p>
            </div>

            <form onSubmit={handleAvalSubmit} className="p-6 space-y-5">
              {/* Identification Fields */}
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Identificacao
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Fornecedor</label>
                    <input value={selectedForn.nome} disabled
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Nome do Avaliador</label>
                    <input value={user?.nome || ''} disabled
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Area Avaliadora *</label>
                    <input
                      value={avalForm.area_avaliadora}
                      onChange={e => setAvalForm(p => ({ ...p, area_avaliadora: e.target.value }))}
                      placeholder="Ex: Direccao de Procurement"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Tipo de Servico ou Produto Fornecido</label>
                    <input
                      value={avalForm.tipo_servico}
                      onChange={e => setAvalForm(p => ({ ...p, tipo_servico: e.target.value }))}
                      placeholder="Ex: Material informatico"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                  </div>
                </div>
              </div>

              {/* Rating Scale Legend */}
              <div className="flex flex-wrap items-center gap-2 px-1">
                <span className="text-xs font-medium text-gray-500">Escala:</span>
                {niveis.map(n => (
                  <span key={n.value} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${n.colorLight}`}>
                    <span className={`w-2 h-2 rounded-full ${n.color}`}></span>
                    {n.value} - {n.label}
                  </span>
                ))}
              </div>

              {/* Evaluation Criteria - FO.CGC.01.DPOC format */}
              <div className="space-y-3">
                {criterios.map(c => (
                  <div key={c.key} className={`border rounded-lg transition-colors ${
                    avalForm[c.key] > 0 ? 'border-primary-200 bg-primary-50/30' : 'border-gray-200'
                  }`}>
                    <div className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-800 mb-3">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-bold mr-2">
                          {c.numero}
                        </span>
                        {c.pergunta}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {niveis.map(n => {
                          const isSelected = avalForm[c.key] === n.value
                          return (
                            <button
                              key={n.value}
                              type="button"
                              onClick={() => setAvalForm(p => ({ ...p, [c.key]: n.value }))}
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                                isSelected
                                  ? `${n.color} text-white border-transparent shadow-sm scale-105`
                                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                                isSelected ? 'border-white' : 'border-gray-300'
                              }`}>
                                {isSelected && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                                )}
                              </span>
                              {n.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Calculated Result */}
              {avalMedia > 0 && (
                <div className={`rounded-lg p-4 border-2 ${
                  avalMedia >= 4.5 ? 'border-green-300 bg-green-50' :
                  avalMedia >= 3.5 ? 'border-blue-300 bg-blue-50' :
                  avalMedia >= 2.5 ? 'border-yellow-300 bg-yellow-50' :
                  avalMedia >= 1.5 ? 'border-orange-300 bg-orange-50' :
                  'border-red-300 bg-red-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Resultado da Avaliacao</p>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-3xl font-bold text-gray-800">{avalMedia.toFixed(2)}</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getClassificacaoStyle(getClassificacao(avalMedia))}`}>
                          {getClassificacao(avalMedia)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      <p>{criterios.filter(c => avalForm[c.key] > 0).length}/{criterios.length} criterios avaliados</p>
                    </div>
                  </div>
                  {/* Mini breakdown */}
                  <div className="mt-3 grid grid-cols-6 gap-1">
                    {criterios.map(c => (
                      <div key={c.key} className="text-center">
                        <div className={`text-xs font-bold ${avalForm[c.key] > 0 ? 'text-gray-700' : 'text-gray-300'}`}>
                          {avalForm[c.key] > 0 ? avalForm[c.key] : '-'}
                        </div>
                        <div className="text-[10px] text-gray-400 truncate" title={c.pergunta}>Q{c.numero}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Observations */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Observacoes</label>
                <textarea
                  value={avalForm.observacoes}
                  onChange={e => setAvalForm(p => ({ ...p, observacoes: e.target.value }))}
                  rows={3}
                  placeholder="Comentarios adicionais sobre o fornecedor..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>

              {/* Submit buttons */}
              <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
                <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">
                  Submeter Avaliacao
                </button>
                <button type="button" onClick={() => setShowAvalForm(false)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">
                  Cancelar
                </button>
                <div className="ml-auto text-xs text-gray-400">
                  {new Date().toLocaleDateString('pt-AO')}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Avaliacoes History Modal */}
      {showAvaliacoes && selectedForn && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Historico de Avaliacoes</h2>
                <p className="text-sm text-gray-500">{selectedForn.nome} {selectedForn.servico_produto ? `- ${selectedForn.servico_produto}` : ''}</p>
              </div>
              <button onClick={() => setShowAvaliacoes(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              {avaliacoes.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-gray-400">Sem avaliacoes registadas para este fornecedor</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Summary bar */}
                  {avaliacoes.length > 1 && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-2">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                          <strong>{avaliacoes.length}</strong> avaliacoes registadas
                        </div>
                        <div className="text-sm">
                          Media geral: <strong>
                            {(avaliacoes.reduce((sum, a) => sum + Number(a.media), 0) / avaliacoes.length).toFixed(2)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  )}

                  {avaliacoes.map(av => (
                    <div key={av.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      {/* Header row */}
                      <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-sm">
                            {av.avaliador_nome?.charAt(0) || '?'}
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-800">{av.avaliador_nome}</span>
                            {av.area_avaliadora && <span className="text-xs text-gray-500 ml-2">({av.area_avaliadora})</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getClassificacaoStyle(av.classificacao)}`}>
                            {av.media} - {av.classificacao}
                          </span>
                          <span className="text-xs text-gray-400">{av.data_avaliacao}</span>
                        </div>
                      </div>
                      {/* Criteria breakdown */}
                      <div className="px-4 py-3">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                          {criterios.map(c => {
                            const val = av[c.key]
                            return (
                              <div key={c.key} className="bg-gray-50 rounded-lg p-2 text-center">
                                <p className="text-[10px] text-gray-500 mb-1 leading-tight line-clamp-2" title={c.pergunta}>
                                  Q{c.numero}: {c.pergunta.split(' ').slice(0, 3).join(' ')}...
                                </p>
                                <div className="flex items-center justify-center gap-1">
                                  <span className={`w-2 h-2 rounded-full ${
                                    val >= 4 ? 'bg-green-500' : val >= 3 ? 'bg-yellow-500' : 'bg-red-500'
                                  }`}></span>
                                  <span className="text-sm font-bold text-gray-700">{val}</span>
                                  <span className="text-[10px] text-gray-400">{ratingLabels[val]}</span>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                        {av.observacoes && (
                          <p className="text-xs text-gray-500 mt-3 bg-yellow-50 border border-yellow-100 rounded p-2">
                            <strong>Obs:</strong> {av.observacoes}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fornecedores Grid */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : fornecedores.length === 0 ? (
        <div className="text-center py-16">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p className="text-gray-400 text-lg">Nenhum fornecedor registado</p>
          {canManage && <p className="text-gray-400 text-sm mt-1">Clique em "+ Novo Fornecedor" para adicionar</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fornecedores.map(f => (
            <div key={f.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-gray-800">{f.nome}</h3>
                {canManage && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditForn(f)}
                      className="text-gray-400 hover:text-primary-600 p-1"
                      title="Editar"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    {user?.role === 'admin' && (
                      <button
                        onClick={() => handleDelete(f.id)}
                        className="text-gray-400 hover:text-red-600 p-1"
                        title="Eliminar"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="mt-2 space-y-1 text-sm text-gray-500">
                {f.direccao && <p className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" /></svg>
                  {f.direccao}
                </p>}
                {f.servico_produto && <p className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                  {f.servico_produto}
                </p>}
                {f.telefone && <p className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  {f.telefone}
                </p>}
                {f.email && <p className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  {f.email}
                </p>}
              </div>
              <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                <button
                  onClick={() => openAvalForm(f)}
                  className="flex items-center gap-1.5 bg-primary-50 text-primary-700 hover:bg-primary-100 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  Avaliar
                </button>
                <button
                  onClick={() => viewAvaliacoes(f)}
                  className="flex items-center gap-1.5 bg-gray-50 text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Historico
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
