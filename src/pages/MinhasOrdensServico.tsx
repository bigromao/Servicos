import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import ResponsiveTable from '@/components/ResponsiveTable'
import { Wrench } from 'lucide-react'

type OsStatus = 'agendada' | 'concluida'

const currencyBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export default function MinhasOrdensServico() {
  const { token } = useAuth()

  const [data, setData] = useState<any[]>([])
  const [counts, setCounts] = useState<{ agendada: number; concluida: number; total: number }>({
    agendada: 0,
    concluida: 0,
    total: 0,
  })

  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [tab, setTab] = useState<'pendentes' | 'concluidas' | 'todas'>('pendentes')

  const fetchRelatorio = async () => {
    try {
      const params = new URLSearchParams()
      if (inicio) params.set('inicio', inicio)
      if (fim) params.set('fim', fim)
      const status = tab === 'pendentes' ? 'agendada' : tab === 'concluidas' ? 'concluida' : undefined
      if (status) params.set('status', status)

      const url = `/api/ordens-servico/minhas?${params.toString()}`
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const res = await response.json()
      setData(res.data ?? [])
      setCounts(res.counts ?? { agendada: 0, concluida: 0, total: 0 })
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  useEffect(() => {
    fetchRelatorio()
  }, [])

  useEffect(() => {
    fetchRelatorio()
  }, [tab])

  const limpar = () => {
    setInicio('')
    setFim('')
    setTab('pendentes')
    setTimeout(fetchRelatorio, 0)
  }

  const statusBadge = (value: OsStatus) => {
    if (value === 'concluida') {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">Concluída</Badge>
    }
    return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200">Pendente</Badge>
  }

  const toNumber = (value: any) => {
    const n = Number(value)
    return Number.isFinite(n) ? n : 0
  }

  const comissaoPercentual = (row: any) => toNumber(row?.tecnico?.comissao_percentual)

  const valorServico = (row: any) => {
    const v = row?.valor_servico
    if (v === null || v === undefined || v === '') return null
    return toNumber(v)
  }

  const ganhoEstimado = (row: any) => {
    const valor = valorServico(row)
    if (valor === null) return null
    const perc = comissaoPercentual(row)
    return (valor * perc) / 100
  }

  const qtdTotal = (row: any) => (row.itens || []).reduce((sum: number, i: any) => sum + Number(i.quantidade || 0), 0)

  const headerSubtitle = useMemo(() => {
    const parts = [
      `Pendentes: ${counts.agendada}`,
      `Concluídas: ${counts.concluida}`,
      `Total: ${counts.total}`,
    ]
    return parts.join(' • ')
  }, [counts])

  const ganhosResumo = useMemo(() => {
    let concluido = 0
    let pendente = 0
    let comissao: number | null = null

    for (const row of data) {
      if (comissao === null) comissao = comissaoPercentual(row)
      const ganho = ganhoEstimado(row)
      if (ganho === null) continue
      if (row.status === 'concluida') concluido += ganho
      if (row.status === 'agendada') pendente += ganho
    }

    return {
      comissao: comissao ?? 0,
      concluido,
      pendente,
      total: concluido + pendente,
    }
  }, [data])

  const totaisGrid = useMemo(() => {
    let qtd = 0
    let valor = 0
    let ganho = 0
    let concluidas = 0
    let pendentes = 0

    for (const row of data) {
      qtd += qtdTotal(row)
      const v = valorServico(row)
      if (v !== null) valor += v
      const g = ganhoEstimado(row)
      if (g !== null) ganho += g
      if (row.status === 'concluida') concluidas += 1
      if (row.status === 'agendada') pendentes += 1
    }

    return { qtd, valor, ganho, concluidas, pendentes, total: data.length }
  }, [data])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Wrench className="w-8 h-8 text-primary" />
          Minhas Ordens de Serviço
        </h1>
        <p className="text-slate-500">{headerSubtitle}</p>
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
            <Label>Visão</Label>
            <Select value={tab} onChange={(e) => setTab(e.target.value as any)}>
              <option value="pendentes">Pendentes</option>
              <option value="concluidas">Concluídas</option>
              <option value="todas">Todas</option>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchRelatorio} className="flex-1">
              Filtrar
            </Button>
            <Button onClick={limpar} variant="secondary" className="flex-1">
              Limpar
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200">Pendentes: {counts.agendada}</Badge>
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">Concluídas: {counts.concluida}</Badge>
          <Badge variant="outline">Total: {counts.total}</Badge>
          <Badge variant="outline">Comissão: {ganhosResumo.comissao.toFixed(2)}%</Badge>
          {(tab === 'concluidas' || tab === 'todas') && (
            <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">
              Ganhos concluídos: {currencyBRL.format(ganhosResumo.concluido)}
            </Badge>
          )}
          {(tab === 'pendentes' || tab === 'todas') && (
            <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200">
              Previsto pendentes: {currencyBRL.format(ganhosResumo.pendente)}
            </Badge>
          )}
          {tab === 'todas' && (
            <Badge variant="outline">Total previsto: {currencyBRL.format(ganhosResumo.total)}</Badge>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm">
        <ResponsiveTable
          data={data}
          rowKey={(row: any) => row.id}
          emptyText="Nenhuma OS encontrada."
          mobileTitle={(row: any) => row.numero_os}
          mobileSubtitle={(row: any) => {
            const ganho = ganhoEstimado(row)
            const parts = [
              row.concessionaria?.nome,
              row.veiculo_placa ? `Placa: ${row.veiculo_placa}` : null,
              row.status ? `Status: ${row.status}` : null,
              `Qtd: ${qtdTotal(row)}`,
              ganho !== null ? `Ganho: ${currencyBRL.format(ganho)}` : null,
            ]
            return parts.filter(Boolean).join(' • ')
          }}
          columns={[
            { header: 'Data', cell: (row: any) => new Date(row.data_servico).toLocaleDateString(), mobileLabel: 'Data' },
            { header: 'OS', cell: (row: any) => <span className="font-medium">{row.numero_os}</span>, hideOnMobile: true },
            {
              header: 'Status',
              cell: (row: any) => statusBadge(row.status as OsStatus),
              mobileLabel: 'Status',
            },
            { header: 'Concessionária', cell: (row: any) => row.concessionaria?.nome || '-', hideOnMobile: true },
            { header: 'Placa', cell: (row: any) => row.veiculo_placa || '-', mobileLabel: 'Placa' },
            { header: 'Cliente', cell: (row: any) => row.cliente_nome || '-', mobileLabel: 'Cliente' },
            { header: 'Qtd', cell: (row: any) => <span className="font-bold">{qtdTotal(row)}</span>, mobileLabel: 'Qtd' },
            {
              header: 'Valor',
              className: 'text-right',
              cell: (row: any) => {
                const v = valorServico(row)
                return v === null ? '-' : <span className="font-bold">{currencyBRL.format(v)}</span>
              },
              hideOnMobile: true,
            },
            {
              header: 'Comissão',
              cell: (row: any) => `${comissaoPercentual(row).toFixed(2)}%`,
              hideOnMobile: true,
            },
            {
              header: 'Ganho',
              className: 'text-right',
              cell: (row: any) => {
                const g = ganhoEstimado(row)
                return g === null ? '-' : <span className="font-bold">{currencyBRL.format(g)}</span>
              },
              mobileLabel: 'Ganho',
            },
          ]}
        />
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border flex flex-wrap gap-2 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Registros: {totaisGrid.total}</Badge>
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200">Pendentes: {totaisGrid.pendentes}</Badge>
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">Concluídas: {totaisGrid.concluidas}</Badge>
          <Badge variant="outline">Qtd total: {totaisGrid.qtd}</Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Valor total: {currencyBRL.format(totaisGrid.valor)}</Badge>
          <Badge variant="outline">Ganho total: {currencyBRL.format(totaisGrid.ganho)}</Badge>
        </div>
      </div>
    </div>
  )
}
