import { UsersService } from './users.service'
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { Access } from '../../common/access'
import { Database } from '../../database/database.module'
import { EligibilityDto, ImportDto, StatusDto, UpdateUserDto, UserDto } from './users.dto'
@ApiTags('Participantes') @ApiBearerAuth() @Access('admin') @Controller('api')
export class UsersController {
  constructor(private users: UsersService, private db: Database) {}
  @Get(['admin/users', 'users']) list() { return this.users.list() }
  @Get('admin/users/:id') get(@Param('id', ParseUUIDPipe) id: string) { return this.users.get(id) }
  @Post('admin/users') async create(@Body() dto: UserDto) { return (await this.users.createMany([dto]))[0] }
  @Post('setup/import-participants') import(@Body() dto: ImportDto) { return this.users.createMany(dto.participants) }
  @Patch('admin/users/:id') update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) { return this.users.update(id, dto) }
  @Patch('admin/users/:id/status') status(@Param('id', ParseUUIDPipe) id: string, @Body() dto: StatusDto) { return this.users.status(id, dto.status) }
  @Delete(['admin/users/:id', 'setup/participants/:id']) remove(@Param('id', ParseUUIDPipe) id: string) { return this.users.status(id, 'DELETED') }
  @Post('admin/users/:id/qrcode') issue(@Param('id', ParseUUIDPipe) id: string) { return this.users.qr(id, true) }
  @Post('admin/users/:id/qrcode/regenerate') regenerate(@Param('id', ParseUUIDPipe) id: string) { return this.users.qr(id, true, true) }
  @Post('admin/users/:id/qrcode/revoke') revoke(@Param('id', ParseUUIDPipe) id: string) { return this.users.qr(id, false) }
  @Get('admin/eligibility') eligibility() { return this.db.categoryEligibility.findMany() }
  @Patch('admin/users/:id/eligibility/:categoryId')
  eligibilityUpdate(@Param('id', ParseUUIDPipe) id: string, @Param('categoryId', ParseUUIDPipe) categoryId: string, @Body() dto: EligibilityDto) {
    return this.db.atomic(async tx => {
      await tx.user.findUniqueOrThrow({ where: { id, status: { not: 'DELETED' } } })
      if (dto.eligible) await tx.categoryEligibility.upsert({ where: { categoryId_userId: { categoryId, userId: id } }, create: { categoryId, userId: id }, update: {} })
      else await tx.categoryEligibility.deleteMany({ where: { categoryId, userId: id } })
      return { ok: true }
    })
  }
}
