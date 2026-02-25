import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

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
  { value: 5, label: 'Excelente', color: 'bg-green-500', ring: 'ring-green-500', light: 'bg-green-50 border-green-300 text-green-700' },
  { value: 4, label: 'Muito Bom', color: 'bg-blue-500', ring: 'ring-blue-500', light: 'bg-blue-50 border-blue-300 text-blue-700' },
  { value: 3, label: 'Bom', color: 'bg-yellow-500', ring: 'ring-yellow-500', light: 'bg-yellow-50 border-yellow-300 text-yellow-700' },
  { value: 2, label: 'Moderado', color: 'bg-orange-500', ring: 'ring-orange-500', light: 'bg-orange-50 border-orange-300 text-orange-700' },
  { value: 1, label: 'Mau', color: 'bg-red-500', ring: 'ring-red-500', light: 'bg-red-50 border-red-300 text-red-700' },
]

const ratingLabels = { 1: 'Mau', 2: 'Moderado', 3: 'Bom', 4: 'Muito Bom', 5: 'Excelente' }

function getClassificacaoStyle(cls) {
  switch (cls) {
    case 'Excelente': return 'bg-green-100 text-green-700 border-green-200'
    case 'Muito Bom': return 'bg-blue-100 text-blue-700 border-blue-200'
    case 'Bom': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    case 'Moderado': return 'bg-orange-100 text-orange-700 border-orange-200'
    case 'Mau': return 'bg-red-100 text-red-700 border-red-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

function getClassificacao(media) {
  if (media >= 4.5) return 'Excelente'
  if (media >= 3.5) return 'Muito Bom'
  if (media >= 2.5) return 'Bom'
  if (media >= 1.5) return 'Moderado'
  return 'Mau'
}

export default function Avaliacao() {
  const { api, user } = useAuth()
  const [fornecedores, setFornecedores] = useState([])
  const [todasAvaliacoes, setTodasAvaliacoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [tab, setTab] = useState('formulario') // 'formulario' | 'historico'

  // Form state
  const [selectedFornId, setSelectedFornId] = useState('')
  const [areaAvaliadora, setAreaAvaliadora] = useState('')
  const [tipoServico, setTipoServico] = useState('')
  const [scores, setScores] = useState({
    valor_produto: 0, caracteristicas: 0, comunicacao: 0,
    cumprimento_prazos: 0, capacidade_tecnica: 0, melhoria_continua: 0,
  })
  const [observacoes, setObservacoes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([
      api('/api/fornecedores'),
      api('/api/fornecedores/avaliacoes/todas'),
    ]).then(([forns, avs]) => {
      setFornecedores(forns)
      setTodasAvaliacoes(avs)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const resetForm = () => {
    setSelectedFornId('')
    setAreaAvaliadora('')
    setTipoServico('')
    setScores({ valor_produto: 0, caracteristicas: 0, comunicacao: 0, cumprimento_prazos: 0, capacidade_tecnica: 0, melhoria_continua: 0 })
    setObservacoes('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedFornId) {
      setMsg('Erro: Seleccione um fornecedor')
      setTimeout(() => setMsg(''), 3000)
      return
    }
    const incomplete = criterios.filter(c => scores[c.key] === 0)
    if (incomplete.length > 0) {
      setMsg('Erro: Por favor, avalie todos os 6 criterios antes de submeter.')
      setTimeout(() => setMsg(''), 4000)
      return
    }
    setSubmitting(true)
    try {
      const result = await api(`/api/fornecedores/${selectedFornId}/avaliacoes`, {
        method: 'POST',
        body: JSON.stringify({
          area_avaliadora: areaAvaliadora,
          tipo_servico: tipoServico,
          ...scores,
          observacoes,
        }),
      })
      setMsg(`Avaliacao registada com sucesso! Media: ${result.media} - ${result.classificacao}`)
      resetForm()
      // Refresh history
      const avs = await api('/api/fornecedores/avaliacoes/todas')
      setTodasAvaliacoes(avs)
      setTimeout(() => setMsg(''), 5000)
    } catch (err) {
      setMsg(`Erro: ${err.message}`)
      setTimeout(() => setMsg(''), 4000)
    } finally {
      setSubmitting(false)
    }
  }

  const filledCount = criterios.filter(c => scores[c.key] > 0).length
  const avalMedia = filledCount > 0
    ? criterios.reduce((sum, c) => sum + (scores[c.key] || 0), 0) / criterios.length
    : 0

  const selectedForn = fornecedores.find(f => f.id === Number(selectedFornId))

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Questionario de Avaliacao de Fornecedor</h1>
          <p className="text-sm text-gray-500 mt-1">FO.CGC.01.DPOC - Copia Group of Companies, SA</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-lg p-1 w-fit">
        <button
          onClick={() => setTab('formulario')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === 'formulario' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Novo Questionario
        </button>
        <button
          onClick={() => setTab('historico')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === 'historico' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Historico de Avaliacoes ({todasAvaliacoes.length})
        </button>
      </div>

      {msg && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${msg.startsWith('Erro') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {msg}
        </div>
      )}

      {/* TAB: Formulario */}
      {tab === 'formulario' && (
        <form onSubmit={handleSubmit}>
          {/* Document Header */}
          <div className="bg-primary-900 text-white rounded-t-xl px-6 py-4">
            <div className="flex items-center gap-3">
              <img src="/logo-cgc.jpg" alt="CGC" className="w-12 h-12 rounded-lg bg-white p-0.5 object-contain" />
              <div>
                <h2 className="text-lg font-bold">QUESTIONARIO DE AVALIACAO DE FORNECEDOR</h2>
                <p className="text-primary-300 text-xs">FO.CGC.01.DPOC</p>
              </div>
            </div>
          </div>

          {/* Objective */}
          <div className="bg-primary-50 border-x border-primary-200 px-6 py-3">
            <p className="text-xs text-primary-800 leading-relaxed">
              <strong>Objectivo:</strong> O presente questionario tem como objectivo avaliar o desempenho dos fornecedores/prestadores
              de servicos da CGC, SA, de modo a garantir a qualidade dos produtos e servicos adquiridos.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-b-xl shadow-sm">
            {/* Section 1: Identification */}
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2 uppercase tracking-wide">
                <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Dados de Identificacao
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Fornecedor *</label>
                  <select
                    value={selectedFornId}
                    onChange={e => {
                      setSelectedFornId(e.target.value)
                      const f = fornecedores.find(x => x.id === Number(e.target.value))
                      if (f) setTipoServico(f.servico_produto || '')
                    }}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                  >
                    <option value="">-- Seleccionar fornecedor --</option>
                    {fornecedores.map(f => (
                      <option key={f.id} value={f.id}>{f.nome}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nome do Avaliador</label>
                  <input value={user?.nome || ''} disabled
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-600" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Area Avaliadora *</label>
                  <input
                    value={areaAvaliadora}
                    onChange={e => setAreaAvaliadora(e.target.value)}
                    placeholder="Ex: Direccao de Procurement"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Tipo de Servico ou Produto Fornecido</label>
                  <input
                    value={tipoServico}
                    onChange={e => setTipoServico(e.target.value)}
                    placeholder="Ex: Material informatico"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
              </div>
              {selectedForn && (
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                  {selectedForn.direccao && <span>Direccao: <strong>{selectedForn.direccao}</strong></span>}
                  {selectedForn.telefone && <span>Tel: <strong>{selectedForn.telefone}</strong></span>}
                  {selectedForn.email && <span>Email: <strong>{selectedForn.email}</strong></span>}
                </div>
              )}
            </div>

            {/* Section 2: Rating Scale Legend */}
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Escala de Avaliacao:</span>
                {niveis.map(n => (
                  <span key={n.value} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${n.light}`}>
                    <span className={`w-2.5 h-2.5 rounded-full ${n.color}`}></span>
                    {n.value} - {n.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Section 3: Evaluation Criteria */}
            <div className="p-6 space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2 uppercase tracking-wide">
                <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                Criterios de Avaliacao
              </h3>

              {criterios.map(c => (
                <div key={c.key} className={`border rounded-xl p-4 transition-all ${
                  scores[c.key] > 0 ? 'border-primary-200 bg-primary-50/30 shadow-sm' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <p className="text-sm font-medium text-gray-800 mb-3 flex items-start gap-2">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex-shrink-0 mt-0.5">
                      {c.numero}
                    </span>
                    <span>{c.pergunta}</span>
                  </p>
                  <div className="flex flex-wrap gap-2 ml-9">
                    {niveis.map(n => {
                      const isSelected = scores[c.key] === n.value
                      return (
                        <button
                          key={n.value}
                          type="button"
                          onClick={() => setScores(p => ({ ...p, [c.key]: n.value }))}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium border-2 transition-all ${
                            isSelected
                              ? `${n.color} text-white border-transparent shadow-md scale-105`
                              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:shadow-sm'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? 'border-white' : 'border-gray-300'
                          }`}>
                            {isSelected && <span className="w-2 h-2 rounded-full bg-white"></span>}
                          </span>
                          {n.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Section 4: Result Preview */}
            {filledCount > 0 && (
              <div className="mx-6 mb-4">
                <div className={`rounded-xl p-5 border-2 ${
                  avalMedia >= 4.5 ? 'border-green-300 bg-green-50' :
                  avalMedia >= 3.5 ? 'border-blue-300 bg-blue-50' :
                  avalMedia >= 2.5 ? 'border-yellow-300 bg-yellow-50' :
                  avalMedia >= 1.5 ? 'border-orange-300 bg-orange-50' :
                  'border-red-300 bg-red-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Resultado da Avaliacao</p>
                      <div className="flex items-baseline gap-3">
                        <span className="text-4xl font-bold text-gray-800">{avalMedia.toFixed(2)}</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getClassificacaoStyle(getClassificacao(avalMedia))}`}>
                          {getClassificacao(avalMedia)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{filledCount}/{criterios.length} criterios</p>
                      <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                        <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${(filledCount / criterios.length) * 100}%` }}></div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-6 gap-2">
                    {criterios.map(c => (
                      <div key={c.key} className={`text-center rounded-lg p-2 ${scores[c.key] > 0 ? 'bg-white/60' : 'bg-white/30'}`}>
                        <div className={`text-sm font-bold ${scores[c.key] > 0 ? 'text-gray-700' : 'text-gray-300'}`}>
                          {scores[c.key] > 0 ? scores[c.key] : '-'}
                        </div>
                        <div className="text-[10px] text-gray-400">Q{c.numero}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Section 5: Observations */}
            <div className="px-6 pb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Observacoes</label>
              <textarea
                value={observacoes}
                onChange={e => setObservacoes(e.target.value)}
                rows={3}
                placeholder="Comentarios adicionais sobre o desempenho do fornecedor..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>

            {/* Section 6: Submit */}
            <div className="px-6 py-4 bg-gray-50 rounded-b-xl border-t border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  {submitting ? 'A submeter...' : 'Submeter Avaliacao'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  Limpar
                </button>
              </div>
              <div className="text-xs text-gray-400 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {new Date().toLocaleDateString('pt-AO')}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB: Historico */}
      {tab === 'historico' && (
        <div>
          {todasAvaliacoes.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-gray-400 text-lg">Nenhuma avaliacao registada</p>
              <p className="text-gray-400 text-sm mt-1">Preencha o questionario para registar a primeira avaliacao</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Summary cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <p className="text-xs text-gray-500">Total de Avaliacoes</p>
                  <p className="text-2xl font-bold text-gray-800">{todasAvaliacoes.length}</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <p className="text-xs text-gray-500">Media Geral</p>
                  <p className="text-2xl font-bold text-primary-700">
                    {(todasAvaliacoes.reduce((s, a) => s + Number(a.media), 0) / todasAvaliacoes.length).toFixed(2)}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <p className="text-xs text-gray-500">Fornecedores Avaliados</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {new Set(todasAvaliacoes.map(a => a.fornecedor_id)).size}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <p className="text-xs text-gray-500">Avaliadores</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {new Set(todasAvaliacoes.map(a => a.avaliador_id)).size}
                  </p>
                </div>
              </div>

              {/* Evaluation list */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Data</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Fornecedor</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Avaliador</th>
                        {criterios.map(c => (
                          <th key={c.key} className="px-2 py-3 text-center text-xs font-semibold text-gray-600" title={c.pergunta}>
                            Q{c.numero}
                          </th>
                        ))}
                        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Media</th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Classificacao</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {todasAvaliacoes.map(av => (
                        <tr key={av.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{av.data_avaliacao}</td>
                          <td className="px-4 py-3 font-medium text-gray-800">{av.fornecedor_nome}</td>
                          <td className="px-4 py-3 text-gray-600">
                            {av.avaliador_nome}
                            {av.area_avaliadora && <span className="text-xs text-gray-400 block">{av.area_avaliadora}</span>}
                          </td>
                          {criterios.map(c => {
                            const val = av[c.key]
                            return (
                              <td key={c.key} className="px-2 py-3 text-center">
                                <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-xs font-bold text-white ${
                                  val >= 4 ? 'bg-green-500' : val >= 3 ? 'bg-yellow-500' : val >= 2 ? 'bg-orange-500' : 'bg-red-500'
                                }`}>
                                  {val}
                                </span>
                              </td>
                            )
                          })}
                          <td className="px-4 py-3 text-center font-bold text-gray-800">{av.media}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getClassificacaoStyle(av.classificacao)}`}>
                              {av.classificacao}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
