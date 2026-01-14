import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import ResponsiveTable from '@/components/ResponsiveTable'
import { Link, useLocation } from 'react-router-dom'
import { PackageSearch } from 'lucide-react'

export default function RelatorioEstoqueConcessionarias() {
  const { token } = useAuth()
  const location = useLocation()

  const [resumo, setResumo] = useState<any[]>([])
  const [itens, setItens] = useState<any[]>([])

  const [concessionariaId, setConcessionariaId] = useState('')
  const [peliculaId, setPeliculaId] = useState('')
  const [status, setStatus] = useState('')
  const [somenteAbaixo, setSomenteAbaixo] = useState(false)
  const [verDetalhes, setVerDetalhes] = useState(false)

  const [concessionarias, setConcessionarias] = useState<any[]>([])
  const [peliculas, setPeliculas] = useState<any[]>([])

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

  const fetchRelatorio = async () => {
    try {
      const params = new URLSearchParams()
      if (concessionariaId) params.set('concessionaria_id', concessionariaId)
      if (peliculaId) params.set('pelicula_id', peliculaId)
      if (status) params.set('status', status)
      if (somenteAbaixo) params.set('somente_abaixo', 'true')

      const url = `/api/relatorios/estoque-concessionarias?${params.toString()}`
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const res = await response.json()
      setResumo(res.data?.resumo ?? [])
      setItens(res.data?.itens ?? [])
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  useEffect(() => {
    fetchFiltroData()
    fetchRelatorio()
  }, [])

  const totals = useMemo(() => {
    const totalConcessionarias = resumo.length
    const comProblema = resumo.filter((r) => (r.itens_abaixo ?? 0) > 0).length
    const ok = totalConcessionarias - comProblema
    return { totalConcessionarias, comProblema, ok }
  }, [resumo])

  const badgeStatusItem = (row: any) => {
    if (row.status === 'abaixo') {
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200 border-red-200">Abaixo</Badge>
    }
    return <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">OK</Badge>
  }

  const limpar = () => {
    setConcessionariaId('')
    setPeliculaId('')
    setStatus('')
    setSomenteAbaixo(false)
    setVerDetalhes(false)
    setTimeout(fetchRelatorio, 0)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <PackageSearch className="w-8 h-8 text-primary" />
          Relatório de Estoque das Concessionárias
        </h1>
        <p className="text-slate-500">Conferência de estoque (OK vs abaixo do mínimo) por concessionária.</p>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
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
            <Label>Status</Label>
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="ok">OK</option>
              <option value="abaixo">Abaixo do mínimo</option>
            </Select>
          </div>

          <div>
            <Label>Somente abaixo</Label>
            <Select value={String(somenteAbaixo)} onChange={(e) => setSomenteAbaixo(e.target.value === 'true')}>
              <option value="false">Não</option>
              <option value="true">Sim</option>
            </Select>
          </div>

          <div>
            <Label>Modo</Label>
            <Select value={String(verDetalhes)} onChange={(e) => setVerDetalhes(e.target.value === 'true')}>
              <option value="false">Resumo</option>
              <option value="true">Detalhado</option>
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
          <Badge variant="outline">Concessionárias: {totals.totalConcessionarias}</Badge>
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">OK: {totals.ok}</Badge>
          <Badge className="bg-red-100 text-red-800 hover:bg-red-200 border-red-200">Com problema: {totals.comProblema}</Badge>
        </div>
      </div>

      {!verDetalhes ? (
        <div className="bg-white rounded-lg border shadow-sm">
          <ResponsiveTable
            data={resumo}
            rowKey={(row: any) => row.concessionaria_id}
            emptyText="Nenhum registro encontrado."
            mobileTitle={(row: any) => row.concessionaria?.nome || 'Concessionária'}
            mobileSubtitle={(row: any) => {
              const abaixo = Number(row.itens_abaixo || 0)
              const total = Number(row.itens_total || 0)
              const cnpj = row.concessionaria?.cnpj
              return [cnpj ? `CNPJ: ${cnpj}` : null, `Abaixo: ${abaixo}/${total}`].filter(Boolean).join(' • ')
            }}
            columns={[
              { header: 'Concessionária', cell: (row: any) => row.concessionaria?.nome || '-', mobileLabel: 'Concessionária' },
              { header: 'CNPJ', cell: (row: any) => row.concessionaria?.cnpj || '-', hideOnMobile: true },
              {
                header: 'Status',
                cell: (row: any) =>
                  Number(row.itens_abaixo || 0) > 0 ? (
                    <Badge className="bg-red-100 text-red-800 hover:bg-red-200 border-red-200">Abaixo</Badge>
                  ) : (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">OK</Badge>
                  ),
              },
              { header: 'Itens', cell: (row: any) => <span className="font-bold">{row.itens_total ?? 0}</span>, hideOnMobile: true },
              {
                header: 'Abaixo',
                cell: (row: any) => <span className="font-bold">{row.itens_abaixo ?? 0}</span>,
                mobileLabel: 'Abaixo',
              },
              { header: 'Déficit', cell: (row: any) => <span className="font-bold">{row.deficit_total ?? 0}</span>, hideOnMobile: true },
            ]}
            actions={(row: any) =>
              row.concessionaria_id ? (
                <Link
                  to={`/concessionarias/${row.concessionaria_id}/estoque`}
                  state={{ from: `${location.pathname}${location.search}` }}
                >
                  <Button size="sm" variant="outline">
                    Ver Estoque
                  </Button>
                </Link>
              ) : null
            }
          />
        </div>
      ) : (
        <div className="bg-white rounded-lg border shadow-sm">
          <ResponsiveTable
            data={itens}
            rowKey={(row: any) => row.id}
            emptyText="Nenhum registro encontrado."
            mobileTitle={(row: any) => row.concessionaria?.nome || 'Concessionária'}
            mobileSubtitle={(row: any) => {
              const p = row.pelicula?.nome
              const q = row.quantidade
              const min = row.quantidade_minima
              return [p, `Qtd: ${q} / Min: ${min}`].filter(Boolean).join(' • ')
            }}
            columns={[
              { header: 'Concessionária', cell: (row: any) => row.concessionaria?.nome || '-', hideOnMobile: true },
              { header: 'CNPJ', cell: (row: any) => row.concessionaria?.cnpj || '-', hideOnMobile: true },
              { header: 'Película', cell: (row: any) => row.pelicula?.nome || '-', mobileLabel: 'Película' },
              { header: 'Qtd', cell: (row: any) => <span className="font-bold">{row.quantidade}</span>, mobileLabel: 'Qtd' },
              { header: 'Mín', cell: (row: any) => <span className="font-bold">{row.quantidade_minima}</span>, hideOnMobile: true },
              { header: 'Déficit', cell: (row: any) => <span className="font-bold">{row.deficit}</span>, hideOnMobile: true },
              { header: 'Status', cell: (row: any) => badgeStatusItem(row), mobileLabel: 'Status' },
              { header: 'Atualização', cell: (row: any) => (row.ultima_atualizacao ? new Date(row.ultima_atualizacao).toLocaleString() : '-'), hideOnMobile: true },
            ]}
          />
        </div>
      )}
    </div>
  )
}
