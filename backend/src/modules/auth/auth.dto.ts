import { IsEmail, IsString, Length, Matches } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class AdminLoginDto {
  @ApiProperty() @IsEmail() email!: string
  @ApiProperty() @IsString() @Length(1, 128) password!: string
}
export class QrDto {
  @ApiProperty() @Matches(/^[A-Za-z0-9_-]{43}$/) token!: string
}
export class ReauthDto {
  @ApiProperty() @IsString() @Length(1, 128) password!: string
}
export class PasswordDto extends ReauthDto {
  @ApiProperty() @IsString() @Length(12, 128) newPassword!: string
}
