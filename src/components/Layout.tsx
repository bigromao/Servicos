import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Button } from './ui/button'
import {
  LayoutDashboard,
  LogOut,
  ClipboardList,
} from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-muted flex flex-col">
      <header className="h-16 bg-[#036fab] text-white flex items-center justify-between px-4 md:px-8 shadow-md z-20 sticky top-0 w-full">
        <div className="flex items-center gap-3">
          <ClipboardList size={26} className="text-white" />
          <span className="font-bold text-lg md:text-xl">Controle de Serviços</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-right">
            <div className="w-12 h-12 rounded-full bg-white/15 border border-white/20 flex items-center justify-center font-bold text-lg">
              {user?.nome?.charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block leading-tight">
              <p className="text-sm font-bold text-white">{user?.nome}</p>
              <div className="flex gap-1 justify-end">
                <span className="text-[10px] bg-white/15 border border-white/15 px-2 py-0.5 rounded-full capitalize text-white/90">
                  {user?.tipo}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 border-l border-white/20 pl-4">
            <Button
              variant="ghost"
              size="icon"
              className="h-14 w-14 text-white hover:bg-white/15 hover:text-white"
              onClick={() => navigate('/dashboard')}
              title="Início"
            >
              <LayoutDashboard size={34} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-14 w-14 text-white hover:bg-white/15 hover:text-white"
              onClick={handleLogout}
              title="Sair"
            >
              <LogOut size={34} />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-muted overflow-y-auto">
        <div className="container px-4 py-6 md:px-8 md:py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
