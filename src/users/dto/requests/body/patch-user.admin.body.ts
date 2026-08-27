import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, Length, Matches } from 'class-validator';
import { AdminPermission, UserRole } from '../../../../../libs/common/src/prisma/.generated/enums';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class PatchUserAdminBody {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsEmail()
  @IsOptional()
  @Type(() => String)
  public readonly email?: string;

  @ApiProperty({ type: 'string', required: false, nullable: false, example: 'username' })
  @Matches(/^[\p{L}\p{N}_]+$/u, { message: 'You can use letters, numbers and underscores' })
  @Length(2, 20)
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly username?: string;

  @ApiProperty({ enum: UserRole, isArray: true, required: false, nullable: false })
  @IsEnum(UserRole, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly roles?: UserRole[];

  @ApiProperty({ enum: AdminPermission, isArray: true, required: false, nullable: false })
  @IsEnum(AdminPermission, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly adminPermissions?: AdminPermission[];

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  public readonly isDeleted?: boolean;
}
