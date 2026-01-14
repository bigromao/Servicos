import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { useState } from 'react'
import { Lock, ArrowLeft } from 'lucide-react'

const resetPasswordSchema = z.object({
  password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não conferem",
  path: ["confirmPassword"],
})

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const navigate = useNavigate()
  
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  })

  async function onSubmit(data: ResetPasswordFormValues) {
    if (!token) {
        setError('Token inválido ou ausente')
        return
    }

    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            token,
            password: data.password
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Erro ao redefinir senha')
      }

      setSuccess(true)
      setTimeout(() => {
          navigate('/login')
      }, 3000)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-muted px-4">
            <div className="w-full max-w-md bg-card rounded-lg shadow-lg p-8 text-center">
                <h1 className="text-xl font-bold text-destructive mb-4">Link Inválido</h1>
                <p className="text-muted-foreground mb-6">O link de redefinição de senha é inválido ou expirou.</p>
                <Link to="/forgot-password">
                    <Button variant="outline">Solicitar novo link</Button>
                </Link>
            </div>
        </div>
      )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted px-4">
      <div className="w-full max-w-md bg-card rounded-lg shadow-lg p-8">
        {!success && (
            <div className="mb-6">
                <Link to="/login" className="flex items-center text-muted-foreground hover:text-foreground text-sm">
                    <ArrowLeft size={16} className="mr-1" /> Voltar para Login
                </Link>
            </div>
        )}
        
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Redefinir Senha</h1>
          <p className="text-base text-muted-foreground mt-2">Crie uma nova senha segura</p>
        </div>

        {success ? (
            <div className="text-center space-y-4">
                <div className="p-4 bg-success/10 text-success rounded-md border border-success/20">
                    Sua senha foi alterada com sucesso!
                </div>
                <p className="text-sm text-muted-foreground">
                    Você será redirecionado para o login em instantes...
                </p>
                <Button onClick={() => navigate('/login')} className="w-full mt-4">
                    Ir para Login agora
                </Button>
            </div>
        ) : (
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                    <FormItem>
                    <FormControl>
                        <Input 
                        type="password"
                        placeholder="Nova Senha" 
                        startIcon={<Lock size={22} />} 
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
                name="confirmPassword"
                render={({ field }) => (
                    <FormItem>
                    <FormControl>
                        <Input 
                        type="password"
                        placeholder="Confirmar Nova Senha" 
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
                {loading ? 'Salvando...' : 'SALVAR NOVA SENHA'}
                </Button>
            </form>
            </Form>
        )}
      </div>
    </div>
  )
}
