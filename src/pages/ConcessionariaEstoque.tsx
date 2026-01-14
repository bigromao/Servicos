import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

interface EstoqueItem {
  id: number
  pelicula: {
    nome: string
    codigo: string
  }
  quantidade: number
  status: string
  ultima_entrada: string
  ultima_saida: string
}

export default function ConcessionariaEstoque() {
  const { id } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const location = useLocation() as any
  const [estoque, setEstoque] = useState<EstoqueItem[]>([])

  useEffect(() => {
    const fetchEstoque = async () => {
      try {
        const response = await fetch(`/api/concessionarias/${id}/estoque`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await response.json()
        setEstoque(data.data)
      } catch (error) {
        console.error('Erro:', error)
      }
    }
    fetchEstoque()
  }, [id, token])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            const from = location?.state?.from
            if (typeof from === 'string' && from.startsWith('/')) {
              navigate(from)
              return
            }
            navigate('/concessionarias')
          }}
        >
          <ArrowLeft />
        </Button>
        <h1 className="text-2xl font-bold">Estoque da Concessionária</h1>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {estoque.length === 0 ? (
            <div className="text-center text-slate-500 py-10">Nenhum item em estoque.</div>
        ) : (
            estoque.map((item) => (
            <Card key={item.id}>
                <CardContent className="p-4 flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">{item.pelicula.nome}</span>
                        <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600 font-mono">
                            {item.pelicula.codigo}
                        </span>
                        {item.status === 'baixo' && (
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">Baixo</span>
                        )}
                    </div>
                    <div className="text-xs text-slate-500">
                        Última entrada: {item.ultima_entrada ? new Date(item.ultima_entrada).toLocaleDateString() : '-'}
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-3xl font-bold">{item.quantidade}</div>
                    <div className="text-xs text-slate-400">unidades</div>
                </div>
                </CardContent>
            </Card>
            ))
        )}
      </div>
    </div>
  )
}
