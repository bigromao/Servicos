import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = 'admin@sistema.com'
  const novaSenha = 'admin123'
  
  const senhaHash = await bcrypt.hash(novaSenha, 10)

  try {
    const user = await prisma.usuario.update({
      where: { email },
      data: {
        senha_hash: senhaHash
      }
    })
    console.log(`Senha do usuário ${user.email} atualizada com sucesso para: ${novaSenha}`)
  } catch (error) {
    console.error('Erro ao atualizar senha:', error)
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
