import { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

const relatoriosRoutes: FastifyPluginAsyncZod = async (app) => {
  const isAdminOrGerente = (tipo: string) => tipo === 'admin' || tipo === 'gerente'

  const parseDateStart = (value: string) => {
    const d = new Date(value)
    d.setHours(0, 0, 0, 0)
    return d
  }

  const parseDateEnd = (value: string) => {
    const d = new Date(value)
    d.setHours(23, 59, 59, 999)
    return d
  }

  // Relatório de Vendas (Pedidos Faturados)
  app.get(
    '/vendas',
    {
      onRequest: [app.authenticate],
      schema: {
        querystring: z.object({
          inicio: z.string().optional(),
          fim: z.string().optional(),
          concessionaria_id: z.coerce.number().optional(),
          numero_pedido: z.string().optional(),
          pelicula_id: z.coerce.number().optional(),
          valor_min: z.coerce.number().optional(),
          valor_max: z.coerce.number().optional(),
          status: z.enum(['pendente', 'aprovado', 'faturado']).optional(),
        }),
      },
    },
    async (request, reply) => {
      const { inicio, fim, concessionaria_id, numero_pedido, pelicula_id, valor_min, valor_max, status } = request.query

      const where: any = {
        status: status ?? 'faturado',
      }

      if (inicio || fim) {
        where.data_pedido = {
          ...(inicio ? { gte: parseDateStart(inicio) } : {}),
          ...(fim ? { lte: parseDateEnd(fim) } : {}),
        }
      }

      if (concessionaria_id) {
        where.concessionaria_id = concessionaria_id
      }

      if (numero_pedido) {
        where.numero_pedido = {
          contains: numero_pedido,
          mode: 'insensitive',
        }
      }

      if (pelicula_id) {
        where.itens = {
          some: {
            pelicula_id,
          },
        }
      }

      if (valor_min !== undefined || valor_max !== undefined) {
        where.valor_total = {
          ...(valor_min !== undefined ? { gte: valor_min } : {}),
          ...(valor_max !== undefined ? { lte: valor_max } : {}),
        }
      }

      const vendas = await app.prisma.pedido.findMany({
        where,
        include: {
          concessionaria: true,
          notasFiscais: {
            select: {
              id: true,
              numero_nf: true,
            },
            orderBy: {
              data_emissao: 'desc',
            },
          },
          itens: {
            include: {
              pelicula: true,
            },
          },
        },
        orderBy: {
          data_pedido: 'desc',
        },
      })

      return { data: vendas }
    }
  )

  // Relatório de Movimentações
  app.get(
    '/movimentacoes',
    {
      onRequest: [app.authenticate],
      schema: {
        querystring: z.object({
            inicio: z.string().optional(),
            fim: z.string().optional(),
            tipo: z.string().optional(),
            tipo_movimentacao: z.string().optional(),
            tipo_estoque: z.string().optional(),
            concessionaria_id: z.coerce.number().optional(),
            pelicula_id: z.coerce.number().optional(),
            usuario_id: z.coerce.number().optional(),
            motivo: z.string().optional(),
            origem: z.enum(['pedido', 'nf', 'os']).optional(),
        })
      }
    },
    async (request, reply) => {
        const { inicio, fim, tipo, tipo_movimentacao, tipo_estoque, concessionaria_id, pelicula_id, usuario_id, motivo, origem } = request.query
        
        const where: any = {}
        
        if (inicio || fim) {
            where.created_at = {
                ...(inicio ? { gte: parseDateStart(inicio) } : {}),
                ...(fim ? { lte: parseDateEnd(fim) } : {})
            }
        }
        
        if (tipo_movimentacao || tipo) {
            where.tipo_movimentacao = tipo_movimentacao || tipo
        }

        if (tipo_estoque) {
            where.tipo_estoque = tipo_estoque
        }

        if (concessionaria_id) {
            where.concessionaria_id = concessionaria_id
        }

        if (pelicula_id) {
            where.pelicula_id = pelicula_id
        }

        if (usuario_id) {
            where.usuario_id = usuario_id
        }

        if (motivo) {
            where.motivo = {
              contains: motivo,
              mode: 'insensitive',
            }
        }

        if (origem === 'pedido') where.pedido_id = { not: null }
        if (origem === 'nf') where.nota_fiscal_id = { not: null }
        if (origem === 'os') where.os_id = { not: null }

        const movimentacoes = await app.prisma.estoqueMovimentacao.findMany({
            where,
            include: {
                pelicula: true,
                concessionaria: true,
                usuario: { select: { nome: true } }
            },
            orderBy: {
                created_at: 'desc'
            }
        })

        return { data: movimentacoes }
    }
  )

  // Relatório de Ordens de Serviço
  app.get(
    '/ordens-servico',
    {
      onRequest: [app.authenticate],
      schema: {
        querystring: z.object({
          inicio: z.string().optional(),
          fim: z.string().optional(),
          status: z.string().optional(),
          concessionaria_id: z.coerce.number().optional(),
          tecnico_id: z.coerce.number().optional(),
          pelicula_id: z.coerce.number().optional(),
          numero_os: z.string().optional(),
          veiculo_placa: z.string().optional(),
          cliente_nome: z.string().optional(),
          valor_min: z.coerce.number().optional(),
          valor_max: z.coerce.number().optional(),
        }),
      },
    },
    async (request, reply) => {
      const {
        inicio,
        fim,
        status,
        concessionaria_id,
        tecnico_id,
        pelicula_id,
        numero_os,
        veiculo_placa,
        cliente_nome,
        valor_min,
        valor_max,
      } = request.query

      const where: any = {}

      if (inicio || fim) {
        where.data_servico = {
          ...(inicio ? { gte: parseDateStart(inicio) } : {}),
          ...(fim ? { lte: parseDateEnd(fim) } : {}),
        }
      }

      if (status) {
        where.status = status
      }

      if (concessionaria_id) {
        where.concessionaria_id = concessionaria_id
      }

      if (tecnico_id) {
        where.tecnico_id = tecnico_id
      }

      if (numero_os) {
        where.numero_os = {
          contains: numero_os,
          mode: 'insensitive',
        }
      }

      if (veiculo_placa) {
        where.veiculo_placa = {
          contains: veiculo_placa,
          mode: 'insensitive',
        }
      }

      if (cliente_nome) {
        where.cliente_nome = {
          contains: cliente_nome,
          mode: 'insensitive',
        }
      }

      if (pelicula_id) {
        where.itens = {
          some: {
            pelicula_id,
          },
        }
      }

      if (valor_min !== undefined || valor_max !== undefined) {
        where.valor_servico = {
          ...(valor_min !== undefined ? { gte: valor_min } : {}),
          ...(valor_max !== undefined ? { lte: valor_max } : {}),
        }
      }

      const ordens = await app.prisma.ordemServico.findMany({
        where,
        include: {
          concessionaria: true,
          tecnico: true,
          criador: { select: { id: true, nome: true } },
          itens: {
            include: {
              pelicula: { select: { id: true, nome: true, codigo: true } },
            },
          },
        },
        orderBy: {
          data_servico: 'desc',
        },
      })

      return { data: ordens }
    }
  )

  // Relatório de Estoque por Concessionárias
  app.get(
    '/estoque-concessionarias',
    {
      onRequest: [app.authenticate],
      schema: {
        querystring: z.object({
          concessionaria_id: z.coerce.number().optional(),
          pelicula_id: z.coerce.number().optional(),
          status: z.enum(['ok', 'abaixo']).optional(),
          somente_abaixo: z.coerce.boolean().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const { concessionaria_id, pelicula_id, status, somente_abaixo } = request.query

      const where: any = {}
      if (concessionaria_id) where.concessionaria_id = concessionaria_id
      if (pelicula_id) where.pelicula_id = pelicula_id

      const itensDb = await app.prisma.estoqueConcessionaria.findMany({
        where,
        include: {
          concessionaria: true,
          pelicula: true,
        },
        orderBy: [{ concessionaria_id: 'asc' }, { pelicula_id: 'asc' }],
      })

      const itens = itensDb
        .map((i) => {
          const quantidadeMinima = i.quantidade_minima ?? 0
          const abaixo = i.quantidade < quantidadeMinima
          const deficit = abaixo ? quantidadeMinima - i.quantidade : 0

          return {
            id: i.id,
            concessionaria_id: i.concessionaria_id,
            pelicula_id: i.pelicula_id,
            quantidade: i.quantidade,
            quantidade_minima: quantidadeMinima,
            status: abaixo ? 'abaixo' : 'ok',
            deficit,
            ultima_entrada: i.ultima_entrada,
            ultima_saida: i.ultima_saida,
            ultima_atualizacao: i.ultima_atualizacao,
            concessionaria: i.concessionaria,
            pelicula: i.pelicula,
          }
        })
        .filter((i) => {
          if (somente_abaixo) return i.status === 'abaixo'
          if (status) return i.status === status
          return true
        })

      const resumoMap = new Map<number, any>()
      for (const item of itens) {
        const cid = item.concessionaria_id ?? 0
        const current = resumoMap.get(cid)
        if (!current) {
          resumoMap.set(cid, {
            concessionaria_id: item.concessionaria_id,
            concessionaria: item.concessionaria,
            itens_total: 0,
            itens_abaixo: 0,
            itens_ok: 0,
            deficit_total: 0,
          })
        }

        const target = resumoMap.get(cid)
        target.itens_total += 1
        if (item.status === 'abaixo') {
          target.itens_abaixo += 1
          target.deficit_total += item.deficit
        } else {
          target.itens_ok += 1
        }
      }

      const resumo = Array.from(resumoMap.values()).sort((a, b) => {
        if (b.itens_abaixo !== a.itens_abaixo) return b.itens_abaixo - a.itens_abaixo
        const na = a.concessionaria?.nome || ''
        const nb = b.concessionaria?.nome || ''
        return na.localeCompare(nb)
      })

      return { data: { resumo, itens } }
    }
  )
}

export default relatoriosRoutes
