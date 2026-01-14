import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import ResponsiveTable from '@/components/ResponsiveTable'
import { ArrowLeftRight } from 'lucide-react'

export default function RelatorioMovimentacoes() {
  const { token } = useAuth()
  const [data, setData] = useState<any[]>([])
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [tipoMov, setTipoMov] = useState('')
  const [tipoEstoque, setTipoEstoque] = useState('')
  const [concessionariaId, setConcessionariaId] = useState('')
  const [peliculaId, setPeliculaId] = useState('')
  const [usuarioId, setUsuarioId] = useState('')
  const [motivo, setMotivo] = useState('')
  const [origem, setOrigem] = useState('')
  const [concessionarias, setConcessionarias] = useState<any[]>([])
  const [peliculas, setPeliculas] = useState<any[]>([])
  const [usuarios, setUsuarios] = useState<any[]>([])

  const fetchRelatorio = async () => {
    try {
      const params = new URLSearchParams()
      if (inicio) params.set('inicio', inicio)
      if (fim) params.set('fim', fim)
      if (tipoMov) params.set('tipo_movimentacao', tipoMov)
      if (tipoEstoque) params.set('tipo_estoque', tipoEstoque)
      if (concessionariaId) params.set('concessionaria_id', concessionariaId)
      if (peliculaId) params.set('pelicula_id', peliculaId)
      if (usuarioId) params.set('usuario_id', usuarioId)
      if (motivo.trim()) params.set('motivo', motivo.trim())
      if (origem) params.set('origem', origem)

      const url = `/api/relatorios/movimentacoes?${params.toString()}`
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const res = await response.json()
      setData(res.data)
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  const fetchFiltroData = async () => {
    try {
      const [concRes, pelRes, userRes] = await Promise.all([
        fetch('/api/concessionarias', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/cadastros/peliculas', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/cadastros/usuarios', { headers: { Authorization: `Bearer ${token}` } }),
      ])

      if (concRes.ok) setConcessionarias((await concRes.json()).data)
      if (pelRes.ok) setPeliculas((await pelRes.json()).data)
      if (userRes.ok) setUsuarios((await userRes.json()).data)
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  useEffect(() => {
    fetchFiltroData()
    fetchRelatorio()
  }, [])

  const limpar = () => {
    setInicio('')
    setFim('')
    setTipoMov('')
    setTipoEstoque('')
    setConcessionariaId('')
    setPeliculaId('')
    setUsuarioId('')
    setMotivo('')
    setOrigem('')
    setTimeout(fetchRelatorio, 0)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ArrowLeftRight className="w-8 h-8 text-primary" />
          Relatório de Movimentações
        </h1>
        <p className="text-slate-500">Movimentações de estoque por período.</p>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <Label>Data Início</Label>
            <Input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
          </div>
          <div>
            <Label>Data Fim</Label>
            <Input type="date" value={fim} onChange={(e) => setFim(e.target.value)} />
          </div>
          <div>
            <Label>Tipo de Movimento</Label>
            <Select value={tipoMov} onChange={(e) => setTipoMov(e.target.value)}>
              <option value="">Todos</option>
              <option value="entrada">Entrada</option>
              <option value="saida">Saída</option>
              <option value="transferencia">Transferência</option>
              <option value="ajuste">Ajuste</option>
              <option value="devolucao">Devolução</option>
            </Select>
          </div>
          <div>
            <Label>Tipo de Estoque</Label>
            <Select value={tipoEstoque} onChange={(e) => setTipoEstoque(e.target.value)}>
              <option value="">Todos</option>
              <option value="central">Central</option>
              <option value="concessionaria">Concessionária</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Label>Concessionária</Label>
            <Select value={concessionariaId} onChange={(e) => setConcessionariaId(e.target.value)}>
              <option value="">Todas</option>
              {concessionarias.map((c: any) => (
                <option key={c.id} value={String(c.id)}>
                  {c.nome}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Label>Película</Label>
            <Select value={peliculaId} onChange={(e) => setPeliculaId(e.target.value)}>
              <option value="">Todas</option>
              {peliculas.map((p: any) => (
                <option key={p.id} value={String(p.id)}>
                  {p.nome}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Label>Responsável</Label>
            <Select value={usuarioId} onChange={(e) => setUsuarioId(e.target.value)}>
              <option value="">Todos</option>
              {usuarios.map((u: any) => (
                <option key={u.id} value={String(u.id)}>
                  {u.nome}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label>Origem</Label>
            <Select value={origem} onChange={(e) => setOrigem(e.target.value)}>
              <option value="">Todas</option>
              <option value="pedido">Pedido</option>
              <option value="nf">NF</option>
              <option value="os">OS</option>
            </Select>
          </div>

          <div>
            <Label>Motivo contém</Label>
            <Input value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex: NF, OS, ajuste..." />
          </div>

          <div className="md:col-span-2 flex gap-2">
            <Button onClick={fetchRelatorio} className="flex-1">
              Filtrar
            </Button>
            <Button onClick={limpar} variant="secondary" className="flex-1">
              Limpar
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm">
        <ResponsiveTable
          data={data}
          rowKey={(row: any) => row.id}
          emptyText="Nenhum registro encontrado."
          mobileTitle={(row: any) => row.pelicula?.nome || 'Movimentação'}
          mobileSubtitle={(row: any) => new Date(row.created_at).toLocaleString()}
          columns={[
            { header: 'Data', cell: (row: any) => new Date(row.created_at).toLocaleString(), hideOnMobile: true },
            { header: 'Tipo', cell: (row: any) => <span className="capitalize">{row.tipo_estoque}</span>, mobileLabel: 'Tipo' },
            {
              header: 'Movimento',
              cell: (row: any) => (
                <span
                  className={`px-2 py-1 rounded text-xs capitalize ${
                    row.tipo_movimentacao === 'entrada'
                      ? 'bg-green-100 text-green-700'
                      : row.tipo_movimentacao === 'saida'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {row.tipo_movimentacao}
                </span>
              ),
              mobileLabel: 'Movimento',
            },
            { header: 'Película', cell: (row: any) => row.pelicula?.nome || '-', hideOnMobile: true },
            { header: 'Qtd', cell: (row: any) => <span className="font-bold">{row.quantidade}</span>, mobileLabel: 'Qtd' },
            { header: 'Motivo', cell: (row: any) => <span className="text-slate-500">{row.motivo || '-'}</span>, mobileLabel: 'Motivo' },
            { header: 'Resp.', cell: (row: any) => <span className="text-xs">{row.usuario?.nome || '-'}</span>, mobileLabel: 'Responsável' },
          ]}
        />
      </div>
    </div>
  )
}
