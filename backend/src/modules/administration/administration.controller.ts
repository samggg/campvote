import { Body, Controller, Get, Post, Req } from '@nestjs/common'
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger'
import { Equals } from 'class-validator'
import { Access, AuthRequest } from '../../common/access'
import { AuthService } from '../auth/auth.service'
import { ReauthDto } from '../auth/auth.dto'
import { AdministrationService } from './administration.service'
class ResetDto extends ReauthDto { @ApiProperty({ enum: ['RESETAR'] }) @Equals('RESETAR') confirmation!: string }
@ApiTags('Administração') @ApiBearerAuth() @Access('admin') @Controller('api')
export class AdministrationController {
  constructor(private service: AdministrationService, private auth: AuthService) {}
  @Get('admin/dashboard/stats') dashboard() { return this.service.dashboard() }
  @Post('setup/reset') async reset(@Req() req: AuthRequest, @Body() dto: ResetDto) { await this.auth.reauthenticate(req.identity, dto); return this.service.reset() }
}
