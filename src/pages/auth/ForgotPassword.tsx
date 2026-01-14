import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { useState } from 'react'
import { User, ArrowLeft } from 'lucide-react'

const forgotPasswordSchema = z.object({
  email: z.string().email('E-mail inválido'),
})

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

export default function ForgotPassword() {
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  })

  async function onSubmit(data: ForgotPasswordFormValues) {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Erro ao solicitar recuperação')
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
      <div className="w-full max-w-md bg-card rounded-lg shadow-lg p-8">
        <div className="mb-6">
            <Link to="/login" className="flex items-center text-muted-foreground hover:text-foreground text-sm">
                <ArrowLeft size={16} className="mr-1" /> Voltar para Login
            </Link>
        </div>
        
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Recuperar Senha</h1>
          <p className="text-base text-muted-foreground mt-2">Informe seu e-mail para receber instruções</p>
        </div>

        {success ? (
            <div className="text-center space-y-4">
                <div className="p-4 bg-success/10 text-success rounded-md border border-success/20">
                    Se o e-mail informado estiver cadastrado, você receberá um link para redefinir sua senha em instantes.
                </div>
                <p className="text-sm text-muted-foreground">
                    Verifique sua caixa de entrada e spam.
                </p>
            </div>
        ) : (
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
                
                {error && <p className="text-sm text-destructive text-center">{error}</p>}
                
                <Button type="submit" className="w-full h-12 text-lg uppercase tracking-wide mt-2" disabled={loading}>
                {loading ? 'Enviando...' : 'ENVIAR INSTRUÇÕES'}
                </Button>
            </form>
            </Form>
        )}
      </div>
    </div>
  )
}
