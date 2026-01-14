import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import ResponsiveTable from '@/components/ResponsiveTable'
import { TrendingUp } from 'lucide-react'

export default function RelatorioVendas() {
  const { token } = useAuth()
  const [data, setData] = useState<any[]>([])
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [status, setStatus] = useState<'faturado' | 'aprovado' | 'pendente'>('faturado')
  const [numeroPedido, setNumeroPedido] = useState('')
  const [concessionariaId, setConcessionariaId] = useState('')
  const [peliculaId, setPeliculaId] = useState('')
  const [valorMin, setValorMin] = useState('')
  const [valorMax, setValorMax] = useState('')
  const [concessionarias, setConcessionarias] = useState<any[]>([])
  const [peliculas, setPeliculas] = useState<any[]>([])

  const fetchRelatorio = async () => {
    try {
      const params = new URLSearchParams()
      if (inicio) params.set('inicio', inicio)
      if (fim) params.set('fim', fim)
      if (status) params.set('status', status)
      if (numeroPedido.trim()) params.set('numero_pedido', numeroPedido.trim())
      if (concessionariaId) params.set('concessionaria_id', concessionariaId)
      if (peliculaId) params.set('pelicula_id', peliculaId)
      if (valorMin) params.set('valor_min', valorMin)
      if (valorMax) params.set('valor_max', valorMax)

      const url = `/api/relatorios/vendas?${params.toString()}`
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
      const [concRes, pelRes] = await Promise.all([
        fetch('/api/concessionarias', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/cadastros/peliculas', { headers: { Authorization: `Bearer ${token}` } }),
      ])

      if (concRes.ok) setConcessionarias((await concRes.json()).data)
      if (pelRes.ok) setPeliculas((await pelRes.json()).data)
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
    setStatus('faturado')
    setNumeroPedido('')
    setConcessionariaId('')
    setPeliculaId('')
    setValorMin('')
    setValorMax('')
    setTimeout(fetchRelatorio, 0)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <TrendingUp className="w-8 h-8 text-primary" />
          Relatório de Vendas
        </h1>
        <p className="text-slate-500">Faturamento por período (baseado em pedidos).</p>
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
            <Label>Status</Label>
            <Select value={status} onChange={(e) => setStatus(e.target.value as any)}>
              <option value="faturado">Faturado</option>
              <option value="aprovado">Aprovado</option>
              <option value="pendente">Pendente</option>
            </Select>
          </div>
          <div>
            <Label>Número do Pedido</Label>
            <Input value={numeroPedido} onChange={(e) => setNumeroPedido(e.target.value)} placeholder="Ex: PED-2026-0001" />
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

          <div>
            <Label>Valor Mínimo (R$)</Label>
            <Input type="number" step="0.01" value={valorMin} onChange={(e) => setValorMin(e.target.value)} />
          </div>
          <div>
            <Label>Valor Máximo (R$)</Label>
            <Input type="number" step="0.01" value={valorMax} onChange={(e) => setValorMax(e.target.value)} />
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
          mobileTitle={(row: any) => row.numero_pedido}
          mobileSubtitle={(row: any) => {
            const nf = row.notasFiscais?.[0]?.numero_nf
            const cnpj = row.concessionaria?.cnpj
            const qtd = (row.itens || []).reduce((sum: number, i: any) => sum + Number(i.quantidade || 0), 0)
            return [row.concessionaria?.nome, cnpj ? `CNPJ: ${cnpj}` : null, nf ? `NF: ${nf}` : null, `Qtd: ${qtd}`]
              .filter(Boolean)
              .join(' • ')
          }}
          columns={[
            { header: 'Data', cell: (row: any) => new Date(row.data_pedido).toLocaleDateString(), mobileLabel: 'Data' },
            { header: 'Pedido', cell: (row: any) => <span className="font-medium">{row.numero_pedido}</span>, hideOnMobile: true },
            { header: 'NF', cell: (row: any) => row.notasFiscais?.[0]?.numero_nf || '-', hideOnMobile: true },
            { header: 'Concessionária', cell: (row: any) => row.concessionaria?.nome || '-', hideOnMobile: true },
            { header: 'CNPJ', cell: (row: any) => row.concessionaria?.cnpj || '-', hideOnMobile: true },
            {
              header: 'Qtd Pedida',
              cell: (row: any) => {
                const qtd = (row.itens || []).reduce((sum: number, i: any) => sum + Number(i.quantidade || 0), 0)
                return <span className="font-bold">{qtd}</span>
              },
              mobileLabel: 'Qtd',
            },
            {
              header: 'Valor Total',
              className: 'text-right',
              cell: (row: any) => <span className="font-bold">R$ {Number(row.valor_total).toFixed(2)}</span>,
              mobileLabel: 'Valor',
            },
          ]}
        />
      </div>
    </div>
  )
}
