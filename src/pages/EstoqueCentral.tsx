import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Plus, Minus, Package } from 'lucide-react'
import { Badge } from "@/components/ui/badge"
import ResponsiveTable from '@/components/ResponsiveTable'

interface EstoqueItem {
  id: number
  pelicula: {
    nome: string
    codigo: string
    id: number
  }
  quantidade: number
  quantidade_minima: number
  quantidade_maxima: number
  status: string
  localizacao: string
  ultima_atualizacao: string
}

export default function EstoqueCentral() {
  const { token } = useAuth()
  const [estoque, setEstoque] = useState<EstoqueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<EstoqueItem | null>(null)
  
  // Form states
  const [tipoMovimentacao, setTipoMovimentacao] = useState<'entrada' | 'saida'>('entrada')
  const [quantidade, setQuantidade] = useState(1)
  const [motivo, setMotivo] = useState('')

  const fetchEstoque = async () => {
    try {
      const response = await fetch('/api/estoque-central', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setEstoque(data.data)
    } catch (error) {
      console.error('Erro ao buscar estoque:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEstoque()
  }, [])

  const handleMovimentacao = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedItem) return

    try {
      const response = await fetch('/api/estoque-central/movimentacao', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          pelicula_id: selectedItem.pelicula.id, 
          tipo: tipoMovimentacao,
          quantidade: Number(quantidade),
          motivo,
        }),
      })

      if (response.ok) {
        setShowModal(false)
        setQuantidade(1)
        setMotivo('')
        fetchEstoque()
      } else {
        alert('Erro ao registrar movimentação')
      }
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  const openModal = (item: EstoqueItem, tipo: 'entrada' | 'saida') => {
    setSelectedItem(item)
    setTipoMovimentacao(tipo)
    setShowModal(true)
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'critico': return <Badge variant="destructive">Crítico</Badge>
      case 'baixo': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Baixo</Badge>
      case 'excesso': return <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200">Excesso</Badge>
      default: return <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200">Normal</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Package className="w-8 h-8 text-primary" />
                Estoque Central
            </h1>
            <p className="text-slate-500">Gerenciamento de filmes e películas</p>
        </div>
        <Button onClick={fetchEstoque} variant="outline">
            Atualizar Lista
        </Button>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-slate-50 flex items-center gap-4">
            <div className="flex-1">
                <Label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Pesquisar Película</Label>
                <Input placeholder="Digite o nome ou código..." className="bg-white" />
            </div>
            <div className="w-48">
                <Label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Filtrar por Status</Label>
                <Select>
                  <option value="">Todos</option>
                  <option value="normal">Normal</option>
                  <option value="baixo">Baixo</option>
                  <option value="critico">Crítico</option>
                </Select>
            </div>
        </div>
        <ResponsiveTable
          data={estoque}
          rowKey={(row) => row.id}
          emptyText="Nenhum registro encontrado."
          mobileTitle={(row) => row.pelicula.nome}
          mobileSubtitle={(row) => row.pelicula.codigo}
          columns={[
            {
              header: 'Película / Código',
              cell: (row) => (
                <div>
                  <div className="font-bold text-slate-800 text-base">{row.pelicula.nome}</div>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">{row.pelicula.codigo}</div>
                </div>
              ),
              hideOnMobile: true,
            },
            { header: 'Status', cell: (row) => getStatusBadge(row.status) },
            { header: 'Localização', cell: (row) => row.localizacao || '-', mobileLabel: 'Localização' },
            {
              header: 'Min / Max',
              className: 'text-center',
              cell: (row) => <span className="text-slate-500">{row.quantidade_minima} / {row.quantidade_maxima}</span>,
              mobileLabel: 'Min/Max',
            },
            {
              header: 'Quantidade',
              className: 'text-right',
              cell: (row) => <span className="text-lg font-bold text-slate-800">{row.quantidade}</span>,
              mobileLabel: 'Qtd',
            },
          ]}
          actionsHeader="Operações"
          actions={(row) => (
            <div className="flex justify-end gap-2">
              <Button size="sm" className="h-8" onClick={() => openModal(row, 'entrada')}>
                <Plus size={14} className="mr-1" /> Entrada
              </Button>
              <Button size="sm" variant="destructive" className="h-8" onClick={() => openModal(row, 'saida')}>
                <Minus size={14} className="mr-1" /> Saída
              </Button>
            </div>
          )}
        />
      </div>

      {showModal && selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>
                Registrar {tipoMovimentacao === 'entrada' ? 'Entrada' : 'Saída'} - {selectedItem.pelicula.nome}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleMovimentacao} className="space-y-4">
                <div>
                  <Label>Quantidade</Label>
                  <Input 
                    type="number" 
                    min="1" 
                    value={quantidade} 
                    onChange={(e) => setQuantidade(Number(e.target.value))}
                    required 
                  />
                </div>
                <div>
                  <Label>Motivo</Label>
                  <Input 
                    value={motivo} 
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Ex: Compra de fornecedor, Ajuste..."
                    required 
                  />
                </div>
                <div className="flex gap-2 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" variant={tipoMovimentacao === 'entrada' ? 'default' : 'destructive'}>
                    Confirmar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
