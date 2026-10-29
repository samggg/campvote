import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'
import type { Response } from 'express'
import { Access, AuthRequest } from '../../common/access'
import { configuration } from '../../config/env'
import { Database } from '../../database/database.module'
import { publicIdentity, SessionsService } from '../sessions/sessions.service'
import { AdminLoginDto, PasswordDto, QrDto } from './auth.dto'
import { AuthService } from './auth.service'

export function setRefresh(res: Response, refresh: string) {
  res.cookie('campvote_refresh', refresh, { httpOnly: true, secure: configuration().production, sameSite: 'strict', path: '/api', maxAge: 12 * 3600000 })
}
@ApiTags('Autenticação')
@ApiBearerAuth()
@Throttle({ default: { limit: 20, ttl: 60000 } })
@Controller('api')
export class AuthController {
  constructor(private auth: AuthService, private sessions: SessionsService, private db: Database) {}
  @Access('public') @Post('admin/auth/login')
  async admin(@Body() dto: AdminLoginDto, @Res({ passthrough: true }) res: Response) {
    const { refresh, ...result } = await this.auth.adminLogin(dto)
    setRefresh(res, refresh)
    return result
  }
  @Access('public') @Post('auth/qr/validate')
  validate(@Body() dto: QrDto) { return this.auth.qr(dto, false) }
  @Access('public') @Post('auth/qr/login')
  async qr(@Body() dto: QrDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.qr(dto, true)
    if ('refresh' in result) { const { refresh, ...body } = result; setRefresh(res, refresh); return body }
    return result
  }
  @Access('public') @Post(['auth/refresh', 'admin/auth/refresh'])
  async refresh(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) {
    const { refresh, ...body } = await this.sessions.refresh(req.cookies?.campvote_refresh || '', req.path.includes('/admin/'))
    setRefresh(res, refresh)
    return body
  }
  @Access('admin') @Get('admin/auth/me') adminMe(@Req() req: AuthRequest) { return publicIdentity(req.identity) }
  @Access('participant') @Get('auth/me') me(@Req() req: AuthRequest) { return publicIdentity(req.identity) }
  @Post(['auth/logout', 'admin/auth/logout'])
  async logout(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) {
    await this.db.session.update({ where: { id: req.identity.id }, data: { revokedAt: new Date() } })
    res.clearCookie('campvote_refresh', { path: '/api', httpOnly: true, secure: configuration().production, sameSite: 'strict' })
    return { ok: true }
  }
  @Access('admin') @Post('admin/auth/password') password(@Req() req: AuthRequest, @Body() dto: PasswordDto) { return this.auth.password(req.identity, dto) }
}
