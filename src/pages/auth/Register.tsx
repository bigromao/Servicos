import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { useState } from 'react'
import { User, Lock, Mail, ArrowLeft } from 'lucide-react'

const registerSchema = z.object({
  nome: z.string().min(3, 'Nome muito curto'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não conferem",
  path: ["confirmPassword"],
})

type RegisterFormValues = z.infer<typeof registerSchema>

export default function Register() {
  const navigate = useNavigate()
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      nome: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  async function onSubmit(data: RegisterFormValues) {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            nome: data.nome,
            email: data.email,
            password: data.password
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Erro ao realizar cadastro')
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted px-4">
      <div className="w-full max-w-lg bg-card rounded-lg shadow-lg p-8">
        {!success && (
            <div className="mb-6">
                <Link to="/login" className="flex items-center text-muted-foreground hover:text-foreground text-sm">
                    <ArrowLeft size={16} className="mr-1" /> Voltar para Login
                </Link>
            </div>
        )}
        
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Criar Conta</h1>
          <p className="text-base text-muted-foreground mt-2">Preencha os dados abaixo</p>
        </div>

        {success ? (
            <div className="text-center space-y-4">
                <div className="p-4 bg-success/10 text-success rounded-md border border-success/20">
                    Cadastro realizado com sucesso!
                </div>
                <p className="text-muted-foreground">
                    Sua conta foi criada e está <strong>aguardando aprovação</strong> do administrador.
                </p>
                <p className="text-sm text-muted-foreground">
                    Você será notificado assim que seu acesso for liberado.
                </p>
                <Button onClick={() => navigate('/login')} className="w-full mt-4">
                    Voltar para Login
                </Button>
            </div>
        ) : (
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                control={form.control}
                name="nome"
                render={({ field }) => (
                    <FormItem>
                    <FormControl>
                        <Input 
                        placeholder="Nome Completo" 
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
                name="email"
                render={({ field }) => (
                    <FormItem>
                    <FormControl>
                        <Input 
                        placeholder="E-mail" 
                        startIcon={<Mail size={22} />} 
                        className="h-12 text-base pl-11"
                        {...field} 
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />

                <div className="grid grid-cols-2 gap-4">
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

                    <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                        <FormItem>
                        <FormControl>
                            <Input 
                            type="password"
                            placeholder="Confirmar" 
                            startIcon={<Lock size={22} />} 
                            className="h-12 text-base pl-11"
                            {...field} 
                            />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                
                {error && <p className="text-sm text-destructive text-center">{error}</p>}
                
                <Button type="submit" className="w-full h-12 text-lg uppercase tracking-wide mt-2" disabled={loading}>
                {loading ? 'Criando...' : 'CRIAR CONTA'}
                </Button>
            </form>
            </Form>
        )}
      </div>
    </div>
  )
}
