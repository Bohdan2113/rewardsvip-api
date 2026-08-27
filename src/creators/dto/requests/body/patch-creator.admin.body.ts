import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEmail, IsOptional, IsString, IsUrl, Length, Matches } from 'class-validator';

export class PatchCreatorAdminBody {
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

  @ApiProperty({ type: 'string', required: false, nullable: true, example: 'https://streamplay.gg' })
  @IsUrl({ require_protocol: true, protocols: ['https'] })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly customDomain?: string | null;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  public readonly isApproved?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isKickPartner?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isTwitchPartner?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isCasinoPartner?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  public readonly isDeleted?: boolean;
}
