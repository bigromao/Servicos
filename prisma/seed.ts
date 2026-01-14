import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const senhaPadrao = 'admin123'
  const senhaHashPadrao = await bcrypt.hash(senhaPadrao, 10)

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@sistema.com' },
    update: {
      nome: 'Administrador',
      tipo: 'admin',
      ativo: true,
      senha_hash: senhaHashPadrao,
    },
    create: {
      nome: 'Administrador',
      email: 'admin@sistema.com',
      senha_hash: senhaHashPadrao,
      tipo: 'admin',
      ativo: true,
    },
  })

  const gerente = await prisma.usuario.upsert({
    where: { email: 'gerente@sistema.com' },
    update: {
      nome: 'Gerente',
      tipo: 'gerente',
      ativo: true,
      senha_hash: senhaHashPadrao,
    },
    create: {
      nome: 'Gerente',
      email: 'gerente@sistema.com',
      senha_hash: senhaHashPadrao,
      tipo: 'gerente',
      ativo: true,
    },
  })

  const operador = await prisma.usuario.upsert({
    where: { email: 'operador@sistema.com' },
    update: {
      nome: 'Operador',
      tipo: 'operador',
      ativo: true,
      senha_hash: senhaHashPadrao,
    },
    create: {
      nome: 'Operador',
      email: 'operador@sistema.com',
      senha_hash: senhaHashPadrao,
      tipo: 'operador',
      ativo: true,
    },
  })

  const tecnicoUsuario = await prisma.usuario.upsert({
    where: { email: 'tecnico@sistema.com' },
    update: {
      nome: 'Técnico',
      tipo: 'tecnico',
      ativo: true,
      senha_hash: senhaHashPadrao,
    },
    create: {
      nome: 'Técnico',
      email: 'tecnico@sistema.com',
      senha_hash: senhaHashPadrao,
      tipo: 'tecnico',
      ativo: true,
    },
  })

  const tecnico = await prisma.tecnico.upsert({
    where: { cpf: '111.111.111-11' },
    update: {
      nome: 'Técnico',
      email: tecnicoUsuario.email,
      telefone: '(11) 99999-9999',
      especialidade: 'Instalação de Películas',
      ativo: true,
      usuario_id: tecnicoUsuario.id,
      criado_por: admin.id,
    },
    create: {
      nome: 'Técnico',
      cpf: '111.111.111-11',
      email: tecnicoUsuario.email,
      telefone: '(11) 99999-9999',
      especialidade: 'Instalação de Películas',
      ativo: true,
      usuario_id: tecnicoUsuario.id,
      criado_por: admin.id,
    },
  })

  console.log({
    admin: { email: admin.email, senha: senhaPadrao, tipo: admin.tipo },
    gerente: { email: gerente.email, senha: senhaPadrao, tipo: gerente.tipo },
    operador: { email: operador.email, senha: senhaPadrao, tipo: operador.tipo },
    tecnico: { email: tecnicoUsuario.email, senha: senhaPadrao, tipo: tecnicoUsuario.tipo, tecnico_id: tecnico.id },
  })

  // Seed Peliculas
  const peliculasData = [
    { nome: 'Professional G5', codigo: 'PROF-G5', descricao: 'Película profissional com 5% de transparência', categoria: 'profissional', preco_unitario: 150.00, preco_custo: 80.00, criado_por: admin.id },
    { nome: 'Professional G20', codigo: 'PROF-G20', descricao: 'Película profissional com 20% de transparência', categoria: 'profissional', preco_unitario: 140.00, preco_custo: 75.00, criado_por: admin.id },
    { nome: 'Nano Ceramic G5', codigo: 'NANO-G5', descricao: 'Película nano cerâmica com 5% de transparência', categoria: 'nano', preco_unitario: 220.00, preco_custo: 120.00, criado_por: admin.id },
    { nome: 'Nano Ceramic G20', codigo: 'NANO-G20', descricao: 'Película nano cerâmica com 20% de transparência', categoria: 'nano', preco_unitario: 200.00, preco_custo: 110.00, criado_por: admin.id },
    { nome: 'Carbon Premium', codigo: 'CARB-PREM', descricao: 'Película carbon premium de alta performance', categoria: 'carbon', preco_unitario: 280.00, preco_custo: 150.00, criado_por: admin.id },
  ]

  for (const p of peliculasData) {
    const pelicula = await prisma.pelicula.upsert({
      where: { codigo: p.codigo },
      update: {},
      create: p,
    })
    
    // Inicializar Estoque Central
    await prisma.estoqueCentral.upsert({
        where: { pelicula_id: pelicula.id },
        update: {},
        create: {
            pelicula_id: pelicula.id,
            quantidade: 50, // Valor inicial padrão
            quantidade_minima: 10,
            quantidade_maxima: 100
        }
    })
    
    console.log(`Created pelicula: ${pelicula.nome} with stock`)
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
