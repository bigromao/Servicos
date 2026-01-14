import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Plus, Trash, Eye, ShoppingCart, Calendar, Pencil } from 'lucide-react'
import { FormCard, FormSection } from '@/components/FormComponents'
import { Badge } from "@/components/ui/badge"
import ResponsiveTable from '@/components/ResponsiveTable'

interface Pedido {
  id: number
  numero_pedido: string
  concessionaria: { nome: string }
  data_pedido: string
  status: string
  valor_total: number
  criador: { id: number; nome: string }
}

interface PedidoItemDraft {
    pelicula_id: number
    quantidade: number
    preco_unitario: number
    desconto_percentual: number
}

export default function Pedidos() {
  const { token, user } = useAuth()
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const fieldClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const selectClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const sectionHeaderClass = 'rounded-none bg-transparent border-0 border-b border-slate-200 px-0 py-2'
  const sectionTitleClass = 'text-[#036fab]'
  const sectionContentClass = 'px-2'
  const itemFieldClass = 'h-10 bg-white border-slate-300 shadow-sm text-sm focus-visible:ring-[#036fab]'
  
  // Data for form
  const [concessionarias, setConcessionarias] = useState<any[]>([])
  const [peliculas, setPeliculas] = useState<any[]>([])

  // Form State
  const [selectedConcessionaria, setSelectedConcessionaria] = useState('')
  const [dataEntrega, setDataEntrega] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [itens, setItens] = useState<PedidoItemDraft[]>([])

  const isEditing = editingId !== null

  const fetchData = async () => {
    try {
        const [pedidosRes, concRes, pelRes] = await Promise.all([
            fetch('/api/pedidos', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/concessionarias', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/cadastros/peliculas', { headers: { Authorization: `Bearer ${token}` } })
        ])
        
        if (pedidosRes.ok) setPedidos((await pedidosRes.json()).data)
        if (concRes.ok) setConcessionarias((await concRes.json()).data)
        if (pelRes.ok) setPeliculas((await pelRes.json()).data)

    } catch (e) {
        console.error(e)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAddItem = () => {
      setItens([...itens, { pelicula_id: 0, quantidade: 1, preco_unitario: 0, desconto_percentual: 0 }])
  }

  const handleRemoveItem = (index: number) => {
      const newItens = [...itens]
      newItens.splice(index, 1)
      setItens(newItens)
  }

  const updateItem = (index: number, field: keyof PedidoItemDraft, value: any) => {
      const newItens = [...itens]
      newItens[index] = { ...newItens[index], [field]: value }
      
      // Auto update price if pelicula changes
      if (field === 'pelicula_id') {
          const pelicula = peliculas.find(p => p.id === Number(value))
          if (pelicula) {
              newItens[index].preco_unitario = Number(pelicula.preco_unitario)
          }
      }
      
      setItens(newItens)
  }

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      
      // Validate
      if (!selectedConcessionaria) return alert('Selecione uma concessionária')
      if (itens.length === 0) return alert('Adicione pelo menos um item')
      if (itens.some(i => i.pelicula_id === 0)) return alert('Selecione a película para todos os itens')

      try {
          const url = isEditing ? `/api/pedidos/${editingId}` : '/api/pedidos'
          const response = await fetch(url, {
              method: isEditing ? 'PUT' : 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
              },
              body: JSON.stringify({
                  concessionaria_id: Number(selectedConcessionaria),
                  data_entrega_prevista: dataEntrega || undefined,
                  observacoes,
                  itens: itens.map(i => ({
                      pelicula_id: Number(i.pelicula_id),
                      quantidade: Number(i.quantidade),
                      preco_unitario: Number(i.preco_unitario),
                      desconto_percentual: Number(i.desconto_percentual)
                  }))
              })
          })

          if (response.ok) {
              setIsCreating(false)
              setEditingId(null)
              setItens([])
              setSelectedConcessionaria('')
              setDataEntrega('')
              setObservacoes('')
              fetchData()
          } else {
              const err = await response.json().catch(() => null)
              alert(err?.message || 'Erro ao salvar pedido')
          }
      } catch (e) {
          console.error(e)
      }
  }

  const startEdit = async (id: number) => {
    try {
      const response = await fetch(`/api/pedidos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const res = await response.json()
      const pedido = res.data
      setEditingId(id)
      setIsCreating(true)
      setSelectedConcessionaria(String(pedido.concessionaria_id ?? ''))
      setDataEntrega(pedido.data_entrega_prevista ? String(pedido.data_entrega_prevista).slice(0, 10) : '')
      setObservacoes(pedido.observacoes ?? '')
      setItens(
        (pedido.itens ?? []).map((i: any) => ({
          pelicula_id: Number(i.pelicula_id),
          quantidade: Number(i.quantidade),
          preco_unitario: Number(i.preco_unitario),
          desconto_percentual: Number(i.desconto_percentual ?? 0),
        }))
      )
    } catch (e) {
      console.error(e)
      alert('Erro ao carregar pedido para edição')
    }
  }

  const handleAprovar = async (id: number) => {
      if (!confirm('Tem certeza que deseja aprovar este pedido?')) return

      try {
          const response = await fetch(`/api/pedidos/${id}/aprovar`, {
              method: 'PUT',
              headers: { Authorization: `Bearer ${token}` }
          })
          if (response.ok) {
              fetchData()
          } else {
              const err = await response.json()
              alert(err.message || 'Erro ao aprovar')
          }
      } catch (e) {
          console.error(e)
      }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pendente': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pendente</Badge>
      case 'aprovado': return <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200">Aprovado</Badge>
      case 'faturado': return <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200">Faturado</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ShoppingCart className="w-8 h-8 text-primary" />
            Pedidos
          </h1>
          <p className="text-slate-500">Gerenciamento de pedidos de estoque</p>
        </div>
        {!isCreating && (
          <Button
            onClick={() => {
              setEditingId(null)
              setItens([])
              setSelectedConcessionaria('')
              setDataEntrega('')
              setObservacoes('')
              setIsCreating(true)
            }}
            variant="success"
          >
            <Plus className="w-4 h-4 mr-2" /> Novo Pedido
          </Button>
        )}
      </div>

      {!isCreating ? (
        <div className="bg-white rounded-lg border shadow-sm">
            <ResponsiveTable
              data={pedidos}
              rowKey={(row) => row.id}
              emptyText="Nenhum pedido encontrado."
              mobileTitle={(row) => row.numero_pedido}
              mobileSubtitle={(row) => row.concessionaria?.nome}
              columns={[
                { header: 'Número', cell: (row) => <span className="font-medium">{row.numero_pedido}</span>, hideOnMobile: true },
                { header: 'Status', cell: (row) => getStatusBadge(row.status) },
                { header: 'Concessionária', cell: (row) => row.concessionaria?.nome || '-', hideOnMobile: true },
                { header: 'Data Pedido', cell: (row) => new Date(row.data_pedido).toLocaleDateString(), mobileLabel: 'Data' },
                { header: 'Criador', cell: (row) => row.criador?.nome || '-', mobileLabel: 'Criador' },
                {
                  header: 'Valor Total',
                  className: 'text-right',
                  cell: (row) => <span className="font-bold text-slate-700">R$ {Number(row.valor_total).toFixed(2)}</span>,
                  mobileLabel: 'Valor',
                },
              ]}
              actions={(row) => (
                <div className="flex justify-end gap-2">
                  {row.status === 'pendente' && (user?.tipo === 'admin' || user?.tipo === 'gerente' || row.criador?.id === user?.id) && (
                    <Button size="sm" variant="outline" onClick={() => startEdit(row.id)}>
                      <Pencil className="w-4 h-4 mr-2" /> Editar
                    </Button>
                  )}
                  {row.status === 'pendente' && (user?.tipo === 'admin' || user?.tipo === 'gerente') && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAprovar(row.id)}
                    >
                      Aprovar
                    </Button>
                  )}
                </div>
              )}
            />
        </div>
      ) : (
        <FormCard 
            title={isEditing ? 'Editar Pedido' : 'Cadastro de Pedido'} 
            description={undefined}
            icon={<ShoppingCart className="w-5 h-5 text-[#036fab]" />}
            iconWrapperClassName="p-0 bg-transparent"
            headerClassName="border-b-0"
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsCreating(false)
              setEditingId(null)
              setItens([])
              setSelectedConcessionaria('')
              setDataEntrega('')
              setObservacoes('')
            }}
            actionsClassName="justify-start"
            cancelVariant="secondary"
        >
            <FormSection
              title="Dados Gerais"
              icon={<Calendar className="w-5 h-5 text-[#036fab]" />}
              headerClassName={sectionHeaderClass}
              titleClassName={sectionTitleClass}
              contentClassName={sectionContentClass}
              gridClassName="md:grid-cols-2 gap-4"
            >
                <div className="space-y-2">
                    <Label>Concessionária</Label>
                    <Select
                      value={selectedConcessionaria}
                      onChange={(e) => setSelectedConcessionaria(e.target.value)}
                      className={selectClass}
                    >
                        <option value="">Selecione...</option>
                        {concessionarias.map(c => (
                            <option key={c.id} value={c.id}>{c.nome}</option>
                        ))}
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Entrega Prevista</Label>
                    <Input type="date" value={dataEntrega} onChange={e => setDataEntrega(e.target.value)} className={fieldClass} />
                </div>
                <div className="md:col-span-2 space-y-2">
                    <Label>Observações</Label>
                    <Input
                      value={observacoes}
                      onChange={e => setObservacoes(e.target.value)}
                      placeholder="Observações adicionais sobre o pedido..."
                      className={fieldClass}
                    />
                </div>
            </FormSection>

            <FormSection
              title="Itens do Pedido"
              icon={<ShoppingCart className="w-5 h-5 text-[#036fab]" />}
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
                            <div className="w-28 space-y-2">
                                <Label className="text-xs">Preço Unit.</Label>
                                <div className="relative">
                                    <span className="absolute left-2 top-2 text-xs">R$</span>
                                    <Input 
                                        type="number" disabled className={`pl-6 bg-slate-100 ${itemFieldClass}`}
                                        value={item.preco_unitario} 
                                    />
                                </div>
                            </div>
                            <div className="w-24 space-y-2">
                                <Label className="text-xs">Desc %</Label>
                                <Input 
                                    type="number" min="0" max="100" className={itemFieldClass}
                                    value={item.desconto_percentual} 
                                    onChange={(e) => updateItem(index, 'desconto_percentual', Number(e.target.value))} 
                                />
                            </div>
                            <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveItem(index)} className="h-9 w-9 text-red-500 hover:text-red-700 hover:bg-red-50">
                                <Trash size={18} />
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={handleAddItem} className="w-full border-dashed border-2">
                        <Plus size={16} className="mr-2" /> Adicionar Item
                    </Button>
                </div>
            </FormSection>
        </FormCard>
      )}
    </div>
  )
}
