import { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

const pedidosRoutes: FastifyPluginAsyncZod = async (app) => {
  const isAdminOrGerente = (tipo: string) => tipo === 'admin' || tipo === 'gerente'

  // Criar pedido
  app.post(
    '/',
    {
      onRequest: [app.authenticate],
      schema: {
        body: z.object({
          concessionaria_id: z.number(),
          data_entrega_prevista: z.string().optional(), // YYYY-MM-DD
          observacoes: z.string().optional(),
          itens: z.array(
            z.object({
              pelicula_id: z.number(),
              quantidade: z.number().int().positive(),
              preco_unitario: z.number().positive(),
              desconto_percentual: z.number().min(0).max(100).optional().default(0),
            })
          ),
        }),
      },
    },
    async (request, reply) => {
      const { concessionaria_id, data_entrega_prevista, observacoes, itens } = request.body
      const usuario_id = request.user.id

      // Calcular total
      let valor_total = 0
      const itensComSubtotal = itens.map((item) => {
        const preco = item.preco_unitario
        const desconto = item.desconto_percentual || 0
        const subtotal = item.quantidade * preco * (1 - desconto / 100)
        valor_total += subtotal
        return {
          ...item,
          subtotal,
        }
      })

      // Gerar número do pedido (simples por agora: timestamp ou count)
      const count = await app.prisma.pedido.count()
      const numero_pedido = `PED-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`

      const pedido = await app.prisma.pedido.create({
        data: {
          concessionaria_id,
          numero_pedido,
          data_pedido: new Date(),
          data_entrega_prevista: data_entrega_prevista ? new Date(data_entrega_prevista) : null,
          status: 'pendente',
          valor_total,
          observacoes,
          criado_por: usuario_id,
          itens: {
            create: itensComSubtotal.map((item) => ({
              pelicula_id: item.pelicula_id,
              quantidade: item.quantidade,
              preco_unitario: item.preco_unitario,
              desconto_percentual: item.desconto_percentual,
              subtotal: item.subtotal,
            })),
          },
        },
        include: {
          itens: true,
        },
      })

      return { data: pedido }
    }
  )

  // Listar pedidos
  app.get(
    '/',
    {
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const pedidos = await app.prisma.pedido.findMany({
        include: {
          concessionaria: true,
          criador: {
            select: { id: true, nome: true },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      })
      return { data: pedidos }
    }
  )

  app.put(
    '/:id',
    {
      onRequest: [app.authenticate],
      schema: {
        params: z.object({ id: z.coerce.number() }),
        body: z.object({
          concessionaria_id: z.number(),
          data_entrega_prevista: z.string().optional(),
          observacoes: z.string().optional(),
          itens: z.array(
            z.object({
              pelicula_id: z.number(),
              quantidade: z.number().int().positive(),
              preco_unitario: z.number().positive(),
              desconto_percentual: z.number().min(0).max(100).optional().default(0),
            })
          ),
        }),
      },
    },
    async (request, reply) => {
      const { id } = request.params
      const { concessionaria_id, data_entrega_prevista, observacoes, itens } = request.body

      const pedido = await app.prisma.pedido.findUnique({
        where: { id },
        include: { itens: true },
      })

      if (!pedido) return reply.status(404).send({ message: 'Pedido não encontrado' })
      if (pedido.status !== 'pendente') return reply.status(400).send({ message: 'Pedido não pode ser alterado' })

      const podeEditar = isAdminOrGerente(request.user.tipo) || pedido.criado_por === request.user.id
      if (!podeEditar) return reply.status(403).send({ message: 'Sem permissão' })

      let valor_total = 0
      const itensComSubtotal = itens.map((item) => {
        const preco = item.preco_unitario
        const desconto = item.desconto_percentual || 0
        const subtotal = item.quantidade * preco * (1 - desconto / 100)
        valor_total += subtotal
        return {
          ...item,
          subtotal,
        }
      })

      const atualizado = await app.prisma.$transaction(async (tx) => {
        await tx.pedidoItem.deleteMany({ where: { pedido_id: id } })

        const pedidoAtualizado = await tx.pedido.update({
          where: { id },
          data: {
            concessionaria_id,
            data_entrega_prevista: data_entrega_prevista ? new Date(data_entrega_prevista) : null,
            observacoes,
            valor_total,
            itens: {
              create: itensComSubtotal.map((item) => ({
                pelicula_id: item.pelicula_id,
                quantidade: item.quantidade,
                preco_unitario: item.preco_unitario,
                desconto_percentual: item.desconto_percentual,
                subtotal: item.subtotal,
              })),
            },
          },
          include: {
            itens: true,
            concessionaria: true,
            criador: { select: { id: true, nome: true } },
          },
        })

        return pedidoAtualizado
      })

      return { data: atualizado }
    }
  )

  // Obter detalhes do pedido
  app.get(
    '/:id',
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
      const pedido = await app.prisma.pedido.findUnique({
        where: { id },
        include: {
          concessionaria: true,
          itens: {
            include: {
              pelicula: true,
            },
          },
          criador: {
             select: { id: true, nome: true }
          },
          aprovador: {
             select: { id: true, nome: true }
          }
        },
      })

      if (!pedido) {
        return reply.status(404).send({ message: 'Pedido não encontrado' })
      }

      return { data: pedido }
    }
  )

  // Aprovar pedido
  app.put(
    '/:id/aprovar',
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
      const usuario_id = request.user.id

      // Verificar permissão (apenas gerente ou admin)
      if (request.user.tipo !== 'admin' && request.user.tipo !== 'gerente') {
        return reply.status(403).send({ message: 'Sem permissão para aprovar pedidos' })
      }

      const pedido = await app.prisma.pedido.findUnique({ where: { id } })
      if (!pedido) {
        return reply.status(404).send({ message: 'Pedido não encontrado' })
      }

      if (pedido.status !== 'pendente') {
        return reply.status(400).send({ message: 'Pedido não está pendente' })
      }

      const atualizado = await app.prisma.pedido.update({
        where: { id },
        data: {
          status: 'aprovado',
          aprovado_por: usuario_id,
        },
      })

      return { data: atualizado }
    }
  )
}

export default pedidosRoutes
