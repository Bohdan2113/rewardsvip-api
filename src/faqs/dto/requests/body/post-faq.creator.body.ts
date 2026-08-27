import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { FaqType } from '../../../../../libs/common/src/prisma/.generated/client';

export class PostFaqCreatorBody {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly text!: string;

  @ApiProperty({ enum: FaqType, required: true, nullable: false })
  @IsEnum(FaqType)
  @Type(() => String)
  public readonly type!: FaqType;
}
