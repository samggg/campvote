import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { Request } from 'express'
import { Identity, SessionsService } from '../modules/sessions/sessions.service'

export const Access = (role: 'public' | 'admin' | 'participant') => SetMetadata('access', role)
export type AuthRequest = Request & { identity: Identity }
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(private reflector: Reflector, private sessions: SessionsService) {}
  async canActivate(context: ExecutionContext) {
    const role = this.reflector.getAllAndOverride<string>('access', [context.getHandler(), context.getClass()])
    if (role === 'public') return true
    const req = context.switchToHttp().getRequest<AuthRequest>()
    req.identity = await this.sessions.authenticate(req.headers.authorization?.replace(/^Bearer /, '') || '')
    if (role === 'admin' && !req.identity.administratorId || role === 'participant' && !req.identity.userId) throw new ForbiddenException('Acesso não permitido.')
    return true
  }
}
