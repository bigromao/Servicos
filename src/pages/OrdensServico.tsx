import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Plus, Check, Wrench, Trash, Car, User, ClipboardList, Pencil } from 'lucide-react'
import { FormCard, FormSection } from '@/components/FormComponents'
import { Badge } from "@/components/ui/badge"
import ResponsiveTable from '@/components/ResponsiveTable'

interface OS {
  id: number
  numero_os: string
  concessionaria: { nome: string }
  tecnico: { nome: string }
  data_servico: string
  status: string
  veiculo_modelo: string
  veiculo_placa: string
  cliente_nome: string
  criador?: { id: number; nome: string }
}

interface OSItemDraft {
    pelicula_id: number
    quantidade: number
    area_aplicada: string
}

export default function OrdensServico() {
  const { token, user } = useAuth()
  const [osList, setOsList] = useState<OS[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const fieldClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const selectClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const sectionHeaderClass = 'rounded-none bg-transparent border-0 border-b border-slate-200 px-0 py-2'
  const sectionTitleClass = 'text-[#036fab]'
  const sectionContentClass = 'px-2'
  const itemFieldClass = 'h-10 bg-white border-slate-300 shadow-sm text-sm focus-visible:ring-[#036fab]'
  
  // Data
  const [concessionarias, setConcessionarias] = useState<any[]>([])
  const [tecnicos, setTecnicos] = useState<any[]>([])
  const [peliculas, setPeliculas] = useState<any[]>([])

  // Form State
  const [selectedConcessionaria, setSelectedConcessionaria] = useState('')
  const [selectedTecnico, setSelectedTecnico] = useState('')
  const [dataServico, setDataServico] = useState(new Date().toISOString().split('T')[0])
  
  const [veiculo, setVeiculo] = useState({ marca: '', modelo: '', placa: '', ano: '', cor: '' })
  const [cliente, setCliente] = useState({ nome: '', telefone: '' })
  
  const [itens, setItens] = useState<OSItemDraft[]>([])

  const isEditing = editingId !== null

  const fetchData = async () => {
    try {
        const [osRes, concRes, tecRes, pelRes] = await Promise.all([
            fetch('/api/ordens-servico', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/concessionarias', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/cadastros/tecnicos', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/cadastros/peliculas', { headers: { Authorization: `Bearer ${token}` } })
        ])
        
        if (osRes.ok) setOsList((await osRes.json()).data)
        if (concRes.ok) setConcessionarias((await concRes.json()).data)
        if (tecRes.ok) setTecnicos((await tecRes.json()).data)
        if (pelRes.ok) setPeliculas((await pelRes.json()).data)

    } catch (e) {
        console.error(e)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAddItem = () => {
      setItens([...itens, { pelicula_id: 0, quantidade: 1, area_aplicada: '' }])
  }

  const handleRemoveItem = (index: number) => {
      const newItens = [...itens]
      newItens.splice(index, 1)
      setItens(newItens)
  }

  const updateItem = (index: number, field: keyof OSItemDraft, value: any) => {
      const newItens = [...itens]
      newItens[index] = { ...newItens[index], [field]: value }
      setItens(newItens)
  }

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      
      if (!selectedConcessionaria) return alert('Selecione uma concessionária')
      if (!selectedTecnico) return alert('Selecione um técnico')
      if (itens.length === 0) return alert('Adicione pelo menos um item')

      try {
          const url = isEditing ? `/api/ordens-servico/${editingId}` : '/api/ordens-servico'
          const response = await fetch(url, {
              method: isEditing ? 'PUT' : 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
              },
              body: JSON.stringify({
                  concessionaria_id: Number(selectedConcessionaria),
                  tecnico_id: Number(selectedTecnico),
                  data_servico: dataServico,
                  veiculo: {
                      ...veiculo,
                      ano: veiculo.ano ? Number(veiculo.ano) : undefined
                  },
                  cliente,
                  itens: itens.map(i => ({
                      pelicula_id: Number(i.pelicula_id),
                      quantidade: Number(i.quantidade),
                      area_aplicada: i.area_aplicada
                  }))
              })
          })

          if (response.ok) {
              setIsCreating(false)
              setEditingId(null)
              setItens([])
              setVeiculo({ marca: '', modelo: '', placa: '', ano: '', cor: '' })
              setCliente({ nome: '', telefone: '' })
              setSelectedConcessionaria('')
              setSelectedTecnico('')
              fetchData()
          } else {
              const err = await response.json()
              alert(err.message || 'Erro ao criar OS')
          }
      } catch (e) {
          console.error(e)
      }
  }

  const startEdit = async (id: number) => {
    try {
      const response = await fetch(`/api/ordens-servico/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const res = await response.json()
      const os = res.data

      setEditingId(id)
      setIsCreating(true)
      setSelectedConcessionaria(String(os.concessionaria_id ?? ''))
      setSelectedTecnico(String(os.tecnico_id ?? ''))
      setDataServico(String(os.data_servico).slice(0, 10))
      setVeiculo({
        marca: os.veiculo_marca ?? '',
        modelo: os.veiculo_modelo ?? '',
        placa: os.veiculo_placa ?? '',
        ano: os.veiculo_ano ? String(os.veiculo_ano) : '',
        cor: os.veiculo_cor ?? '',
      })
      setCliente({
        nome: os.cliente_nome ?? '',
        telefone: os.cliente_telefone ?? '',
      })
      setItens(
        (os.itens ?? []).map((i: any) => ({
          pelicula_id: Number(i.pelicula_id),
          quantidade: Number(i.quantidade),
          area_aplicada: i.area_aplicada ?? '',
        }))
      )
    } catch (e) {
      console.error(e)
      alert('Erro ao carregar OS para edição')
    }
  }

  const handleConcluir = async (id: number) => {
      if (!confirm('Deseja concluir esta OS? Isso irá baixar o estoque da concessionária.')) return

      try {
          const response = await fetch(`/api/ordens-servico/${id}/concluir`, {
              method: 'PUT',
              headers: { Authorization: `Bearer ${token}` }
          })
          
          if (response.ok) {
              fetchData()
          } else {
              const err = await response.json()
              alert(err.message || 'Erro ao concluir OS')
          }
      } catch (e) {
          console.error(e)
      }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'agendada': return <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200">Agendada</Badge>
      case 'concluida': return <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200">Concluída</Badge>
      case 'cancelada': return <Badge variant="secondary" className="bg-red-100 text-red-800 hover:bg-red-200">Cancelada</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Wrench className="w-8 h-8 text-primary" />
            Ordens de Serviço
          </h1>
          <p className="text-slate-500">Gerenciamento de serviços executados</p>
        </div>
        {!isCreating && (
          <Button
            onClick={() => {
              setEditingId(null)
              setItens([])
              setVeiculo({ marca: '', modelo: '', placa: '', ano: '', cor: '' })
              setCliente({ nome: '', telefone: '' })
              setSelectedConcessionaria('')
              setSelectedTecnico('')
              setIsCreating(true)
            }}
            variant="success"
          >
            <Plus className="w-4 h-4 mr-2" /> Nova OS
          </Button>
        )}
      </div>

      {!isCreating ? (
        <div className="bg-white rounded-lg border shadow-sm">
            <ResponsiveTable
              data={osList}
              rowKey={(row) => row.id}
              emptyText="Nenhuma OS encontrada."
              mobileTitle={(row) => row.numero_os}
              mobileSubtitle={(row) => row.concessionaria?.nome}
              columns={[
                { header: 'Número OS', cell: (row) => <span className="font-medium">{row.numero_os}</span>, hideOnMobile: true },
                { header: 'Status', cell: (row) => getStatusBadge(row.status) },
                { header: 'Concessionária', cell: (row) => row.concessionaria?.nome || '-', hideOnMobile: true },
                { header: 'Técnico', cell: (row) => row.tecnico?.nome || '-', mobileLabel: 'Técnico' },
                { header: 'Data', cell: (row) => new Date(row.data_servico).toLocaleDateString(), mobileLabel: 'Data' },
                {
                  header: 'Veículo / Cliente',
                  cell: (row) => (
                    <div className="flex flex-col">
                      <span className="font-medium">{row.veiculo_modelo} - {row.veiculo_placa}</span>
                      <span className="text-xs text-slate-500">{row.cliente_nome}</span>
                    </div>
                  ),
                  mobileLabel: 'Veículo/Cliente',
                },
              ]}
              actions={(row) => (
                <div className="flex justify-end gap-2">
                  {row.status === 'agendada' && (user?.tipo === 'admin' || user?.tipo === 'gerente' || user?.tipo === 'tecnico' || row.criador?.id === user?.id) && (
                    <Button size="sm" variant="outline" onClick={() => startEdit(row.id)}>
                      <Pencil className="mr-2 h-4 w-4" /> Editar
                    </Button>
                  )}
                  {row.status === 'agendada' && (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleConcluir(row.id)}
                    >
                      <Check className="mr-2 h-4 w-4" /> Concluir
                    </Button>
                  )}
                </div>
              )}
            />
        </div>
      ) : (
        <FormCard 
            title={isEditing ? 'Editar Ordem de Serviço' : 'Cadastro de Ordem de Serviço'} 
            description={undefined}
            icon={<Wrench className="w-5 h-5 text-[#036fab]" />}
            iconWrapperClassName="p-0 bg-transparent"
            headerClassName="border-b-0"
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsCreating(false)
              setEditingId(null)
              setItens([])
              setVeiculo({ marca: '', modelo: '', placa: '', ano: '', cor: '' })
              setCliente({ nome: '', telefone: '' })
              setSelectedConcessionaria('')
              setSelectedTecnico('')
            }}
            actionsClassName="justify-start"
            cancelVariant="secondary"
        >
            <FormSection
              title="Dados Gerais"
              icon={<ClipboardList className="w-5 h-5 text-[#036fab]" />}
              headerClassName={sectionHeaderClass}
              titleClassName={sectionTitleClass}
              contentClassName={sectionContentClass}
              gridClassName="md:grid-cols-3 gap-4"
            >
                <div className="space-y-2">
                    <Label>Concessionária</Label>
                    <Select
                      value={selectedConcessionaria}
                      onChange={(e) => setSelectedConcessionaria(e.target.value)}
                      required
                      className={selectClass}
                    >
                        <option value="">Selecione...</option>
                        {concessionarias.map(c => (
                            <option key={c.id} value={c.id}>{c.nome}</option>
                        ))}
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Técnico</Label>
                    <Select
                      value={selectedTecnico}
                      onChange={(e) => setSelectedTecnico(e.target.value)}
                      required
                      className={selectClass}
                    >
                        <option value="">Selecione...</option>
                        {tecnicos.map(t => (
                            <option key={t.id} value={t.id}>{t.nome}</option>
                        ))}
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Data do Serviço</Label>
                    <Input type="date" value={dataServico} onChange={e => setDataServico(e.target.value)} required className={fieldClass} />
                </div>
            </FormSection>

            <FormSection
              title="Veículo"
              icon={<Car className="w-5 h-5 text-[#036fab]" />}
              headerClassName={sectionHeaderClass}
              titleClassName={sectionTitleClass}
              contentClassName={sectionContentClass}
              gridClassName="md:grid-cols-3 gap-4"
            >
                <div className="space-y-2">
                    <Label>Marca</Label>
                    <Input placeholder="Ex: Toyota" value={veiculo.marca} onChange={e => setVeiculo({...veiculo, marca: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Modelo</Label>
                    <Input placeholder="Ex: Corolla" value={veiculo.modelo} onChange={e => setVeiculo({...veiculo, modelo: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Placa</Label>
                    <Input placeholder="ABC-1234" value={veiculo.placa} onChange={e => setVeiculo({...veiculo, placa: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Ano</Label>
                    <Input type="number" placeholder="Ex: 2024" value={veiculo.ano} onChange={e => setVeiculo({...veiculo, ano: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Cor</Label>
                    <Input placeholder="Ex: Prata" value={veiculo.cor} onChange={e => setVeiculo({...veiculo, cor: e.target.value})} className={fieldClass} />
                </div>
            </FormSection>

            <FormSection
              title="Cliente"
              icon={<User className="w-5 h-5 text-[#036fab]" />}
              headerClassName={sectionHeaderClass}
              titleClassName={sectionTitleClass}
              contentClassName={sectionContentClass}
              gridClassName="md:grid-cols-2 gap-4"
            >
                <div className="space-y-2">
                    <Label>Nome do Cliente</Label>
                    <Input placeholder="Nome completo" value={cliente.nome} onChange={e => setCliente({...cliente, nome: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Telefone</Label>
                    <Input placeholder="(00) 00000-0000" value={cliente.telefone} onChange={e => setCliente({...cliente, telefone: e.target.value})} className={fieldClass} />
                </div>
            </FormSection>

            <FormSection
              title="Serviços (Películas)"
              icon={<Wrench className="w-5 h-5 text-[#036fab]" />}
              headerClassName={sectionHeaderClass}
              titleClassName={sectionTitleClass}
              contentClassName={sectionContentClass}
              gridClassName="md:grid-cols-1 gap-4"
            >
                <div className="space-y-4">
                    {itens.map((item, index) => (
                        <div key={index} className="flex gap-4 items-end bg-slate-50 p-3 rounded-lg border">
                            <div className="flex-1 space-y-2">
                                <Label className="text-xs">Película</Label>
                                <Select
                                    className={itemFieldClass}
                                    value={item.pelicula_id}
                                    onChange={(e) => updateItem(index, 'pelicula_id', Number(e.target.value))}
                                >
                                    <option value={0}>Selecione...</option>
                                    {peliculas.map(p => (
                                        <option key={p.id} value={p.id}>{p.nome}</option>
                                    ))}
                                </Select>
                            </div>
                            <div className="w-24 space-y-2">
                                <Label className="text-xs">Qtd</Label>
                                <Input 
                                    type="number" min="1" className={itemFieldClass}
                                    value={item.quantidade} 
                                    onChange={(e) => updateItem(index, 'quantidade', Number(e.target.value))} 
                                />
                            </div>
                            <div className="flex-1 space-y-2">
                                <Label className="text-xs">Área Aplicada</Label>
                                <Input 
                                    placeholder="Ex: Vidros laterais" className={itemFieldClass}
                                    value={item.area_aplicada} 
                                    onChange={(e) => updateItem(index, 'area_aplicada', e.target.value)} 
                                />
                            </div>
                            <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveItem(index)} className="h-9 w-9 text-red-500 hover:text-red-700 hover:bg-red-50">
                                <Trash size={18} />
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={handleAddItem} className="w-full border-dashed border-2">
                        <Plus size={16} className="mr-2" /> Adicionar Serviço
                    </Button>
                </div>
            </FormSection>
        </FormCard>
      )}
    </div>
  )
}
