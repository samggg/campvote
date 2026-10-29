import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common'
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger'
import { IsUUID } from 'class-validator'
import { Access, AuthRequest } from '../../common/access'
import { Database } from '../../database/database.module'
import { VotesService } from './votes.service'
class VoteDto {
  @ApiProperty() @IsUUID() categoryId!: string
  @ApiProperty() @IsUUID() votedUserId!: string
}
@ApiTags('Votação') @ApiBearerAuth() @Controller('api/votes')
export class VotesController {
  constructor(private votes: VotesService, private db: Database) {}
  @Access('participant') @Post() cast(@Body() dto: VoteDto, @Req() req: AuthRequest) { return this.votes.cast(req.identity, dto.categoryId, dto.votedUserId) }
  @Access('participant') @Get('has-voted/:categoryId') async hasVoted(@Param('categoryId', ParseUUIDPipe) categoryId: string, @Req() req: AuthRequest) {
    return !!await this.db.vote.findUnique({ where: { voterId_categoryId: { voterId: req.identity.userId!, categoryId } }, select: { id: true } })
  }
  @Access('admin') @Get('results/:categoryId') results(@Param('categoryId', ParseUUIDPipe) categoryId: string) { return this.votes.results(categoryId) }
}
