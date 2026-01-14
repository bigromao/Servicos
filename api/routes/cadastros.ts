import { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const cadastrosRoutes: FastifyPluginAsyncZod = async (app) => {
  const isAdminOrGerente = (tipo: string) => tipo === 'admin' || tipo === 'gerente'

  // USUARIOS
  app.get('/usuarios', { onRequest: [app.authenticate] }, async () => {
    const usuarios = await app.prisma.usuario.findMany({
      select: {
        id: true,
        nome: true,
        email: true,
        cpf: true,
        telefone: true,
        tipo: true,
        ativo: true,
        ultimo_acesso: true,
        created_at: true,
        updated_at: true,
        tecnico: {
          select: {
            id: true,
            nome: true,
          },
        },
      },
    })
    return { data: usuarios }
  })

  app.post(
    '/usuarios',
    {
      onRequest: [app.authenticate],
      schema: {
        body: z.object({
          nome: z.string(),
          email: z.string().email(),
          senha: z.string().min(6),
          cpf: z.string().optional(),
          telefone: z.string().optional(),
          tipo: z.enum(['admin', 'gerente', 'operador', 'tecnico']),
          ativo: z.boolean().optional(),
          tecnico_id: z.number().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const { nome, email, senha, cpf, telefone, tipo, ativo, tecnico_id } = request.body

      if (request.user.tipo === 'gerente' && (tipo === 'admin' || tipo === 'gerente')) {
        return reply.status(403).send({ message: 'Sem permissão para criar este perfil' })
      }

      if (tecnico_id && tipo !== 'tecnico') {
        return reply.status(400).send({ message: 'Vínculo com técnico só é permitido para perfil Técnico' })
      }

      const senha_hash = await bcrypt.hash(senha, 10)

      try {
        const usuario = await app.prisma.$transaction(async (tx) => {
          const created = await tx.usuario.create({
            data: {
              nome,
              email,
              cpf,
              telefone,
              senha_hash,
              tipo,
              ...(typeof ativo === 'boolean' ? { ativo } : {}),
            },
          })

          if (tecnico_id) {
            await tx.tecnico.update({
              where: { id: tecnico_id },
              data: { usuario_id: created.id },
            })
          }

          return tx.usuario.findUnique({
            where: { id: created.id },
            select: {
              id: true,
              nome: true,
              email: true,
              cpf: true,
              telefone: true,
              tipo: true,
              ativo: true,
              ultimo_acesso: true,
              created_at: true,
              updated_at: true,
              tecnico: { select: { id: true, nome: true } },
            },
          })
        })

        return { data: usuario }
      } catch (e: any) {
        if (e.code === 'P2002') {
          const target = Array.isArray(e.meta?.target) ? e.meta.target.join(',') : String(e.meta?.target || '')
          if (target.includes('tecnicos_usuario_id_key')) {
            return reply.status(400).send({ message: 'Técnico já vinculado a outro usuário' })
          }
          return reply.status(400).send({ message: 'Email já cadastrado' })
        }
        if (e.code === 'P2025') return reply.status(400).send({ message: 'Técnico não encontrado para vínculo' })
        throw e
      }
    }
  )

  app.put(
    '/usuarios/:id',
    {
      onRequest: [app.authenticate],
      schema: {
        params: z.object({ id: z.coerce.number() }),
        body: z.object({
          nome: z.string(),
          email: z.string().email(),
          cpf: z.string().optional(),
          telefone: z.string().optional(),
          tipo: z.enum(['admin', 'gerente', 'operador', 'tecnico']),
          senha: z.string().min(6).optional(),
          ativo: z.boolean().optional(),
          tecnico_id: z.number().nullable().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const { id } = request.params
      const alvo = await app.prisma.usuario.findUnique({ where: { id } })
      if (!alvo) return reply.status(404).send({ message: 'Usuário não encontrado' })

      const { nome, email, cpf, telefone, tipo, senha, ativo, tecnico_id } = request.body

      if (request.user.tipo === 'gerente') {
        if (alvo.tipo === 'admin' || alvo.tipo === 'gerente') {
          return reply.status(403).send({ message: 'Sem permissão para alterar este usuário' })
        }

        if (tipo === 'admin' || tipo === 'gerente') {
          return reply.status(403).send({ message: 'Sem permissão para definir este perfil' })
        }
      }

      if (tecnico_id && tipo !== 'tecnico') {
        return reply.status(400).send({ message: 'Vínculo com técnico só é permitido para perfil Técnico' })
      }

      const data: any = { nome, email, cpf, telefone, tipo }
      if (typeof ativo === 'boolean') data.ativo = ativo
      if (senha) data.senha_hash = await bcrypt.hash(senha, 10)

      try {
        const usuario = await app.prisma.$transaction(async (tx) => {
          const updated = await tx.usuario.update({
            where: { id },
            data,
          })

          const tecnicoAtual = await tx.tecnico.findFirst({
            where: { usuario_id: id },
            select: { id: true },
          })

          const shouldUnlink = tipo !== 'tecnico' || tecnico_id === null

          if (shouldUnlink && tecnicoAtual) {
            await tx.tecnico.update({ where: { id: tecnicoAtual.id }, data: { usuario_id: null } })
          }

          if (tipo === 'tecnico' && tecnico_id) {
            if (tecnicoAtual && tecnicoAtual.id !== tecnico_id) {
              await tx.tecnico.update({ where: { id: tecnicoAtual.id }, data: { usuario_id: null } })
            }

            await tx.tecnico.update({
              where: { id: tecnico_id },
              data: { usuario_id: updated.id },
            })
          }

          return tx.usuario.findUnique({
            where: { id: updated.id },
            select: {
              id: true,
              nome: true,
              email: true,
              cpf: true,
              telefone: true,
              tipo: true,
              ativo: true,
              ultimo_acesso: true,
              created_at: true,
              updated_at: true,
              tecnico: { select: { id: true, nome: true } },
            },
          })
        })

        return { data: usuario }
      } catch (e: any) {
        if (e.code === 'P2002') {
          const target = Array.isArray(e.meta?.target) ? e.meta.target.join(',') : String(e.meta?.target || '')
          if (target.includes('tecnicos_usuario_id_key')) {
            return reply.status(400).send({ message: 'Técnico já vinculado a outro usuário' })
          }
          return reply.status(400).send({ message: 'Email já cadastrado' })
        }
        if (e.code === 'P2025') return reply.status(400).send({ message: 'Técnico não encontrado para vínculo' })
        throw e
      }
    }
  )

  // TECNICOS
  app.get('/tecnicos', { onRequest: [app.authenticate] }, async () => {
    const tecnicos = await app.prisma.tecnico.findMany()
    return { data: tecnicos }
  })

  app.post(
    '/tecnicos',
    {
      onRequest: [app.authenticate],
      schema: {
        body: z.object({
          nome: z.string(),
          cpf: z.string(),
          telefone: z.string().optional(),
          email: z.string().email().optional(),
          especialidade: z.string().optional(),
          comissao_percentual: z.number().optional(),
          ativo: z.boolean().optional(),
        }),
      },
    },
    async (request, reply) => {
        if (!isAdminOrGerente(request.user.tipo)) {
          return reply.status(403).send({ message: 'Sem permissão' })
        }

        try {
            const { nome, cpf, telefone, email, especialidade, comissao_percentual, ativo } = request.body
            const tecnico = await app.prisma.tecnico.create({
                data: {
                  nome,
                  cpf,
                  telefone,
                  email,
                  especialidade,
                  comissao_percentual,
                  ...(typeof ativo === 'boolean' ? { ativo } : {}),
                  criador: {
                    connect: { id: request.user.id },
                  },
                }
            })
            return { data: tecnico }
        } catch (e: any) {
             if (e.code === 'P2002') return reply.status(400).send({ message: 'CPF ou Usuario já vinculado' })
             throw e
        }
    }
  )

  app.put(
    '/tecnicos/:id',
    {
      onRequest: [app.authenticate],
      schema: {
        params: z.object({ id: z.coerce.number() }),
        body: z.object({
          nome: z.string(),
          cpf: z.string(),
          telefone: z.string().optional(),
          email: z.string().email().optional(),
          especialidade: z.string().optional(),
          comissao_percentual: z.number().optional(),
          ativo: z.boolean().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const { id } = request.params
      const { nome, cpf, telefone, email, especialidade, comissao_percentual, ativo } = request.body

      try {
        const tecnico = await app.prisma.tecnico.update({
          where: { id },
          data: {
            nome,
            cpf,
            telefone,
            email,
            especialidade,
            comissao_percentual,
            ...(typeof ativo === 'boolean' ? { ativo } : {}),
          },
        })
        return { data: tecnico }
      } catch (e: any) {
        if (e.code === 'P2002') return reply.status(400).send({ message: 'CPF ou Usuario já vinculado' })
        throw e
      }
    }
  )

  // PELICULAS
  app.get('/peliculas', { onRequest: [app.authenticate] }, async () => {
    const peliculas = await app.prisma.pelicula.findMany()
    return { data: peliculas }
  })

  app.post(
      '/peliculas',
      {
          onRequest: [app.authenticate],
          schema: {
              body: z.object({
                  nome: z.string(),
                  codigo: z.string(),
                  categoria: z.string().optional(),
                  preco_unitario: z.number(),
                  preco_custo: z.number().optional(),
                  descricao: z.string().optional(),
                  ativo: z.boolean().optional(),
              })
          }
      },
      async (request, reply) => {
          if (!isAdminOrGerente(request.user.tipo)) {
            return reply.status(403).send({ message: 'Sem permissão' })
          }

          try {
              const { nome, codigo, categoria, preco_unitario, preco_custo, descricao, ativo } = request.body
              const pelicula = await app.prisma.pelicula.create({
                  data: {
                    nome,
                    codigo,
                    categoria,
                    preco_unitario,
                    preco_custo,
                    descricao,
                    ...(typeof ativo === 'boolean' ? { ativo } : {}),
                    criador: {
                      connect: { id: request.user.id },
                    },
                  }
              })
              
              // Also create initial central stock entry for it
              await app.prisma.estoqueCentral.create({
                  data: {
                      pelicula_id: pelicula.id,
                      quantidade: 0
                  }
              })

              return { data: pelicula }
          } catch (e: any) {
              if (e.code === 'P2002') return reply.status(400).send({ message: 'Código já cadastrado' })
              throw e
          }
      }
  )

  app.put(
    '/peliculas/:id',
    {
      onRequest: [app.authenticate],
      schema: {
        params: z.object({ id: z.coerce.number() }),
        body: z.object({
          nome: z.string(),
          codigo: z.string(),
          categoria: z.string().optional(),
          preco_unitario: z.number(),
          preco_custo: z.number().optional(),
          descricao: z.string().optional(),
          ativo: z.boolean().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!isAdminOrGerente(request.user.tipo)) {
        return reply.status(403).send({ message: 'Sem permissão' })
      }

      const { id } = request.params
      const { nome, codigo, categoria, preco_unitario, preco_custo, descricao, ativo } = request.body

      try {
        const pelicula = await app.prisma.pelicula.update({
          where: { id },
          data: {
            nome,
            codigo,
            categoria,
            preco_unitario,
            preco_custo,
            descricao,
            ...(typeof ativo === 'boolean' ? { ativo } : {}),
          },
        })
        return { data: pelicula }
      } catch (e: any) {
        if (e.code === 'P2002') return reply.status(400).send({ message: 'Código já cadastrado' })
        throw e
      }
    }
  )
}

export default cadastrosRoutes
