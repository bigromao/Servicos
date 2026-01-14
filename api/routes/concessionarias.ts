import { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

const concessionariasRoutes: FastifyPluginAsyncZod = async (app) => {
  const isAdminOrGerente = (tipo: string) => tipo === 'admin' || tipo === 'gerente'

  // Listar concessionárias
  app.get(
    '/',
    {
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const concessionarias = await app.prisma.concessionaria.findMany({
        where: isAdminOrGerente(request.user.tipo) ? {} : { ativo: true },
        orderBy: {
          nome: 'asc',
        },
      })
      return { data: concessionarias }
    }
  )

  // Criar concessionária
  app.post(
    '/',
    {
      onRequest: [app.authenticate],
      schema: {
        body: z.object({
          nome: z.string(),
          cnpj: z.string(),
          endereco: z.string().optional(),
          cidade: z.string().optional(),
          estado: z.string().length(2).optional(),
          cep: z.string().optional(),
          telefone: z.string().optional(),
          email: z.string().email().optional(),
          contato_responsavel: z.string().optional(),
          ativo: z.boolean().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const { nome, cnpj, endereco, cidade, estado, cep, telefone, email, contato_responsavel, ativo } = request.body
      const usuario_id = request.user.id

      try {
        const concessionaria = await app.prisma.concessionaria.create({
          data: {
            nome,
            cnpj,
            endereco,
            cidade,
            estado,
            cep,
            telefone,
            email,
            contato_responsavel,
            ...(typeof ativo === 'boolean' ? { ativo } : {}),
            criador: {
              connect: { id: usuario_id },
            },
          },
        })
        return { data: concessionaria }
      } catch (error: any) {
        if (error.code === 'P2002') {
          return reply.status(400).send({ message: 'CNPJ já cadastrado' })
        }
        throw error
      }
    }
  )

  app.put(
    '/:id',
    {
      onRequest: [app.authenticate],
      schema: {
        params: z.object({ id: z.coerce.number() }),
        body: z.object({
          nome: z.string(),
          cnpj: z.string(),
          endereco: z.string().optional(),
          cidade: z.string().optional(),
          estado: z.string().length(2).optional(),
          cep: z.string().optional(),
          telefone: z.string().optional(),
          email: z.string().email().optional(),
          contato_responsavel: z.string().optional(),
          ativo: z.boolean().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const { id } = request.params
      const { nome, cnpj, endereco, cidade, estado, cep, telefone, email, contato_responsavel, ativo } = request.body

      const existente = await app.prisma.concessionaria.findUnique({ where: { id } })
      if (!existente) return reply.status(404).send({ message: 'Concessionária não encontrada' })

      try {
        const concessionaria = await app.prisma.concessionaria.update({
          where: { id },
          data: {
            nome,
            cnpj,
            endereco,
            cidade,
            estado,
            cep,
            telefone,
            email,
            contato_responsavel,
            ...(typeof ativo === 'boolean' ? { ativo } : {}),
          },
        })
        return { data: concessionaria }
      } catch (error: any) {
        if (error.code === 'P2002') {
          return reply.status(400).send({ message: 'CNPJ já cadastrado' })
        }
        throw error
      }
    }
  )

  // Obter estoque da concessionária
  app.get(
    '/:id/estoque',
    {
      onRequest: [app.authenticate],
      schema: {
        params: z.object({
          id: z.coerce.number(),
        }),
      },
    },
    async (request, reply) => {
      const { id } = request.params

      const estoque = await app.prisma.estoqueConcessionaria.findMany({
        where: {
          concessionaria_id: id,
        },
        include: {
          pelicula: true,
        },
      })

      const formattedEstoque = estoque.map((item) => {
         let status = 'normal'
         if (item.quantidade <= (item.quantidade_minima || 0)) {
           status = 'baixo'
         }
         
         return {
           id: item.id,
           pelicula: item.pelicula,
           quantidade: item.quantidade,
           quantidade_minima: item.quantidade_minima,
           status,
           ultima_entrada: item.ultima_entrada,
           ultima_saida: item.ultima_saida
         }
      })

      return { data: formattedEstoque }
    }
  )
}

export default concessionariasRoutes
