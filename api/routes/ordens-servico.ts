import { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

const ordensServicoRoutes: FastifyPluginAsyncZod = async (app) => {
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

  // Criar OS
  app.post(
    '/',
    {
      onRequest: [app.authenticate],
      schema: {
        body: z.object({
          concessionaria_id: z.number(),
          tecnico_id: z.number(),
          data_servico: z.string(), // YYYY-MM-DD
          hora_inicio: z.string().optional(), // HH:MM
          hora_fim: z.string().optional(), // HH:MM
          veiculo: z.object({
            marca: z.string().optional(),
            modelo: z.string().optional(),
            placa: z.string().optional(),
            ano: z.number().optional(),
            cor: z.string().optional(),
          }),
          cliente: z.object({
            nome: z.string().optional(),
            telefone: z.string().optional(),
          }),
          itens: z.array(
            z.object({
              pelicula_id: z.number(),
              quantidade: z.number().int().positive(),
              area_aplicada: z.string().optional(),
            })
          ),
        }),
      },
    },
    async (request, reply) => {
      const { concessionaria_id, tecnico_id, data_servico, hora_inicio, hora_fim, veiculo, cliente, itens } = request.body
      const usuario_id = request.user.id

      // Verificar estoque da concessionária
      for (const item of itens) {
        const estoque = await app.prisma.estoqueConcessionaria.findUnique({
          where: {
            concessionaria_id_pelicula_id: {
              concessionaria_id,
              pelicula_id: item.pelicula_id,
            },
          },
        })

        if (!estoque || estoque.quantidade < item.quantidade) {
          return reply.status(400).send({ message: `Estoque insuficiente na concessionária para a película ID ${item.pelicula_id}` })
        }
      }

      // Gerar número da OS
      const count = await app.prisma.ordemServico.count()
      const numero_os = `OS-${new Date().getFullYear()}-${(count + 1).toString().padStart(5, '0')}`

      // Create Date objects for times (dummy date, correct time)
      const dataServicoDate = new Date(data_servico)
      let horaInicioDate = null
      let horaFimDate = null
      
      if (hora_inicio) {
          const [h, m] = hora_inicio.split(':')
          horaInicioDate = new Date(dataServicoDate)
          horaInicioDate.setHours(Number(h), Number(m))
      }
      if (hora_fim) {
          const [h, m] = hora_fim.split(':')
          horaFimDate = new Date(dataServicoDate)
          horaFimDate.setHours(Number(h), Number(m))
      }

      const os = await app.prisma.ordemServico.create({
        data: {
          concessionaria_id,
          tecnico_id,
          numero_os,
          data_servico: dataServicoDate,
          hora_inicio: horaInicioDate,
          hora_fim: horaFimDate,
          veiculo_marca: veiculo.marca,
          veiculo_modelo: veiculo.modelo,
          veiculo_placa: veiculo.placa,
          veiculo_ano: veiculo.ano,
          veiculo_cor: veiculo.cor,
          cliente_nome: cliente.nome,
          cliente_telefone: cliente.telefone,
          status: 'agendada',
          criado_por: usuario_id,
          itens: {
            create: itens.map((item) => ({
              pelicula_id: item.pelicula_id,
              quantidade: item.quantidade,
              area_aplicada: item.area_aplicada,
            })),
          },
        },
        include: {
          itens: true,
        },
      })

      return { data: os }
    }
  )

  // Listar OS
  app.get(
    '/',
    {
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const osList = await app.prisma.ordemServico.findMany({
        include: {
          concessionaria: true,
          tecnico: true,
          criador: { select: { id: true, nome: true } },
        },
        orderBy: {
          data_servico: 'desc',
        },
      })
      return { data: osList }
    }
  )

  // Minhas OS (técnico logado)
  app.get(
    '/minhas',
    {
      onRequest: [app.authenticate],
      schema: {
        querystring: z.object({
          inicio: z.string().optional(),
          fim: z.string().optional(),
          status: z.enum(['agendada', 'concluida']).optional(),
        }),
      },
    },
    async (request, reply) => {
      if (request.user.tipo !== 'tecnico') {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const tecnico = await app.prisma.tecnico.findUnique({
        where: {
          usuario_id: request.user.id,
        },
        select: {
          id: true,
        },
      })

      if (!tecnico) {
        return { data: [], counts: { agendada: 0, concluida: 0, total: 0 } }
      }

      const { inicio, fim, status } = request.query

      const where: any = {
        tecnico_id: tecnico.id,
      }

      if (status) {
        where.status = status
      }

      if (inicio || fim) {
        where.data_servico = {
          ...(inicio ? { gte: parseDateStart(inicio) } : {}),
          ...(fim ? { lte: parseDateEnd(fim) } : {}),
        }
      }

      const [osList, agendada, concluida] = await app.prisma.$transaction([
        app.prisma.ordemServico.findMany({
          where,
          include: {
            concessionaria: true,
            tecnico: true,
            itens: {
              include: {
                pelicula: { select: { id: true, nome: true, codigo: true } },
              },
            },
          },
          orderBy: {
            data_servico: 'desc',
          },
        }),
        app.prisma.ordemServico.count({ where: { ...where, status: 'agendada' } }),
        app.prisma.ordemServico.count({ where: { ...where, status: 'concluida' } }),
      ])

      return { data: osList, counts: { agendada, concluida, total: agendada + concluida } }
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
          tecnico_id: z.number(),
          data_servico: z.string(),
          hora_inicio: z.string().optional(),
          hora_fim: z.string().optional(),
          veiculo: z.object({
            marca: z.string().optional(),
            modelo: z.string().optional(),
            placa: z.string().optional(),
            ano: z.number().optional(),
            cor: z.string().optional(),
          }),
          cliente: z.object({
            nome: z.string().optional(),
            telefone: z.string().optional(),
          }),
          itens: z.array(
            z.object({
              pelicula_id: z.number(),
              quantidade: z.number().int().positive(),
              area_aplicada: z.string().optional(),
            })
          ),
        }),
      },
    },
    async (request, reply) => {
      const { id } = request.params
      const { concessionaria_id, tecnico_id, data_servico, hora_inicio, hora_fim, veiculo, cliente, itens } = request.body

      const os = await app.prisma.ordemServico.findUnique({
        where: { id },
        include: {
          itens: true,
          tecnico: { select: { usuario_id: true } },
        },
      })

      if (!os) return reply.status(404).send({ message: 'OS não encontrada' })
      if (os.status !== 'agendada') return reply.status(400).send({ message: 'OS não pode ser alterada' })

      const podeEditar =
        isAdminOrGerente(request.user.tipo) ||
        os.criado_por === request.user.id ||
        (request.user.tipo === 'tecnico' && os.tecnico?.usuario_id === request.user.id)

      if (!podeEditar) return reply.status(403).send({ message: 'Sem permissão' })

      for (const item of itens) {
        const estoque = await app.prisma.estoqueConcessionaria.findUnique({
          where: {
            concessionaria_id_pelicula_id: {
              concessionaria_id,
              pelicula_id: item.pelicula_id,
            },
          },
        })

        if (!estoque || estoque.quantidade < item.quantidade) {
          return reply
            .status(400)
            .send({ message: `Estoque insuficiente na concessionária para a película ID ${item.pelicula_id}` })
        }
      }

      const dataServicoDate = new Date(data_servico)
      let horaInicioDate = null
      let horaFimDate = null

      if (hora_inicio) {
        const [h, m] = hora_inicio.split(':')
        horaInicioDate = new Date(dataServicoDate)
        horaInicioDate.setHours(Number(h), Number(m))
      }
      if (hora_fim) {
        const [h, m] = hora_fim.split(':')
        horaFimDate = new Date(dataServicoDate)
        horaFimDate.setHours(Number(h), Number(m))
      }

      const atualizado = await app.prisma.$transaction(async (tx) => {
        await tx.ordemServicoItem.deleteMany({ where: { os_id: id } })

        const osAtualizada = await tx.ordemServico.update({
          where: { id },
          data: {
            concessionaria_id,
            tecnico_id,
            data_servico: dataServicoDate,
            hora_inicio: horaInicioDate,
            hora_fim: horaFimDate,
            veiculo_marca: veiculo.marca,
            veiculo_modelo: veiculo.modelo,
            veiculo_placa: veiculo.placa,
            veiculo_ano: veiculo.ano,
            veiculo_cor: veiculo.cor,
            cliente_nome: cliente.nome,
            cliente_telefone: cliente.telefone,
            itens: {
              create: itens.map((item) => ({
                pelicula_id: item.pelicula_id,
                quantidade: item.quantidade,
                area_aplicada: item.area_aplicada,
              })),
            },
          },
          include: {
            itens: true,
            concessionaria: true,
            tecnico: true,
          },
        })

        return osAtualizada
      })

      return { data: atualizado }
    }
  )

  // Obter detalhes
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
      const os = await app.prisma.ordemServico.findUnique({
        where: { id },
        include: {
          concessionaria: true,
          tecnico: true,
          itens: {
            include: {
              pelicula: true,
            },
          },
          criador: { select: { nome: true } },
        },
      })

      if (!os) {
        return reply.status(404).send({ message: 'OS não encontrada' })
      }

      return { data: os }
    }
  )

  // Concluir OS
  app.put(
    '/:id/concluir',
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

      const os = await app.prisma.ordemServico.findUnique({
        where: { id },
        include: { itens: true },
      })

      if (!os) {
        return reply.status(404).send({ message: 'OS não encontrada' })
      }

      if (os.status === 'concluida') {
        return reply.status(400).send({ message: 'OS já concluída' })
      }

      // Transação para baixar estoque
      const result = await app.prisma.$transaction(async (tx) => {
        // Baixar estoque
        for (const item of os.itens) {
            if (!item.pelicula_id) continue;
            
            const estoque = await tx.estoqueConcessionaria.findUnique({
                where: {
                    concessionaria_id_pelicula_id: {
                        concessionaria_id: os.concessionaria_id!,
                        pelicula_id: item.pelicula_id
                    }
                }
            })

            if (!estoque || estoque.quantidade < item.quantidade) {
                 throw new Error(`Estoque insuficiente durante a baixa para película ID ${item.pelicula_id}`)
            }

            const novoSaldo = estoque.quantidade - item.quantidade

            await tx.estoqueConcessionaria.update({
                where: { id: estoque.id },
                data: {
                    quantidade: novoSaldo,
                    ultima_saida: new Date()
                }
            })

            await tx.estoqueMovimentacao.create({
                data: {
                    tipo_estoque: 'concessionaria',
                    concessionaria_id: os.concessionaria_id,
                    pelicula_id: item.pelicula_id,
                    tipo_movimentacao: 'saida', // Consumo/Venda
                    quantidade: item.quantidade,
                    saldo_anterior: estoque.quantidade,
                    saldo_atual: novoSaldo,
                    motivo: `Execução OS ${os.numero_os}`,
                    os_id: os.id,
                    usuario_id
                }
            })
        }

        // Atualizar OS
        const osAtualizada = await tx.ordemServico.update({
            where: { id },
            data: {
                status: 'concluida',
            }
        })
        
        return osAtualizada
      })

      return { data: result }
    }
  )
}

export default ordensServicoRoutes
