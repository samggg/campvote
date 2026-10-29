import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { NestExpressApplication } from '@nestjs/platform-express'
import { ValidationPipe } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import type { Request, Response, NextFunction } from 'express'
import { AppModule } from './app.module'
import { configuration } from './config/env'
import { ErrorFilter } from './common/http'

export async function bootstrap(port = Number(process.env.PORT || 3001)) {

  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl) {
    throw new Error('DATABASE_URL não foi configurada!')
  }

  const url = new URL(databaseUrl)

  console.log('🔍 Configuração PostgreSQL:', {
    host: url.hostname,
    port: url.port,
    database: url.pathname,
    user: url.username,
    passwordConfigured: Boolean(url.password),
    nodeEnv: process.env.NODE_ENV
  })

  const config = configuration()

  const app = await NestFactory.create<NestExpressApplication>(
    AppModule,
    {
      logger: process.env.NODE_ENV === 'test'
        ? false
        : ['error', 'warn', 'log'],
      bodyParser: false
    }
  )
  if (process.env.TRUST_PROXY === '1') app.getHttpAdapter().getInstance().set('trust proxy', 1)
  app.use(helmet())
  app.use(cookieParser())
  app.useBodyParser('json', { limit: '1mb' })
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store')
    if (config.production && !req.secure) { res.status(400).json({ statusCode: 400, code: 'HTTPS_REQUIRED', message: 'HTTPS obrigatório.' }); return }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && (!req.headers.origin || !config.origins.includes(req.headers.origin) || req.headers['x-campvote-request'] !== '1')) {
      res.status(403).json({ statusCode: 403, code: 'ORIGIN_REJECTED', message: 'Origem não autorizada.' })
      return
    }
    next()
  })
  app.enableCors({ origin: config.origins, credentials: true, allowedHeaders: ['Content-Type', 'Authorization', 'X-Campvote-Request'] })
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  app.useGlobalFilters(new ErrorFilter())
  const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('CampVote API').setVersion('1.0').addBearerAuth().build())
  // Production exposes documentation only through the checked-in OpenAPI contract.
  if (!config.production) SwaggerModule.setup('api/docs', app, document, { swaggerOptions: { requestInterceptor: '(req) => { req.headers["X-Campvote-Request"] = "1"; return req; }' } })
  app.enableShutdownHooks()
  await app.listen(port, '0.0.0.0')
  return app
}
if (require.main === module) {
  bootstrap().catch((error) => {
    console.error('❌ Erro ao iniciar a API CampVote:')
    console.error(error)

    if (error instanceof Error) {
      console.error('Mensagem:', error.message)
      console.error('Stack:', error.stack)
    }

    process.exit(1)
  })
}