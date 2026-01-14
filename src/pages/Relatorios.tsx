import { Card, CardContent } from '@/components/ui/card'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, BarChart3, ClipboardList, PackageSearch, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Relatorios() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <BarChart3 className="w-8 h-8 text-primary" />
          Relatórios
        </h1>
        <p className="text-slate-500">Selecione o tipo de relatório.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/relatorios/vendas">
          <Card className={cn('hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer border-l-4 border-l-purple-500')}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-50 text-purple-600">
                <TrendingUp size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-700">Relatório de Vendas</h3>
                <p className="text-sm text-slate-500">Faturamento por período</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/relatorios/movimentacoes">
          <Card className={cn('hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer border-l-4 border-l-purple-500')}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-50 text-purple-600">
                <ArrowLeftRight size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-700">Relatório de Movimentações</h3>
                <p className="text-sm text-slate-500">Movimentações de estoque por período</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/relatorios/ordens-servico">
          <Card className={cn('hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer border-l-4 border-l-purple-500')}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-50 text-purple-600">
                <ClipboardList size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-700">Relatório de Ordens de Serviço</h3>
                <p className="text-sm text-slate-500">OS por período, concessionária, técnico e status</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/relatorios/estoque-concessionarias">
          <Card className={cn('hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer border-l-4 border-l-purple-500')}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-50 text-purple-600">
                <PackageSearch size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-700">Relatório de Estoque (Concessionárias)</h3>
                <p className="text-sm text-slate-500">Abaixo do mínimo vs OK</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
