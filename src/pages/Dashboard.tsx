import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Users, 
  Building2, 
  ShoppingCart, 
  Package, 
  Wrench, 
  FileText, 
  TrendingUp,
  ArrowLeftRight,
  ClipboardList,
  PackageSearch,
  Film,
  ArrowRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export default function Dashboard() {
  const { user } = useAuth()

  const getRoleDashboard = () => {
    switch (user?.tipo) {
      case 'admin':
        return <AdminDashboard />
      case 'gerente':
        return <GerenteDashboard />
      case 'operador':
        return <OperadorDashboard />
      case 'tecnico':
        return <TecnicoDashboard />
      default:
        return <div className="p-4">Papel não definido</div>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500">
            Bem-vindo, <span className="font-semibold">{user?.nome}</span> 
            <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase border border-primary/20">{user?.tipo}</span>
          </p>
        </div>
      </div>
      {getRoleDashboard()}
    </div>
  )
}

const colorMap = {
  indigo: { border: 'border-l-indigo-500', chip: 'bg-indigo-50 text-indigo-600' },
  blue: { border: 'border-l-blue-500', chip: 'bg-blue-50 text-blue-600' },
  emerald: { border: 'border-l-emerald-500', chip: 'bg-emerald-50 text-emerald-600' },
  amber: { border: 'border-l-amber-500', chip: 'bg-amber-50 text-amber-600' },
  slate: { border: 'border-l-slate-500', chip: 'bg-slate-50 text-slate-600' },
  orange: { border: 'border-l-orange-500', chip: 'bg-orange-50 text-orange-600' },
  purple: { border: 'border-l-purple-500', chip: 'bg-purple-50 text-purple-600' },
} as const

type DashboardColor = keyof typeof colorMap

function DashboardCard({ title, icon: Icon, link, color = "blue" }: { title: string, icon: any, link: string, color?: DashboardColor }) {
  const styles = colorMap[color] ?? colorMap.blue
  return (
    <Link to={link}>
      <Card className={cn('hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer border-l-4', styles.border)}>
        <CardContent className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={cn('p-3 rounded-full', styles.chip)}>
              <Icon size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-700">{title}</h3>
              <p className="text-sm text-slate-500 flex items-center">
                Acessar <ArrowRight size={14} className="ml-1" />
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function AdminDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <DashboardCard title="Usuários" icon={Users} link="/usuarios" color="indigo" />
      <DashboardCard title="Técnicos" icon={Wrench} link="/tecnicos" color="orange" />
      <DashboardCard title="Películas" icon={Film} link="/peliculas" color="emerald" />
      <DashboardCard title="Concessionárias" icon={Building2} link="/concessionarias" color="blue" />
      <DashboardCard title="Estoque Central" icon={Package} link="/estoque-central" color="emerald" />
      <DashboardCard title="Pedidos" icon={ShoppingCart} link="/pedidos" color="amber" />
      <DashboardCard title="Notas Fiscais" icon={FileText} link="/notas-fiscais" color="slate" />
      <DashboardCard title="Ordens de Serviço" icon={Wrench} link="/ordens-servico" color="orange" />
      <DashboardCard title="Relatório de Vendas" icon={TrendingUp} link="/relatorios/vendas" color="purple" />
      <DashboardCard title="Relatório de Movimentações" icon={ArrowLeftRight} link="/relatorios/movimentacoes" color="purple" />
      <DashboardCard title="Relatório de Ordens de Serviço" icon={ClipboardList} link="/relatorios/ordens-servico" color="purple" />
      <DashboardCard title="Relatório Estoque (Concessionárias)" icon={PackageSearch} link="/relatorios/estoque-concessionarias" color="purple" />
    </div>
  )
}

function GerenteDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <DashboardCard title="Concessionárias" icon={Building2} link="/concessionarias" color="blue" />
      <DashboardCard title="Estoque Central" icon={Package} link="/estoque-central" color="emerald" />
      <DashboardCard title="Pedidos" icon={ShoppingCart} link="/pedidos" color="amber" />
      <DashboardCard title="Notas Fiscais" icon={FileText} link="/notas-fiscais" color="slate" />
      <DashboardCard title="Ordens de Serviço" icon={Wrench} link="/ordens-servico" color="orange" />
      <DashboardCard title="Usuários" icon={Users} link="/usuarios" color="indigo" />
      <DashboardCard title="Técnicos" icon={Wrench} link="/tecnicos" color="orange" />
      <DashboardCard title="Películas" icon={Film} link="/peliculas" color="emerald" />
      <DashboardCard title="Relatório de Vendas" icon={TrendingUp} link="/relatorios/vendas" color="purple" />
      <DashboardCard title="Relatório de Movimentações" icon={ArrowLeftRight} link="/relatorios/movimentacoes" color="purple" />
      <DashboardCard title="Relatório de Ordens de Serviço" icon={ClipboardList} link="/relatorios/ordens-servico" color="purple" />
      <DashboardCard title="Relatório Estoque (Concessionárias)" icon={PackageSearch} link="/relatorios/estoque-concessionarias" color="purple" />
    </div>
  )
}

function OperadorDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <DashboardCard title="Novo Pedido" icon={ShoppingCart} link="/pedidos" color="amber" />
      <DashboardCard title="Consultar Estoque" icon={Package} link="/estoque-central" color="emerald" />
      <DashboardCard title="Notas Fiscais" icon={FileText} link="/notas-fiscais" color="slate" />
      <DashboardCard title="Ordens de Serviço" icon={Wrench} link="/ordens-servico" color="orange" />
    </div>
  )
}

function TecnicoDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <DashboardCard title="Minhas Ordens de Serviço" icon={Wrench} link="/minhas-ordens-servico" color="orange" />
      <Card>
        <CardHeader>
          <CardTitle>Resumo</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500">Você pode visualizar suas OS agendadas e registrar as instalações realizadas.</p>
        </CardContent>
      </Card>
    </div>
  )
}
