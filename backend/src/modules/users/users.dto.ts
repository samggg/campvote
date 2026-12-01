import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsDateString, IsEmail, IsOptional, ValidateIf, IsIn, IsString, Length, Matches, ValidateNested } from 'class-validator'
import { Transform, Type } from 'class-transformer'
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger'
const campuses = ['Sede Aleixo', 'Campus Cidade Nova', 'Campus Jorge Teixeira', 'Campus Cidade de Deus', 'Zumbi', 'Nobre', 'Zona Oeste']
const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value
const digits = ({ value }: { value: unknown }) => typeof value === 'string' ? value.replace(/[.()\s+-]/g, '') : value
export class UserDto {
  @ApiProperty() @IsString() @Length(2, 150) name!: string
  @ApiProperty() @IsDateString({ strict: true }) @Matches(/^\d{4}-\d{2}-\d{2}$/) birthDate!: string
  @ApiPropertyOptional() @IsOptional() @Transform(digits) @Matches(/^$|^\d{11}$/, { message: 'CPF deve conter 11 digitos.' }) cpf?: string
  @ApiPropertyOptional() @IsOptional() @Transform(trim) @ValidateIf((_object, value) => value !== '') @IsEmail({}, { message: 'E-mail invalido.' }) @Length(1, 254) email?: string
  @ApiPropertyOptional() @IsOptional() @Transform(trim) @IsString() @Length(0, 150) city?: string
  @ApiPropertyOptional() @IsOptional() @Transform(digits) @Matches(/^$|^\d{10,15}$/, { message: 'WhatsApp deve conter DDD e numero (10 a 15 digitos).' }) whatsapp?: string
  @ApiPropertyOptional({ default: 'Paz Church Manaus' }) @IsOptional() @IsIn(['Paz Church Manaus']) church?: string
  @ApiPropertyOptional({ enum: campuses }) @IsOptional() @IsIn(['', ...campuses], { message: 'Selecione um campus valido.' }) campus?: string
}
export class UpdateUserDto extends PartialType(UserDto) {}
export class StatusDto {
  @ApiProperty({ enum: ['ACTIVE', 'INACTIVE', 'BLOCKED'] }) @IsIn(['ACTIVE', 'INACTIVE', 'BLOCKED']) status!: 'ACTIVE' | 'INACTIVE' | 'BLOCKED'
}
export class ImportDto {
  @ApiProperty({ type: [UserDto] }) @IsArray() @ArrayMinSize(1) @ArrayMaxSize(5000) @ValidateNested({ each: true }) @Type(() => UserDto) participants!: UserDto[]
}
export class EligibilityDto {
  @ApiProperty() @IsBoolean() eligible!: boolean
}
