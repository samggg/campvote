import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { AccessGuard } from './common/access'
import { DatabaseModule } from './database/database.module'
import { AuthModule } from './modules/auth/auth.module'
import { UsersModule } from './modules/users/users.module'
import { CategoriesModule } from './modules/categories/categories.module'
import { VotesModule } from './modules/votes/votes.module'
import { AdministrationModule } from './modules/administration/administration.module'
@Module({
  imports: [DatabaseModule, AuthModule, UsersModule, CategoriesModule, VotesModule, AdministrationModule, ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }])],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_GUARD, useClass: AccessGuard }],
})
export class AppModule {}
