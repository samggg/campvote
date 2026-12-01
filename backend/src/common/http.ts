import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { randomUUID } from 'node:crypto'
import type { Response } from 'express'

@Catch()
export class ErrorFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    let status = error instanceof HttpException ? error.getStatus() : 500
    let message: string | string[] = 'Erro interno. Tente novamente.'
    if (error instanceof HttpException) {
      const body = error.getResponse()
      message = typeof body === 'string' ? body : (body as { message: string | string[] }).message
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (['P2002', 'P2003', 'P2034'].includes(error.code)) { status = 409; message = 'Conflito com um registro existente. Atualize e tente novamente.' }
      if (error.code === 'P2025') { status = 404; message = 'Registro não encontrado.' }
    }
    host.switchToHttp().getResponse<Response>().status(status).json({ statusCode: status, code: `HTTP_${status}`, message, requestId: randomUUID() })
  }
}
