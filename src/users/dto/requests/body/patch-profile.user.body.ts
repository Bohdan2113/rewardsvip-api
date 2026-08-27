import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { nullTransformer } from '../../../../../libs/common/src/shared/transformers/null.transformer';

export class PatchProfileUserBody {
  @ApiProperty({ type: 'string', required: false, nullable: false, example: 'username' })
  @Matches(/^[\p{L}\p{N}_]+$/u, { message: 'You can use letters, numbers and underscores' })
  @Length(2, 20)
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly username?: string;

  @ApiProperty({ type: 'string', format: 'binary', required: false, nullable: true })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly avatar?: Express.Multer.File | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly walletUsdtERC20!: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly walletUsdtTRC20!: string | null;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly onboardingCompleted?: boolean;
}
