import { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

const notasFiscaisRoutes: FastifyPluginAsyncZod = async (app) => {
  const isAdminOrGerente = (tipo: string) => tipo === 'admin' || tipo === 'gerente'

  // Emitir Nota Fiscal
  app.post(
    '/',
    {
      onRequest: [app.authenticate],
      schema: {
        body: z.object({
          pedido_id: z.number(),
          numero_nf: z.string(),
          serie: z.string().optional(),
          data_emissao: z.string(), // YYYY-MM-DD
          valor_produtos: z.number().min(0).optional(),
          valor_desconto: z.number().min(0).optional().default(0),
          valor_total: z.number().min(0).optional(),
          chave_acesso: z
            .string()
            .trim()
            .optional()
            .refine((v) => !v || v.length === 44, {
              message: 'Chave de acesso deve ter 44 caracteres',
            }),
          xml_path: z.string().trim().optional(),
          pdf_path: z.string().trim().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const {
        pedido_id,
        numero_nf,
        serie,
        data_emissao,
        valor_produtos,
        valor_desconto,
        valor_total,
        chave_acesso,
        xml_path,
        pdf_path,
      } = request.body
      const usuario_id = request.user.id

      // Buscar pedido
      const pedido = await app.prisma.pedido.findUnique({
        where: { id: pedido_id },
        include: { itens: true },
      })

      if (!pedido) {
        return reply.status(404).send({ message: 'Pedido não encontrado' })
      }

      if (pedido.status !== 'aprovado') {
        return reply.status(400).send({ message: 'Pedido deve estar aprovado para emitir NF' })
      }

      // Verificar estoque central
      for (const item of pedido.itens) {
          if (!item.pelicula_id) continue;
          
          const estoqueCentral = await app.prisma.estoqueCentral.findUnique({
              where: { pelicula_id: item.pelicula_id }
          })
          
          if (!estoqueCentral || estoqueCentral.quantidade < item.quantidade) {
               return reply.status(400).send({ message: `Estoque insuficiente para a película ID ${item.pelicula_id}` })
          }
      }

      // Transação completa
      const notaFiscal = await app.prisma.$transaction(async (tx) => {
        // 1. Criar Nota Fiscal
        const valorProdutos = valor_produtos ?? pedido.valor_total ?? 0
        const valorTotal = valor_total ?? Math.max(0, Number(valorProdutos) - valor_desconto)

        const nf = await tx.notaFiscal.create({
          data: {
            pedido_id,
            concessionaria_id: pedido.concessionaria_id,
            numero_nf,
            serie,
            data_emissao: new Date(data_emissao),
            valor_produtos: valorProdutos,
            valor_desconto,
            valor_total: valorTotal,
            chave_acesso,
            xml_path,
            pdf_path,
            emitido_por: usuario_id,
          },
        })

        // 2. Movimentar Estoque (Central -> Concessionária)
        for (const item of pedido.itens) {
            if (!item.pelicula_id) continue;

          // Decrementar Central
          const ec = await tx.estoqueCentral.findUnique({ where: { pelicula_id: item.pelicula_id } })
          if (!ec) throw new Error('Erro interno: Estoque não encontrado') // Já verificado antes

          await tx.estoqueCentral.update({
            where: { id: ec.id },
            data: { quantidade: ec.quantidade - item.quantidade },
          })

          await tx.estoqueMovimentacao.create({
            data: {
              tipo_estoque: 'central',
              estoque_central_id: ec.id,
              pelicula_id: item.pelicula_id,
              tipo_movimentacao: 'saida', // Transferencia de saida
              quantidade: item.quantidade,
              saldo_anterior: ec.quantidade,
              saldo_atual: ec.quantidade - item.quantidade,
              motivo: `Emissão de NF ${numero_nf} - Pedido ${pedido.numero_pedido}`,
              nota_fiscal_id: nf.id,
              pedido_id: pedido.id,
              usuario_id,
            },
          })

          // Incrementar Concessionária
          const concessionaria_id = pedido.concessionaria_id
          if (!concessionaria_id) throw new Error('Pedido sem concessionária')

          let econc = await tx.estoqueConcessionaria.findUnique({
            where: {
              concessionaria_id_pelicula_id: {
                concessionaria_id,
                pelicula_id: item.pelicula_id,
              },
            },
          })

          let saldoAnteriorConc = 0

          if (!econc) {
            econc = await tx.estoqueConcessionaria.create({
              data: {
                concessionaria_id,
                pelicula_id: item.pelicula_id,
                quantidade: item.quantidade,
                ultima_entrada: new Date(),
              },
            })
          } else {
            saldoAnteriorConc = econc.quantidade
            econc = await tx.estoqueConcessionaria.update({
              where: { id: econc.id },
              data: {
                quantidade: econc.quantidade + item.quantidade,
                ultima_entrada: new Date(),
              },
            })
          }

          await tx.estoqueMovimentacao.create({
            data: {
              tipo_estoque: 'concessionaria',
              concessionaria_id,
              pelicula_id: item.pelicula_id,
              tipo_movimentacao: 'entrada', // Transferencia de entrada
              quantidade: item.quantidade,
              saldo_anterior: saldoAnteriorConc,
              saldo_atual: econc.quantidade,
              motivo: `Recebimento NF ${numero_nf}`,
              nota_fiscal_id: nf.id,
              pedido_id: pedido.id,
              usuario_id,
            },
          })
        }

        // 3. Atualizar Status do Pedido
        await tx.pedido.update({
          where: { id: pedido.id },
          data: { status: 'faturado' },
        })

        return nf
      })

      return { data: notaFiscal }
    }
  )

  app.put(
    '/:id',
    {
      onRequest: [app.authenticate],
      schema: {
        params: z.object({ id: z.coerce.number() }),
        body: z.object({
          serie: z.string().optional(),
          data_emissao: z.string().optional(),
          chave_acesso: z
            .string()
            .trim()
            .optional()
            .refine((v) => !v || v.length === 44, { message: 'Chave de acesso deve ter 44 caracteres' }),
          xml_path: z.string().trim().optional(),
          pdf_path: z.string().trim().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const { id } = request.params
      const nf = await app.prisma.notaFiscal.findUnique({ where: { id } })
      if (!nf) return reply.status(404).send({ message: 'Nota fiscal não encontrada' })

      const { serie, data_emissao, chave_acesso, xml_path, pdf_path } = request.body
      const updated = await app.prisma.notaFiscal.update({
        where: { id },
        data: {
          ...(typeof serie === 'string' ? { serie } : {}),
          ...(typeof data_emissao === 'string' ? { data_emissao: new Date(data_emissao) } : {}),
          ...(typeof chave_acesso === 'string' ? { chave_acesso: chave_acesso.trim() || null } : {}),
          ...(typeof xml_path === 'string' ? { xml_path: xml_path.trim() || null } : {}),
          ...(typeof pdf_path === 'string' ? { pdf_path: pdf_path.trim() || null } : {}),
        },
      })

      return { data: updated }
    }
  )

  // Listar Notas Fiscais
  app.get(
    '/',
    {
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const notas = await app.prisma.notaFiscal.findMany({
        include: {
          concessionaria: true,
          emitente: { select: { id: true, nome: true } },
        },
        orderBy: {
          data_emissao: 'desc',
        },
      })
      return { data: notas }
    }
  )
}

export default notasFiscaisRoutes
