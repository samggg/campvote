import { Prisma, PrismaClient } from '@prisma/client'
import { hashPassword } from './common/security'
class AdminInputError extends Error {}
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const name = process.env.ADMIN_NAME?.trim()
  const password = process.env.ADMIN_PASSWORD
  if (!name) throw new AdminInputError('Defina ADMIN_NAME no mesmo terminal antes de executar o comando.')
  if (!email || !email.includes('@')) throw new AdminInputError('Defina ADMIN_EMAIL com um e-mail válido no mesmo terminal.')
  if (!password) throw new AdminInputError('Defina ADMIN_PASSWORD no mesmo terminal antes de executar o comando.')
  if (password.length < 12 || password.length > 128) throw new AdminInputError('ADMIN_PASSWORD deve ter entre 12 e 128 caracteres.')
  const db = new PrismaClient()
  try {
    await db.administrator.create({ data: { email, name, passwordHash: await hashPassword(password) } })
    console.log('Administrador criado.')
  } finally { await db.$disconnect() }
}
main().catch((error: unknown) => {
  let message = 'Falha ao criar administrador. Verifique a configuração do banco e tente novamente.'
  if (error instanceof AdminInputError) message = error.message
  else if (error instanceof Prisma.PrismaClientKnownRequestError || error instanceof Prisma.PrismaClientInitializationError) {
    const code = error instanceof Prisma.PrismaClientKnownRequestError ? error.code : error.errorCode
    const messages: Record<string, string> = {
      P2002: 'Já existe um administrador com esse e-mail. Entre com a conta existente ou use outro e-mail.',
      P1000: 'O PostgreSQL recusou as credenciais. Verifique DATABASE_URL em backend/.env.',
      P1001: 'Não foi possível conectar ao PostgreSQL. Verifique se o banco está rodando e confira DATABASE_URL.',
      P1003: 'O banco informado em DATABASE_URL não existe.',
      P1010: 'O usuário do PostgreSQL não tem permissão para acessar esse banco.',
      P2021: 'As tabelas estão ausentes. Execute npm.cmd run migrate --workspace=@campvote/backend.',
      P2022: 'O banco está desatualizado. Execute npm.cmd run migrate --workspace=@campvote/backend.',
    }
    if (code && messages[code]) message = messages[code]
  }
  console.error(message)
  process.exitCode = 1
})
