import { Global, Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { configuration } from '../../config/env'
import { SessionsService } from '../sessions/sessions.service'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { AuthRateService } from './auth-rate.service'
@Global()
@Module({ imports: [JwtModule.registerAsync({ useFactory: () => ({ secret: configuration().jwtSecret }) })], controllers: [AuthController], providers: [AuthService, SessionsService, AuthRateService], exports: [AuthService, SessionsService] })
export class AuthModule {}
