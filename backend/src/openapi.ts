import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { AppModule } from './app.module'
async function main() {
  // Documentation generation never connects to PostgreSQL or uses real credentials.
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  process.env.NODE_ENV = 'test'
  const app = await NestFactory.create(AppModule, { logger: false })
  try {
    const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('CampVote API').setVersion('1.0').addBearerAuth().build())
    writeFileSync('openapi.json', JSON.stringify(document, null, 2) + '\n')
  } finally { await app.close() }
}
main().catch(() => { console.error('Falha ao gerar OpenAPI'); process.exitCode = 1 })
