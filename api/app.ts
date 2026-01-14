import Fastify, { FastifyRequest, FastifyReply } from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import prismaPlugin from './plugins/prisma.js'
import authRoutes from './routes/auth.js'
import estoqueCentralRoutes from './routes/estoque-central.js'
import concessionariasRoutes from './routes/concessionarias.js'
import pedidosRoutes from './routes/pedidos.js'
import notasFiscaisRoutes from './routes/notas-fiscais.js'
import ordensServicoRoutes from './routes/ordens-servico.js'
import relatoriosRoutes from './routes/relatorios.js'
import cadastrosRoutes from './routes/cadastros.js'

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>
  }
}

const app = Fastify({
  logger: true,
}).withTypeProvider<ZodTypeProvider>()

// Setup Zod validation
app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

// Plugins
await app.register(cors, {
  origin: '*', // Adjust in production
})

await app.register(jwt, {
  secret: process.env.JWT_SECRET || 'supersecret',
})

app.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    await request.jwtVerify()
  } catch (err) {
    reply.send(err)
  }
})

await app.register(prismaPlugin)

// Routes
app.register(authRoutes, { prefix: '/api/auth' })
app.register(estoqueCentralRoutes, { prefix: '/api/estoque-central' })
app.register(concessionariasRoutes, { prefix: '/api/concessionarias' })
app.register(pedidosRoutes, { prefix: '/api/pedidos' })
app.register(notasFiscaisRoutes, { prefix: '/api/notas-fiscais' })
app.register(ordensServicoRoutes, { prefix: '/api/ordens-servico' })
app.register(relatoriosRoutes, { prefix: '/api/relatorios' })
app.register(cadastrosRoutes, { prefix: '/api/cadastros' })

// Health Check
app.get('/api/health', async () => {
  return { status: 'ok', timestamp: new Date() }
})

export default app
