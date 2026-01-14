import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { useAuth } from '@/hooks/useAuth'
import { useState } from 'react'
import { User, Lock } from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export default function Login() {
  const navigate = useNavigate()
  const setAuth = useAuth((state) => state.setAuth)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(data: LoginFormValues) {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Falha no login')
      }

      setAuth(result.token, result.user)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted px-4">
      <div className="w-full max-w-md bg-card rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">Controle de Serviços</h1>
          <p className="text-base text-muted-foreground mt-2">Bem-vindo de volta</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input 
                      placeholder="E-mail" 
                      startIcon={<User size={22} />} 
                      className="h-12 text-base pl-11"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input 
                      type="password" 
                      placeholder="Senha" 
                      startIcon={<Lock size={22} />} 
                      className="h-12 text-base pl-11"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
            
            <Button type="submit" className="w-full h-12 text-lg uppercase tracking-wide mt-2" disabled={loading}>
              {loading ? 'Entrando...' : 'ENTRAR'}
            </Button>

            <div className="space-y-4 pt-2 text-center">
              <div>
                <Link to="/forgot-password" className="text-primary font-medium text-base hover:underline">
                  Esqueci minha senha
                </Link>
              </div>
              <div className="text-base text-muted-foreground">
                Não tem conta?{' '}
                <Link to="/register" className="font-bold text-foreground hover:underline">
                  Cadastre-se
                </Link>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
