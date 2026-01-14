import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import ResponsiveTable from '@/components/ResponsiveTable'
import { Badge } from '@/components/ui/badge'
import { ClipboardList } from 'lucide-react'

export default function RelatorioOrdensServico() {
  const { token } = useAuth()
  const [data, setData] = useState<any[]>([])

  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [status, setStatus] = useState('')
  const [concessionariaId, setConcessionariaId] = useState('')
  const [tecnicoId, setTecnicoId] = useState('')
  const [peliculaId, setPeliculaId] = useState('')
  const [numeroOs, setNumeroOs] = useState('')
  const [placa, setPlaca] = useState('')
  const [clienteNome, setClienteNome] = useState('')
  const [valorMin, setValorMin] = useState('')
  const [valorMax, setValorMax] = useState('')

  const [concessionarias, setConcessionarias] = useState<any[]>([])
  const [tecnicos, setTecnicos] = useState<any[]>([])
  const [peliculas, setPeliculas] = useState<any[]>([])

  const fetchFiltroData = async () => {
    try {
      const [concRes, tecRes, pelRes] = await Promise.all([
        fetch('/api/concessionarias', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/cadastros/tecnicos', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/cadastros/peliculas', { headers: { Authorization: `Bearer ${token}` } }),
      ])

      if (concRes.ok) setConcessionarias((await concRes.json()).data)
      if (tecRes.ok) setTecnicos((await tecRes.json()).data)
      if (pelRes.ok) setPeliculas((await pelRes.json()).data)
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  const fetchRelatorio = async () => {
    try {
      const params = new URLSearchParams()
      if (inicio) params.set('inicio', inicio)
      if (fim) params.set('fim', fim)
      if (status) params.set('status', status)
      if (concessionariaId) params.set('concessionaria_id', concessionariaId)
      if (tecnicoId) params.set('tecnico_id', tecnicoId)
      if (peliculaId) params.set('pelicula_id', peliculaId)
      if (numeroOs.trim()) params.set('numero_os', numeroOs.trim())
      if (placa.trim()) params.set('veiculo_placa', placa.trim())
      if (clienteNome.trim()) params.set('cliente_nome', clienteNome.trim())
      if (valorMin) params.set('valor_min', valorMin)
      if (valorMax) params.set('valor_max', valorMax)

      const url = `/api/relatorios/ordens-servico?${params.toString()}`
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const res = await response.json()
      setData(res.data)
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  const limpar = () => {
    setInicio('')
    setFim('')
    setStatus('')
    setConcessionariaId('')
    setTecnicoId('')
    setPeliculaId('')
    setNumeroOs('')
    setPlaca('')
    setClienteNome('')
    setValorMin('')
    setValorMax('')
    setTimeout(fetchRelatorio, 0)
  }

  useEffect(() => {
    fetchFiltroData()
    fetchRelatorio()
  }, [])

  const statusBadge = (value: string) => {
    if (value === 'concluida') {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">Concluída</Badge>
    }
    if (value === 'agendada') {
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200">Agendada</Badge>
    }
    if (!value) return <Badge variant="outline">-</Badge>
    return <Badge variant="secondary" className="uppercase">{value}</Badge>
  }

  const qtdTotal = (row: any) => (row.itens || []).reduce((sum: number, i: any) => sum + Number(i.quantidade || 0), 0)

  const peliculasResumo = (row: any) => {
    const names = (row.itens || [])
      .map((i: any) => i.pelicula?.nome)
      .filter(Boolean) as string[]
    const unique = Array.from(new Set(names))
    if (unique.length === 0) return '-'
    if (unique.length <= 2) return unique.join(', ')
    return `${unique.slice(0, 2).join(', ')} +${unique.length - 2}`
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ClipboardList className="w-8 h-8 text-primary" />
          Relatório de Ordens de Serviço
        </h1>
        <p className="text-slate-500">Ordens de serviço por período e filtros.</p>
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
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="agendada">Agendada</option>
              <option value="concluida">Concluída</option>
            </Select>
          </div>
          <div>
            <Label>Número OS</Label>
            <Input value={numeroOs} onChange={(e) => setNumeroOs(e.target.value)} placeholder="Ex: OS-2026-00001" />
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
            <Label>Técnico</Label>
            <Select value={tecnicoId} onChange={(e) => setTecnicoId(e.target.value)}>
              <option value="">Todos</option>
              {tecnicos.map((t: any) => (
                <option key={t.id} value={String(t.id)}>
                  {t.nome}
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
            <Label>Placa contém</Label>
            <Input value={placa} onChange={(e) => setPlaca(e.target.value)} />
          </div>
          <div>
            <Label>Cliente contém</Label>
            <Input value={clienteNome} onChange={(e) => setClienteNome(e.target.value)} />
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
          mobileTitle={(row: any) => row.numero_os}
          mobileSubtitle={(row: any) => {
            const parts = [row.concessionaria?.nome, row.status, `Qtd: ${qtdTotal(row)}`].filter(Boolean)
            return parts.join(' • ')
          }}
          columns={[
            { header: 'Data', cell: (row: any) => new Date(row.data_servico).toLocaleDateString(), mobileLabel: 'Data' },
            { header: 'OS', cell: (row: any) => <span className="font-medium">{row.numero_os}</span>, hideOnMobile: true },
            { header: 'Status', cell: (row: any) => statusBadge(row.status), mobileLabel: 'Status' },
            { header: 'Concessionária', cell: (row: any) => row.concessionaria?.nome || '-', hideOnMobile: true },
            { header: 'CNPJ', cell: (row: any) => row.concessionaria?.cnpj || '-', hideOnMobile: true },
            { header: 'Técnico', cell: (row: any) => row.tecnico?.nome || '-', hideOnMobile: true },
            { header: 'Placa', cell: (row: any) => row.veiculo_placa || '-', mobileLabel: 'Placa' },
            { header: 'Cliente', cell: (row: any) => row.cliente_nome || '-', mobileLabel: 'Cliente' },
            { header: 'Qtd', cell: (row: any) => <span className="font-bold">{qtdTotal(row)}</span>, mobileLabel: 'Qtd' },
            {
              header: 'Valor',
              className: 'text-right',
              cell: (row: any) => (row.valor_servico ? <span className="font-bold">R$ {Number(row.valor_servico).toFixed(2)}</span> : '-'),
              mobileLabel: 'Valor',
            },
            { header: 'Películas', cell: (row: any) => <span className="text-slate-600">{peliculasResumo(row)}</span>, hideOnMobile: true },
          ]}
        />
      </div>
    </div>
  )
}
