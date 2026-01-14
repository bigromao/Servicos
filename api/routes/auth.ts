import { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'

const authRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/login',
    {
      schema: {
        body: z.object({
          email: z.string().email(),
          password: z.string().min(6),
        }),
        response: {
          200: z.object({
            token: z.string(),
            user: z.object({
              id: z.number(),
              nome: z.string(),
              email: z.string(),
              tipo: z.string(),
            }),
          }),
          401: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { email, password } = request.body

      const user = await app.prisma.usuario.findUnique({
        where: { email },
      })

      if (!user) {
        return reply.status(401).send({ message: 'Credenciais inválidas' })
      }

      const isValidPassword = await bcrypt.compare(password, user.senha_hash)
      if (!isValidPassword) {
        return reply.status(401).send({ message: 'Credenciais inválidas' })
      }

      if (!user.ativo) {
        return reply.status(401).send({ message: 'Usuário inativo' })
      }

      const token = app.jwt.sign({
        id: user.id,
        email: user.email,
        tipo: user.tipo,
      })

      await app.prisma.usuario.update({
        where: { id: user.id },
        data: { ultimo_acesso: new Date() },
      })

      return {
        token,
        user: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          tipo: user.tipo,
        },
      }
    }
  )

  app.post(
    '/register',
    {
      schema: {
        body: z.object({
          nome: z.string(),
          email: z.string().email(),
          password: z.string().min(6),
        }),
      },
    },
    async (request, reply) => {
      const { nome, email, password } = request.body

      const userExists = await app.prisma.usuario.findUnique({
        where: { email },
      })

      if (userExists) {
        return reply.status(400).send({ message: 'E-mail já cadastrado' })
      }

      const senha_hash = await bcrypt.hash(password, 10)

      await app.prisma.usuario.create({
        data: {
          nome,
          email,
          senha_hash,
          tipo: 'operador',
          ativo: false,
        },
      })

      return { message: 'Cadastro realizado com sucesso. Aguarde aprovação.' }
    }
  )

  app.get(
    '/me',
    {
      onRequest: [app.authenticate],
    },
    async (request) => {
      return request.user
    }
  )

  app.post(
    '/forgot-password',
    {
      schema: {
        body: z.object({
          email: z.string().email(),
        }),
      },
    },
    async (request) => {
      const { email } = request.body

      const user = await app.prisma.usuario.findUnique({ where: { email } })
      if (!user) {
        return { message: 'Se o e-mail existir, você receberá instruções.' }
      }

      const token = crypto.randomBytes(20).toString('hex')
      const expires = new Date(Date.now() + 3600000)

      await app.prisma.usuario.update({
        where: { id: user.id },
        data: {
          reset_token: token,
          reset_token_expires: expires,
        },
      })

      const appUrl =
        process.env.APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5173')

      console.log('================================================')
      console.log(`[MOCK EMAIL] Recuperação de Senha para: ${email}`)
      console.log(`Link: ${appUrl}/reset-password?token=${token}`)
      console.log('================================================')

      return { message: 'Se o e-mail existir, você receberá instruções.' }
    }
  )

  app.post(
    '/reset-password',
    {
      schema: {
        body: z.object({
          token: z.string(),
          password: z.string().min(6),
        }),
      },
    },
    async (request, reply) => {
      const { token, password } = request.body

      const user = await app.prisma.usuario.findFirst({
        where: {
          reset_token: token,
          reset_token_expires: {
            gt: new Date(),
          },
        },
      })

      if (!user) {
        return reply.status(400).send({ message: 'Token inválido ou expirado' })
      }

      const senha_hash = await bcrypt.hash(password, 10)

      await app.prisma.usuario.update({
        where: { id: user.id },
        data: {
          senha_hash,
          reset_token: null,
          reset_token_expires: null,
        },
      })

      return { message: 'Senha alterada com sucesso' }
    }
  )
}

export default authRoutes
