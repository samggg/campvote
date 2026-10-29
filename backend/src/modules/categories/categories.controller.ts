import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common'
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger'
import { IsOptional, IsString, Length } from 'class-validator'
import { Access, AuthRequest } from '../../common/access'
import { CategoriesService } from './categories.service'
class CategoryDto {
  @ApiProperty() @IsString() @Length(1, 100) name!: string
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(0, 500) description?: string
}
@ApiTags('Categorias') @ApiBearerAuth() @Controller('api')
export class CategoriesController {
  constructor(private categories: CategoriesService) {}
  @Get('categories') list(@Req() req: AuthRequest) { return this.categories.list(!!req.identity.administratorId) }
  @Get('categories/:id/candidates') candidates(@Param('id', ParseUUIDPipe) id: string) { return this.categories.candidates(id) }
  @Access('admin') @Post('setup/categories') create(@Body() dto: CategoryDto) { return this.categories.create(dto.name, dto.description || '') }
  @Access('admin') @Delete('setup/categories/:id') remove(@Param('id', ParseUUIDPipe) id: string) { return this.categories.remove(id) }
  @Access('admin') @Post('admin/categories/:id/toggle-voting') toggle(@Param('id', ParseUUIDPipe) id: string) { return this.categories.toggle(id) }
}
